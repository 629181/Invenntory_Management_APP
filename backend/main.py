import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import time
import uuid
from contextlib import asynccontextmanager
from typing import Literal, Optional

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field, model_validator
from pymongo import ASCENDING, MongoClient, ReturnDocument
from pymongo.errors import DuplicateKeyError


MONGODB_URI = os.environ.get("STOCK_MONGODB_URI")
MONGODB_DATABASE = os.environ.get("STOCK_MONGODB_DATABASE", "stock_inventory")
JWT_SECRET = os.environ.get("STOCK_JWT_SECRET")
if not JWT_SECRET:
    if os.environ.get("RENDER"):
        raise RuntimeError("STOCK_JWT_SECRET must be configured")
    JWT_SECRET = "local-development-secret-change-before-deploy"

mongo_client = None
mongo_db = None


@asynccontextmanager
async def lifespan(_app):
    initialize_database()
    yield
    if mongo_client is not None:
        mongo_client.close()


app = FastAPI(title="Stock Inventory API", version="1.0.0", lifespan=lifespan)


class ApiModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=lambda key: re.sub(r"_([a-z])", lambda m: m[1].upper(), key),
        populate_by_name=True,
    )


class AdminRegistration(ApiModel):
    company_name: str = Field(min_length=1, max_length=120)
    business_category: str = Field(min_length=1, max_length=80)
    company_code: str = Field(min_length=3, max_length=32, pattern=r"^[A-Za-z0-9_-]+$")
    admin_username: str = Field(min_length=3, max_length=64)
    admin_email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=8, max_length=128)


class AdminLogin(ApiModel):
    company_code: str = Field(min_length=1, max_length=32)
    username: str = Field(min_length=1, max_length=254)
    password: str = Field(min_length=1, max_length=128)


class OutletLogin(ApiModel):
    company_code: str = Field(min_length=1, max_length=32)
    username: str = Field(min_length=1, max_length=64)
    password: str = Field(min_length=1, max_length=128)


class ItemInput(ApiModel):
    id: Optional[str] = None
    name: str = Field(min_length=1, max_length=160)
    category: str = Field(pattern=r"^(IN_HOUSE|THIRD_PARTY)$")
    cost_price: float = Field(ge=0, allow_inf_nan=False)
    selling_price: float = Field(ge=0, allow_inf_nan=False)
    current_stock: int = Field(ge=0)
    unit: str = Field(default="Pcs", min_length=1, max_length=32)
    supplier_id: Optional[str] = None
    supplier_name: Optional[str] = None
    min_stock_threshold: int = Field(default=10, ge=0)


class StockAdjustment(ApiModel):
    quantity: int = Field(gt=0)


class OutletInput(ApiModel):
    id: Optional[str] = None
    name: str = Field(min_length=1, max_length=120)
    address: str = Field(default="", max_length=240)
    phone: str = Field(default="", max_length=40)
    manager_name: str = Field(min_length=1, max_length=120)
    login_username: str = Field(min_length=3, max_length=64)
    login_password: str = Field(min_length=8, max_length=128)


class SupplierInput(ApiModel):
    id: Optional[str] = None
    name: str = Field(min_length=1, max_length=160)
    contact_person: str = Field(default="", max_length=120)
    phone: str = Field(default="", max_length=40)
    email: str = Field(default="", max_length=254)
    supplied_categories: list[str] = Field(default_factory=list)


class AllotmentInput(ApiModel):
    item_id: str
    outlet_id: str
    quantity: int = Field(gt=0)
    notes: str = Field(default="", max_length=500)


class SaleInput(ApiModel):
    item_id: str
    quantity_sold: int = Field(gt=0)


class SaleLine(ApiModel):
    item_id: str
    quantity: int = Field(gt=0)


class CheckoutInput(ApiModel):
    items: list[SaleLine] = Field(min_length=1, max_length=100)
    discount_type: Literal["itemwise", "billwise"] = "billwise"
    discount_percent: Optional[float] = Field(default=None, gt=0, le=100, allow_inf_nan=False)
    discount_amount: Optional[float] = Field(default=None, gt=0, allow_inf_nan=False)

    @model_validator(mode="after")
    def validate_discount(self):
        if self.discount_percent is not None and self.discount_amount is not None:
            raise ValueError("Provide either a discount percentage or amount, not both")
        return self


class AdminSaleInput(SaleInput):
    outlet_id: str


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


def now_ms() -> int:
    return int(time.time() * 1000)


def password_hash(password: str, salt: Optional[bytes] = None) -> tuple[str, str]:
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 240_000)
    return base64.urlsafe_b64encode(salt).decode(), base64.urlsafe_b64encode(digest).decode()


def password_matches(password: str, salt: str, expected_hash: str) -> bool:
    try:
        salt_bytes = base64.urlsafe_b64decode(salt.encode())
        _, actual_hash = password_hash(password, salt_bytes)
        return hmac.compare_digest(actual_hash, expected_hash)
    except (ValueError, TypeError):
        return False


def token_for(subject: str, role: str, company_id: str, outlet_id: Optional[str] = None) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": subject,
        "role": role,
        "company_id": company_id,
        "outlet_id": outlet_id,
        "exp": int(time.time()) + 60 * 60 * 24 * 30,
    }

    def encode(value: dict) -> str:
        return base64.urlsafe_b64encode(
            json.dumps(value, separators=(",", ":")).encode()
        ).rstrip(b"=").decode()

    message = f"{encode(header)}.{encode(payload)}"
    signature = hmac.new(JWT_SECRET.encode(), message.encode(), hashlib.sha256).digest()
    return f"{message}.{base64.urlsafe_b64encode(signature).rstrip(b'=').decode()}"


def current_principal(authorization: Optional[str] = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication required")
    try:
        header, payload, signature = authorization[7:].split(".")
        message = f"{header}.{payload}"
        expected = hmac.new(JWT_SECRET.encode(), message.encode(), hashlib.sha256).digest()
        supplied = base64.urlsafe_b64decode(signature + "=" * (-len(signature) % 4))
        claims = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
        if not hmac.compare_digest(expected, supplied) or claims["exp"] <= time.time():
            raise ValueError("Invalid or expired token")
        return claims
    except (ValueError, KeyError, TypeError, json.JSONDecodeError):
        raise HTTPException(status_code=401, detail="Invalid or expired token")


def require_admin(principal: dict = Depends(current_principal)) -> dict:
    if principal.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Administrator access required")
    return principal


def require_outlet(principal: dict = Depends(current_principal)) -> dict:
    if principal.get("role") != "outlet":
        raise HTTPException(status_code=403, detail="Outlet access required")
    return principal


def get_collection(name: str):
    if mongo_db is None:
        raise RuntimeError("MongoDB has not been initialized")
    return mongo_db[name]


def session_options(session) -> dict:
    return {"session": session} if session is not None else {}


def run_transaction(operation):
    try:
        with mongo_client.start_session() as session:
            return session.with_transaction(operation)
    except NotImplementedError:
        if os.environ.get("STOCK_MONGODB_TEST_MODE") == "true":
            return operation(None)
        raise


def initialize_database() -> None:
    global mongo_client, mongo_db
    uri = os.environ.get("STOCK_MONGODB_URI") or MONGODB_URI
    if not uri:
        raise RuntimeError("STOCK_MONGODB_URI must be configured")
    database_name = os.environ.get("STOCK_MONGODB_DATABASE", MONGODB_DATABASE)
    mongo_client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    mongo_db = mongo_client[database_name]
    if os.environ.get("STOCK_MONGODB_TEST_MODE") != "true":
        mongo_db.command("ping")

    mongo_db.companies.create_index([("code_key", ASCENDING)], unique=True)
    mongo_db.companies.create_index([("admin_username_key", ASCENDING)], unique=True)
    mongo_db.companies.create_index([("admin_email_key", ASCENDING)], unique=True)
    mongo_db.outlets.create_index(
        [("company_id", ASCENDING), ("login_username_key", ASCENDING)], unique=True
    )
    mongo_db.outlet_stock.create_index(
        [("outlet_id", ASCENDING), ("item_id", ASCENDING)], unique=True
    )
    mongo_db.sales.create_index([("company_id", ASCENDING), ("timestamp", ASCENDING)])
    seed_demo_accounts()


def seed_demo_accounts() -> None:
    demos = [
        {
            "id": "cmp_bakery_01", "name": "Delightful Bakery & Cafe", "code": "PORTAL-BAKERY",
            "category": "Bakery & Confectionery", "username": "bakery_admin",
            "email": "admin@delightfulbakery.com",
            "items": [
                ("itm_b1", "Chocolate Truffle Cake 1kg", "IN_HOUSE", 320, 650, 45, "Pcs", None, "In-House Bakery", 10),
                ("itm_b2", "Red Velvet Pastry", "IN_HOUSE", 35, 90, 120, "Pcs", None, "In-House Bakery", 20),
                ("itm_b3", "Mother Dairy Whipping Cream 1L", "THIRD_PARTY", 140, 210, 18, "Packs", "sup_b2", "Mother Dairy Pvt Ltd", 15),
            ],
            "outlets": [
                ("out_b1", "Downtown Bakery Outlet", "Shop 5, Main Street", "+91 9911223344", "Rahul Mehra", "downtown", {"itm_b1": 10, "itm_b2": 40}),
                ("out_b2", "Central Mall Kiosk", "G-12 Central Mall", "+91 9922334455", "Sonia Sharma", "central", {"itm_b2": 30, "itm_b3": 10}),
            ],
        },
        {
            "id": "cmp_supermart_02", "name": "Metro SuperMarket & Groceries", "code": "PORTAL-METRO",
            "category": "Supermarket & Retail", "username": "mart_admin",
            "email": "manager@metrosupermart.com",
            "items": [
                ("itm_m1", "Pepsi 500ml Bottle", "THIRD_PARTY", 28, 40, 500, "Bottles", "sup_m1", "PepsiCo India Ltd", 50),
                ("itm_m2", "Lays Potato Chips Cream & Onion", "THIRD_PARTY", 12, 20, 350, "Packs", "sup_m1", "PepsiCo India Ltd", 40),
                ("itm_m3", "Amul Butter 500g", "THIRD_PARTY", 220, 275, 80, "Packs", "sup_m2", "Amul Dairy Federation", 20),
            ],
            "outlets": [
                ("out_m1", "Sector 18 Superstore", "Block B Sector 18", "+91 9844556677", "Amit Verma", "sector18", {"itm_m1": 150, "itm_m2": 100}),
                ("out_m2", "Highway Express Mart", "Plaza 4, Highway Express", "+91 9855667788", "Deepak Roy", "highway", {"itm_m1": 200, "itm_m3": 30}),
            ],
        },
    ]
    for demo in demos:
        if get_collection("companies").find_one({"_id": demo["id"]}):
            continue
        salt, digest = password_hash("password")
        get_collection("companies").insert_one({
            "_id": demo["id"], "name": demo["name"], "code": demo["code"],
            "code_key": demo["code"].casefold(), "category": demo["category"],
            "admin_username": demo["username"], "admin_username_key": demo["username"].casefold(),
            "admin_email": demo["email"], "admin_email_key": demo["email"].casefold(),
            "password_salt": salt, "password_hash": digest,
        })
        for item in demo["items"]:
            get_collection("items").insert_one({
                "_id": item[0], "company_id": demo["id"], "name": item[1], "category": item[2],
                "cost_price": item[3], "selling_price": item[4], "current_stock": item[5],
                "unit": item[6], "supplier_id": item[7], "supplier_name": item[8],
                "min_stock_threshold": item[9],
            })
        for outlet in demo["outlets"]:
            outlet_id, name, address, phone, manager, username, stock = outlet
            outlet_salt, outlet_digest = password_hash("password")
            get_collection("outlets").insert_one({
                "_id": outlet_id, "company_id": demo["id"], "name": name, "address": address,
                "phone": phone, "manager_name": manager, "login_username": username,
                "login_username_key": username.casefold(),
                "password_salt": outlet_salt, "password_hash": outlet_digest,
            })
            for item_id, quantity in stock.items():
                get_collection("outlet_stock").insert_one({
                    "outlet_id": outlet_id, "item_id": item_id, "quantity": quantity,
                })
        if demo["id"] == "cmp_bakery_01":
            suppliers = [
                ("sup_b2", "Mother Dairy Pvt Ltd", "Anish Gupta", "+91 9812345678",
                 "supply@motherdairy.com", ["Dairy", "Cream", "Butter"]),
            ]
        else:
            suppliers = [
                ("sup_m1", "PepsiCo India Ltd", "Rahul Sharma", "+91 9876543210",
                 "orders@pepsico.com", ["Beverages", "Snacks"]),
                ("sup_m2", "Amul Dairy Federation", "Suresh Patel", "+91 9898989898",
                 "sales@amul.coop", ["Butter", "Cheese", "Milk"]),
            ]
        for supplier in suppliers:
            get_collection("suppliers").insert_one({
                "_id": supplier[0], "company_id": demo["id"], "name": supplier[1],
                "contact_person": supplier[2], "phone": supplier[3], "email": supplier[4],
                "supplied_categories": supplier[5],
            })


def item_json(row: dict) -> dict:
    return {
        "id": row["_id"], "name": row["name"], "category": row["category"],
        "costPrice": row["cost_price"], "sellingPrice": row["selling_price"],
        "currentStock": row["current_stock"], "unit": row["unit"],
        "supplierId": row.get("supplier_id"), "supplierName": row.get("supplier_name"),
        "minStockThreshold": row["min_stock_threshold"],
    }


def sale_json(row: dict) -> dict:
    total_revenue = row.get("total_revenue", row["quantity_sold"] * row["selling_price"])
    return {
        "id": row["_id"], "outletId": row["outlet_id"], "outletName": row["outlet_name"],
        "itemId": row["item_id"], "itemName": row["item_name"],
        "quantitySold": row["quantity_sold"], "costPricePerUnit": row["cost_price"],
        "sellingPricePerUnit": row["selling_price"], "totalRevenue": total_revenue,
        "discountAmount": row["quantity_sold"] * row["selling_price"] - total_revenue,
        "timestamp": row["timestamp"],
    }


def sale_revenue(sale: dict) -> float:
    return sale.get("total_revenue", sale["quantity_sold"] * sale["selling_price"])


def outlet_json(row: dict) -> dict:
    stock = get_collection("outlet_stock").find({"outlet_id": row["_id"]})
    sales = list(get_collection("sales").find({"outlet_id": row["_id"]}))
    return {
        "id": row["_id"], "name": row["name"], "address": row["address"],
        "phone": row["phone"], "managerName": row["manager_name"],
        "loginUsername": row["login_username"],
        "itemStockMap": {item["item_id"]: item["quantity"] for item in stock},
        "totalSalesCount": sum(sale["quantity_sold"] for sale in sales),
        "totalRevenue": sum(sale_revenue(sale) for sale in sales),
        "totalProfit": sum(sale_revenue(sale) - sale["quantity_sold"] * sale["cost_price"] for sale in sales),
    }


def admin_company(principal: dict, company_id: str) -> None:
    if principal["company_id"] != company_id:
        raise HTTPException(status_code=403, detail="Company access denied")


@app.get("/health")
def health() -> dict:
    if mongo_db is None:
        raise HTTPException(status_code=503, detail="Database is not initialized")
    if os.environ.get("STOCK_MONGODB_TEST_MODE") != "true":
        mongo_db.command("ping")
    return {"status": "ok"}


@app.post("/auth/register-admin", status_code=201)
def register_admin(request: AdminRegistration) -> dict:
    company_id = new_id("cmp")
    salt, digest = password_hash(request.password)
    code = request.company_code.strip()
    username = request.admin_username.strip()
    email = request.admin_email.strip().lower()
    try:
        get_collection("companies").insert_one({
            "_id": company_id, "name": request.company_name.strip(), "code": code,
            "code_key": code.casefold(), "category": request.business_category.strip(),
            "admin_username": username, "admin_username_key": username.casefold(),
            "admin_email": email, "admin_email_key": email.casefold(),
            "password_salt": salt, "password_hash": digest,
        })
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="Company code, username, or email is already registered")
    return {
        "companyId": company_id, "companyName": request.company_name.strip(),
        "portalCode": code, "businessCategory": request.business_category.strip(),
        "adminUsername": username, "adminEmail": email,
        "token": token_for(company_id, "admin", company_id),
    }


@app.post("/auth/login")
def admin_login(request: AdminLogin) -> dict:
    username = request.username.strip().casefold()
    row = get_collection("companies").find_one({
        "code_key": request.company_code.strip().casefold(),
        "$or": [{"admin_username_key": username}, {"admin_email_key": username}],
    })
    if not row or not password_matches(request.password, row["password_salt"], row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid company ID, username, or password")
    return {
        "companyId": row["_id"], "companyName": row["name"], "portalCode": row["code"],
        "businessCategory": row["category"], "adminUsername": row["admin_username"],
        "adminEmail": row["admin_email"], "token": token_for(row["_id"], "admin", row["_id"]),
    }


@app.post("/auth/login-outlet")
def outlet_login(request: OutletLogin) -> dict:
    company = get_collection("companies").find_one({"code_key": request.company_code.strip().casefold()})
    row = None
    if company:
        row = get_collection("outlets").find_one({
            "company_id": company["_id"],
            "login_username_key": request.username.strip().casefold(),
        })
    if not row or not password_matches(request.password, row["password_salt"], row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid company ID, outlet username, or password")
    return {
        "token": token_for(row["_id"], "outlet", company["_id"], row["_id"]),
        "companyId": company["_id"], "companyCode": company["code"],
        "companyName": company["name"], "outletId": row["_id"],
        "outletName": row["name"], "managerName": row["manager_name"],
    }


@app.get("/admin/items")
def get_items(principal: dict = Depends(require_admin)) -> list[dict]:
    rows = get_collection("items").find({"company_id": principal["company_id"]}).sort("name", ASCENDING)
    return [item_json(row) for row in rows]


def supplier_name_for(company_id: str, supplier_id: Optional[str], fallback: Optional[str]) -> Optional[str]:
    if not supplier_id:
        return fallback
    supplier = get_collection("suppliers").find_one({"_id": supplier_id, "company_id": company_id})
    return supplier["name"] if supplier else fallback


def item_document(request: ItemInput, company_id: str, item_id: str) -> dict:
    return {
        "_id": item_id, "company_id": company_id, "name": request.name.strip(),
        "category": request.category, "cost_price": request.cost_price,
        "selling_price": request.selling_price, "current_stock": request.current_stock,
        "unit": request.unit.strip(), "supplier_id": request.supplier_id,
        "supplier_name": supplier_name_for(company_id, request.supplier_id, request.supplier_name),
        "min_stock_threshold": request.min_stock_threshold,
    }


@app.post("/admin/items", status_code=201)
def create_item(request: ItemInput, principal: dict = Depends(require_admin)) -> dict:
    company_id = principal["company_id"]
    item_id = request.id or new_id("itm")
    document = item_document(request, company_id, item_id)
    try:
        get_collection("items").insert_one(document)
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="Item ID is already in use")
    return item_json(document)


@app.put("/admin/items/{item_id}")
def update_item(item_id: str, request: ItemInput, principal: dict = Depends(require_admin)) -> dict:
    company_id = principal["company_id"]
    document = item_document(request, company_id, item_id)
    result = get_collection("items").replace_one({"_id": item_id, "company_id": company_id}, document)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return item_json(document)


@app.delete("/admin/items/{item_id}", status_code=204)
def delete_item(item_id: str, principal: dict = Depends(require_admin)) -> None:
    company_id = principal["company_id"]
    result = get_collection("items").delete_one({"_id": item_id, "company_id": company_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    get_collection("outlet_stock").delete_many({"item_id": item_id})


@app.post("/admin/items/{item_id}/stock")
def adjust_item_stock(item_id: str, request: StockAdjustment, action: str,
                      principal: dict = Depends(require_admin)) -> dict:
    if action not in ("add", "remove"):
        raise HTTPException(status_code=422, detail="Action must be add or remove")
    company_id = principal["company_id"]
    amount = request.quantity if action == "add" else -request.quantity
    query = {"_id": item_id, "company_id": company_id}
    if action == "remove":
        query["current_stock"] = {"$gte": request.quantity}
    updated = get_collection("items").find_one_and_update(
        query, {"$inc": {"current_stock": amount}}, return_document=ReturnDocument.AFTER
    )
    if updated is None:
        if not get_collection("items").find_one({"_id": item_id, "company_id": company_id}):
            raise HTTPException(status_code=404, detail="Item not found")
        raise HTTPException(status_code=409, detail="Cannot remove more than available warehouse stock")
    return item_json(updated)


@app.get("/admin/outlets")
def get_outlets(principal: dict = Depends(require_admin)) -> list[dict]:
    rows = get_collection("outlets").find({"company_id": principal["company_id"]}).sort("name", ASCENDING)
    return [outlet_json(row) for row in rows]


@app.post("/admin/outlets", status_code=201)
def create_outlet(request: OutletInput, principal: dict = Depends(require_admin)) -> dict:
    outlet_id = request.id or new_id("out")
    salt, digest = password_hash(request.login_password)
    username = request.login_username.strip()
    row = {
        "_id": outlet_id, "company_id": principal["company_id"], "name": request.name.strip(),
        "address": request.address.strip(), "phone": request.phone.strip(),
        "manager_name": request.manager_name.strip(), "login_username": username,
        "login_username_key": username.casefold(), "password_salt": salt, "password_hash": digest,
    }
    try:
        get_collection("outlets").insert_one(row)
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="Outlet username is already in use for this company")
    return outlet_json(row)


@app.get("/admin/suppliers")
def get_suppliers(principal: dict = Depends(require_admin)) -> list[dict]:
    rows = get_collection("suppliers").find({"company_id": principal["company_id"]}).sort("name", ASCENDING)
    return [{
        "id": row["_id"], "name": row["name"], "contactPerson": row["contact_person"],
        "phone": row["phone"], "email": row["email"],
        "suppliedCategories": row["supplied_categories"],
    } for row in rows]


@app.post("/admin/suppliers", status_code=201)
def create_supplier(request: SupplierInput, principal: dict = Depends(require_admin)) -> dict:
    supplier_id = request.id or new_id("sup")
    row = {
        "_id": supplier_id, "company_id": principal["company_id"], "name": request.name.strip(),
        "contact_person": request.contact_person.strip(), "phone": request.phone.strip(),
        "email": request.email.strip(), "supplied_categories": request.supplied_categories,
    }
    try:
        get_collection("suppliers").insert_one(row)
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="Supplier ID is already in use")
    return {
        "id": supplier_id, "name": row["name"], "contactPerson": row["contact_person"],
        "phone": row["phone"], "email": row["email"],
        "suppliedCategories": row["supplied_categories"],
    }


@app.get("/admin/allotments")
def get_allotments(principal: dict = Depends(require_admin)) -> list[dict]:
    rows = get_collection("allotments").find(
        {"company_id": principal["company_id"]}
    ).sort("timestamp", -1)
    return [{
        "id": row["_id"], "itemId": row["item_id"], "itemName": row["item_name"],
        "outletId": row["outlet_id"], "outletName": row["outlet_name"],
        "quantity": row["quantity"], "timestamp": row["timestamp"], "notes": row["notes"],
    } for row in rows]


@app.post("/admin/allotments", status_code=201)
def create_allotment(request: AllotmentInput, principal: dict = Depends(require_admin)) -> dict:
    company_id = principal["company_id"]
    allotment_id = new_id("alt")
    timestamp = now_ms()

    def apply(session):
        options = session_options(session)
        item = get_collection("items").find_one(
            {"_id": request.item_id, "company_id": company_id}, **options
        )
        outlet = get_collection("outlets").find_one(
            {"_id": request.outlet_id, "company_id": company_id}, **options
        )
        if not item or not outlet:
            raise HTTPException(status_code=404, detail="Item or outlet not found in this company")
        result = get_collection("items").update_one(
            {"_id": item["_id"], "company_id": company_id, "current_stock": {"$gte": request.quantity}},
            {"$inc": {"current_stock": -request.quantity}}, **options
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=409, detail="Insufficient warehouse stock")
        get_collection("outlet_stock").update_one(
            {"outlet_id": outlet["_id"], "item_id": item["_id"]},
            {"$inc": {"quantity": request.quantity},
             "$setOnInsert": {"outlet_id": outlet["_id"], "item_id": item["_id"]}},
            upsert=True, **options
        )
        get_collection("allotments").insert_one({
            "_id": allotment_id, "company_id": company_id, "item_id": item["_id"],
            "item_name": item["name"], "outlet_id": outlet["_id"],
            "outlet_name": outlet["name"], "quantity": request.quantity,
            "timestamp": timestamp, "notes": request.notes,
        }, **options)
        return {
            "id": allotment_id, "itemId": item["_id"], "itemName": item["name"],
            "outletId": outlet["_id"], "outletName": outlet["name"],
            "quantity": request.quantity, "timestamp": timestamp, "notes": request.notes,
        }

    return run_transaction(apply)


@app.get("/admin/sales")
def get_sales(since: Optional[int] = None, principal: dict = Depends(require_admin)) -> list[dict]:
    query = {"company_id": principal["company_id"]}
    if since is not None:
        query["timestamp"] = {"$gte": since}
    rows = get_collection("sales").find(query).sort("timestamp", -1)
    return [sale_json(row) for row in rows]


@app.get("/outlet/catalog")
def outlet_catalog(principal: dict = Depends(require_outlet)) -> dict:
    company_id = principal["company_id"]
    outlet_id = principal["outlet_id"]
    outlet = get_collection("outlets").find_one({"_id": outlet_id, "company_id": company_id})
    if not outlet:
        raise HTTPException(status_code=404, detail="Outlet not found")
    stocks = {
        row["item_id"]: row["quantity"]
        for row in get_collection("outlet_stock").find({"outlet_id": outlet_id})
    }
    rows = get_collection("items").find({"company_id": company_id}).sort("name", ASCENDING)
    return {
        "outletName": outlet["name"],
        "items": [{**item_json(row), "outletStock": stocks.get(row["_id"], 0)} for row in rows],
    }


def create_sale_document(sale_id: str, company_id: str, outlet: dict, item: dict,
                         quantity: int, timestamp: int) -> dict:
    return {
        "_id": sale_id, "company_id": company_id, "outlet_id": outlet["_id"],
        "outlet_name": outlet["name"], "item_id": item["_id"], "item_name": item["name"],
        "quantity_sold": quantity, "cost_price": item["cost_price"],
        "selling_price": item["selling_price"], "timestamp": timestamp,
    }


def record_single_sale(company_id: str, outlet_id: str, item_id: str, quantity: int) -> dict:
    sale_id = new_id("sal")
    timestamp = now_ms()

    def apply(session):
        options = session_options(session)
        item = get_collection("items").find_one(
            {"_id": item_id, "company_id": company_id}, **options
        )
        outlet = get_collection("outlets").find_one(
            {"_id": outlet_id, "company_id": company_id}, **options
        )
        stock = get_collection("outlet_stock").find_one(
            {"item_id": item_id, "outlet_id": outlet_id}, **options
        )
        if not item or not outlet or not stock:
            raise HTTPException(status_code=404, detail="Item is not stocked at this outlet")
        updated = get_collection("outlet_stock").update_one(
            {"item_id": item_id, "outlet_id": outlet_id, "quantity": {"$gte": quantity}},
            {"$inc": {"quantity": -quantity}}, **options
        )
        if updated.modified_count == 0:
            raise HTTPException(status_code=409, detail="Sale quantity exceeds available outlet stock")
        sale = create_sale_document(sale_id, company_id, outlet, item, quantity, timestamp)
        get_collection("sales").insert_one(sale, **options)
        return {
            **sale_json(sale), "total": item["selling_price"] * quantity,
            "remainingStock": stock["quantity"] - quantity,
        }

    return run_transaction(apply)


@app.post("/outlet/sales", status_code=201)
def record_outlet_sale(request: SaleInput, principal: dict = Depends(require_outlet)) -> dict:
    return record_single_sale(
        principal["company_id"], principal["outlet_id"], request.item_id, request.quantity_sold
    )


@app.post("/outlet/checkout", status_code=201)
def checkout_outlet(request: CheckoutInput, principal: dict = Depends(require_outlet)) -> dict:
    company_id = principal["company_id"]
    outlet_id = principal["outlet_id"]
    timestamp = now_ms()
    sale_ids = [new_id("sal") for _ in request.items]

    def apply(session):
        options = session_options(session)
        outlet = get_collection("outlets").find_one(
            {"_id": outlet_id, "company_id": company_id}, **options
        )
        if not outlet:
            raise HTTPException(status_code=404, detail="Outlet not found")

        quantities = {}
        for line in request.items:
            quantities[line.item_id] = quantities.get(line.item_id, 0) + line.quantity

        items = {}
        for item_id, quantity in quantities.items():
            item = get_collection("items").find_one(
                {"_id": item_id, "company_id": company_id}, **options
            )
            stock = get_collection("outlet_stock").find_one(
                {"item_id": item_id, "outlet_id": outlet_id}, **options
            )
            if not item or not stock:
                raise HTTPException(status_code=404, detail=f"{item_id} is not stocked at this outlet")
            if stock["quantity"] < quantity:
                raise HTTPException(status_code=409, detail=f"Insufficient stock for {item['name']}")
            items[item_id] = item

        subtotal = sum(items[line.item_id]["selling_price"] * line.quantity for line in request.items)
        if request.discount_amount is not None:
            if request.discount_type == "itemwise":
                if any(request.discount_amount > items[item_id]["selling_price"] for item_id in quantities):
                    raise HTTPException(
                        status_code=422,
                        detail="Itemwise discount amount cannot exceed an item's unit price",
                    )
                discount_total = sum(
                    round(request.discount_amount * line.quantity, 2) for line in request.items
                )
            else:
                if request.discount_amount > subtotal:
                    raise HTTPException(status_code=422, detail="Bill discount cannot exceed the bill total")
                discount_total = request.discount_amount
        elif request.discount_percent is not None:
            if request.discount_type == "itemwise":
                discount_total = sum(
                    round(items[line.item_id]["selling_price"] * line.quantity * request.discount_percent / 100, 2)
                    for line in request.items
                )
            else:
                discount_total = round(subtotal * request.discount_percent / 100, 2)
        else:
            discount_total = 0.0
        total = round(subtotal - discount_total, 2)

        for item_id, quantity in quantities.items():
            result = get_collection("outlet_stock").update_one(
                {"item_id": item_id, "outlet_id": outlet_id, "quantity": {"$gte": quantity}},
                {"$inc": {"quantity": -quantity}}, **options
            )
            if result.modified_count == 0:
                raise HTTPException(status_code=409, detail=f"Insufficient stock for {items[item_id]['name']}")

        sales = []
        allocated_discount = 0.0
        for index, (line, sale_id) in enumerate(zip(request.items, sale_ids)):
            item = items[line.item_id]
            sale = create_sale_document(sale_id, company_id, outlet, item, line.quantity, timestamp)
            line_subtotal = item["selling_price"] * line.quantity
            if request.discount_amount is not None and request.discount_type == "itemwise":
                line_discount = request.discount_amount * line.quantity
            elif request.discount_percent is not None and request.discount_type == "itemwise":
                line_discount = round(line_subtotal * request.discount_percent / 100, 2)
            elif index == len(request.items) - 1:
                line_discount = round(discount_total - allocated_discount, 2)
            elif subtotal > 0:
                line_discount = round(discount_total * line_subtotal / subtotal, 2)
            else:
                line_discount = 0.0
            allocated_discount += line_discount
            sale["total_revenue"] = round(line_subtotal - line_discount, 2)
            get_collection("sales").insert_one(sale, **options)
            sales.append(sale_json(sale))
        return {
            "sales": sales,
            "subtotal": round(subtotal, 2),
            "discountAmount": round(discount_total, 2),
            "total": total,
            "timestamp": timestamp,
        }

    return run_transaction(apply)


@app.post("/admin/sales", status_code=201)
def record_admin_sale(request: AdminSaleInput, principal: dict = Depends(require_admin)) -> dict:
    result = record_single_sale(
        principal["company_id"], request.outlet_id, request.item_id, request.quantity_sold
    )
    return {key: value for key, value in result.items() if key not in ("total", "remainingStock")}


if __name__ == "__main__":
    initialize_database()
