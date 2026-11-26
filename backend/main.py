import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import time
import uuid
from contextlib import asynccontextmanager, contextmanager
from typing import Optional

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field


DATABASE_PATH = os.environ.get("STOCK_DB_PATH", "inventory.sqlite3")
JWT_SECRET = os.environ.get("STOCK_JWT_SECRET")
if not JWT_SECRET:
    if os.environ.get("RENDER"):
        raise RuntimeError("STOCK_JWT_SECRET must be configured")
    JWT_SECRET = "local-development-secret-change-before-deploy"

@asynccontextmanager
async def lifespan(_app):
    initialize_database()
    yield


app = FastAPI(title="Stock Inventory API", version="1.0.0", lifespan=lifespan)


class ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=lambda key: re.sub(r"_([a-z])", lambda m: m[1].upper(), key),
                              populate_by_name=True)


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


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


def now_ms() -> int:
    return int(time.time() * 1000)


@contextmanager
def database():
    connection = sqlite3.connect(DATABASE_PATH, timeout=15)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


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
    encode = lambda value: base64.urlsafe_b64encode(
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


def admin_company(principal: dict, company_id: str) -> None:
    if principal["company_id"] != company_id:
        raise HTTPException(status_code=403, detail="Company access denied")


def item_json(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"], "name": row["name"], "category": row["category"],
        "costPrice": row["cost_price"], "sellingPrice": row["selling_price"],
        "currentStock": row["current_stock"], "unit": row["unit"],
        "supplierId": row["supplier_id"], "supplierName": row["supplier_name"],
        "minStockThreshold": row["min_stock_threshold"],
    }


def outlet_json(connection: sqlite3.Connection, row: sqlite3.Row) -> dict:
    stock = connection.execute(
        "SELECT item_id, quantity FROM outlet_stock WHERE outlet_id = ?", (row["id"],)
    ).fetchall()
    totals = connection.execute(
        "SELECT COUNT(*) AS transactions, COALESCE(SUM(quantity_sold), 0) AS count, "
        "COALESCE(SUM(quantity_sold * selling_price), 0) AS revenue, "
        "COALESCE(SUM(quantity_sold * (selling_price - cost_price)), 0) AS profit "
        "FROM sales WHERE outlet_id = ?", (row["id"],)
    ).fetchone()
    return {
        "id": row["id"], "name": row["name"], "address": row["address"],
        "phone": row["phone"], "managerName": row["manager_name"],
        "loginUsername": row["login_username"],
        "itemStockMap": {item["item_id"]: item["quantity"] for item in stock},
        "totalSalesCount": totals["count"], "totalRevenue": totals["revenue"],
        "totalProfit": totals["profit"],
    }


def sale_json(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"], "outletId": row["outlet_id"], "outletName": row["outlet_name"],
        "itemId": row["item_id"], "itemName": row["item_name"],
        "quantitySold": row["quantity_sold"], "costPricePerUnit": row["cost_price"],
        "sellingPricePerUnit": row["selling_price"], "timestamp": row["timestamp"],
    }


def initialize_database() -> None:
    os.makedirs(os.path.dirname(os.path.abspath(DATABASE_PATH)), exist_ok=True)
    with database() as connection:
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS companies (
                id TEXT PRIMARY KEY, name TEXT NOT NULL, code TEXT NOT NULL UNIQUE COLLATE NOCASE,
                category TEXT NOT NULL, admin_username TEXT NOT NULL UNIQUE COLLATE NOCASE,
                admin_email TEXT NOT NULL UNIQUE COLLATE NOCASE, password_salt TEXT NOT NULL,
                password_hash TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS items (
                id TEXT PRIMARY KEY, company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
                name TEXT NOT NULL, category TEXT NOT NULL, cost_price REAL NOT NULL,
                selling_price REAL NOT NULL, current_stock INTEGER NOT NULL,
                unit TEXT NOT NULL, supplier_id TEXT, supplier_name TEXT, min_stock_threshold INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS outlets (
                id TEXT PRIMARY KEY, company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
                name TEXT NOT NULL, address TEXT NOT NULL, phone TEXT NOT NULL, manager_name TEXT NOT NULL,
                login_username TEXT NOT NULL COLLATE NOCASE, password_salt TEXT NOT NULL,
                password_hash TEXT NOT NULL, UNIQUE(company_id, login_username)
            );
            CREATE TABLE IF NOT EXISTS outlet_stock (
                outlet_id TEXT NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
                item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
                quantity INTEGER NOT NULL CHECK(quantity >= 0),
                PRIMARY KEY(outlet_id, item_id)
            );
            CREATE TABLE IF NOT EXISTS suppliers (
                id TEXT PRIMARY KEY, company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
                name TEXT NOT NULL, contact_person TEXT NOT NULL, phone TEXT NOT NULL,
                email TEXT NOT NULL, supplied_categories TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS allotments (
                id TEXT PRIMARY KEY, company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
                item_id TEXT NOT NULL, item_name TEXT NOT NULL, outlet_id TEXT NOT NULL,
                outlet_name TEXT NOT NULL, quantity INTEGER NOT NULL, timestamp INTEGER NOT NULL, notes TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sales (
                id TEXT PRIMARY KEY, company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
                outlet_id TEXT NOT NULL REFERENCES outlets(id), outlet_name TEXT NOT NULL,
                item_id TEXT NOT NULL, item_name TEXT NOT NULL, quantity_sold INTEGER NOT NULL,
                cost_price REAL NOT NULL, selling_price REAL NOT NULL, timestamp INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS sales_company_time ON sales(company_id, timestamp);
        """)
        seed_demo_accounts(connection)


def seed_demo_accounts(connection: sqlite3.Connection) -> None:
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
        exists = connection.execute("SELECT 1 FROM companies WHERE id = ?", (demo["id"],)).fetchone()
        if exists:
            continue
        salt, digest = password_hash("password")
        connection.execute(
            "INSERT INTO companies VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (demo["id"], demo["name"], demo["code"], demo["category"], demo["username"],
             demo["email"], salt, digest),
        )
        for item in demo["items"]:
            connection.execute("INSERT INTO items VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", (item[0], demo["id"], *item[1:]))
        for index, outlet in enumerate(demo["outlets"]):
            outlet_id, name, address, phone, manager, username, stock = outlet
            outlet_salt, outlet_digest = password_hash("password")
            connection.execute(
                "INSERT INTO outlets VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (outlet_id, demo["id"], name, address, phone, manager, username, outlet_salt, outlet_digest),
            )
            for item_id, quantity in stock.items():
                connection.execute(
                    "INSERT INTO outlet_stock VALUES (?, ?, ?)", (outlet_id, item_id, quantity)
                )
        if demo["id"] == "cmp_bakery_01":
            connection.execute(
                "INSERT INTO suppliers VALUES (?, ?, ?, ?, ?, ?, ?)",
                ("sup_b2", demo["id"], "Mother Dairy Pvt Ltd", "Anish Gupta", "+91 9812345678",
                 "supply@motherdairy.com", json.dumps(["Dairy", "Cream", "Butter"])),
            )
        else:
            for supplier in [
                ("sup_m1", "PepsiCo India Ltd", "Rahul Sharma", "+91 9876543210", "orders@pepsico.com", ["Beverages", "Snacks"]),
                ("sup_m2", "Amul Dairy Federation", "Suresh Patel", "+91 9898989898", "sales@amul.coop", ["Butter", "Cheese", "Milk"]),
            ]:
                connection.execute(
                    "INSERT INTO suppliers VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (supplier[0], demo["id"], *supplier[1:5], json.dumps(supplier[5])),
                )


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/auth/register-admin", status_code=201)
def register_admin(request: AdminRegistration) -> dict:
    company_id = new_id("cmp")
    salt, digest = password_hash(request.password)
    code = request.company_code.strip()
    try:
        with database() as connection:
            connection.execute(
                "INSERT INTO companies VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (company_id, request.company_name.strip(), code, request.business_category.strip(),
                 request.admin_username.strip(), request.admin_email.strip().lower(), salt, digest),
            )
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="Company code, username, or email is already registered")
    return {
        "companyId": company_id, "companyName": request.company_name.strip(),
        "portalCode": code, "businessCategory": request.business_category.strip(),
        "adminUsername": request.admin_username.strip(), "adminEmail": request.admin_email.strip().lower(),
        "token": token_for(company_id, "admin", company_id),
    }


@app.post("/auth/login")
def admin_login(request: AdminLogin) -> dict:
    with database() as connection:
        row = connection.execute(
            "SELECT * FROM companies WHERE code = ? COLLATE NOCASE AND "
            "(admin_username = ? COLLATE NOCASE OR admin_email = ? COLLATE NOCASE)",
            (request.company_code.strip(), request.username.strip(), request.username.strip()),
        ).fetchone()
    if not row or not password_matches(request.password, row["password_salt"], row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid company ID, username, or password")
    return {
        "companyId": row["id"], "companyName": row["name"], "portalCode": row["code"],
        "businessCategory": row["category"], "adminUsername": row["admin_username"],
        "adminEmail": row["admin_email"], "token": token_for(row["id"], "admin", row["id"]),
    }


@app.post("/auth/login-outlet")
def outlet_login(request: OutletLogin) -> dict:
    with database() as connection:
        row = connection.execute(
            "SELECT o.*, c.id AS tenant_id, c.name AS company_name, c.code AS company_code "
            "FROM outlets o JOIN companies c ON c.id=o.company_id "
            "WHERE c.code = ? COLLATE NOCASE AND o.login_username = ? COLLATE NOCASE",
            (request.company_code.strip(), request.username.strip()),
        ).fetchone()
    if not row or not password_matches(request.password, row["password_salt"], row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid company ID, outlet username, or password")
    return {
        "token": token_for(row["id"], "outlet", row["tenant_id"], row["id"]),
        "companyId": row["tenant_id"], "companyCode": row["company_code"],
        "companyName": row["company_name"], "outletId": row["id"],
        "outletName": row["name"], "managerName": row["manager_name"],
    }


@app.get("/admin/items")
def get_items(principal: dict = Depends(require_admin)) -> list[dict]:
    with database() as connection:
        rows = connection.execute("SELECT * FROM items WHERE company_id=? ORDER BY name", (principal["company_id"],)).fetchall()
    return [item_json(row) for row in rows]


@app.post("/admin/items", status_code=201)
def create_item(request: ItemInput, principal: dict = Depends(require_admin)) -> dict:
    company_id = principal["company_id"]
    item_id = request.id or new_id("itm")
    with database() as connection:
        supplier = None
        if request.supplier_id:
            supplier = connection.execute(
                "SELECT name FROM suppliers WHERE id=? AND company_id=?", (request.supplier_id, company_id)
            ).fetchone()
        connection.execute(
            "INSERT INTO items VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (item_id, company_id, request.name.strip(), request.category, request.cost_price,
             request.selling_price, request.current_stock, request.unit.strip(),
             request.supplier_id, supplier["name"] if supplier else request.supplier_name,
             request.min_stock_threshold),
        )
        row = connection.execute("SELECT * FROM items WHERE id=?", (item_id,)).fetchone()
    return item_json(row)


@app.put("/admin/items/{item_id}")
def update_item(item_id: str, request: ItemInput, principal: dict = Depends(require_admin)) -> dict:
    company_id = principal["company_id"]
    with database() as connection:
        existing = connection.execute("SELECT id FROM items WHERE id=? AND company_id=?", (item_id, company_id)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Item not found")
        supplier = None
        if request.supplier_id:
            supplier = connection.execute(
                "SELECT name FROM suppliers WHERE id=? AND company_id=?", (request.supplier_id, company_id)
            ).fetchone()
        connection.execute(
            "UPDATE items SET name=?, category=?, cost_price=?, selling_price=?, current_stock=?, unit=?, "
            "supplier_id=?, supplier_name=?, min_stock_threshold=? WHERE id=? AND company_id=?",
            (request.name.strip(), request.category, request.cost_price, request.selling_price,
             request.current_stock, request.unit.strip(), request.supplier_id,
             supplier["name"] if supplier else request.supplier_name, request.min_stock_threshold, item_id, company_id),
        )
        row = connection.execute("SELECT * FROM items WHERE id=?", (item_id,)).fetchone()
    return item_json(row)


@app.delete("/admin/items/{item_id}", status_code=204)
def delete_item(item_id: str, principal: dict = Depends(require_admin)) -> None:
    with database() as connection:
        result = connection.execute(
            "DELETE FROM items WHERE id=? AND company_id=?", (item_id, principal["company_id"])
        )
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Item not found")


@app.post("/admin/items/{item_id}/stock")
def adjust_item_stock(item_id: str, request: StockAdjustment, action: str,
                      principal: dict = Depends(require_admin)) -> dict:
    if action not in ("add", "remove"):
        raise HTTPException(status_code=422, detail="Action must be add or remove")
    company_id = principal["company_id"]
    with database() as connection:
        connection.execute("BEGIN IMMEDIATE")
        item = connection.execute(
            "SELECT * FROM items WHERE id=? AND company_id=?", (item_id, company_id)
        ).fetchone()
        if not item:
            raise HTTPException(status_code=404, detail="Item not found")
        new_stock = item["current_stock"] + request.quantity * (1 if action == "add" else -1)
        if new_stock < 0:
            raise HTTPException(status_code=409, detail="Cannot remove more than available warehouse stock")
        connection.execute("UPDATE items SET current_stock=? WHERE id=?", (new_stock, item_id))
        row = connection.execute("SELECT * FROM items WHERE id=?", (item_id,)).fetchone()
    return item_json(row)


@app.get("/admin/outlets")
def get_outlets(principal: dict = Depends(require_admin)) -> list[dict]:
    with database() as connection:
        rows = connection.execute("SELECT * FROM outlets WHERE company_id=? ORDER BY name", (principal["company_id"],)).fetchall()
        return [outlet_json(connection, row) for row in rows]


@app.post("/admin/outlets", status_code=201)
def create_outlet(request: OutletInput, principal: dict = Depends(require_admin)) -> dict:
    outlet_id = request.id or new_id("out")
    salt, digest = password_hash(request.login_password)
    try:
        with database() as connection:
            connection.execute(
                "INSERT INTO outlets VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (outlet_id, principal["company_id"], request.name.strip(), request.address.strip(),
                 request.phone.strip(), request.manager_name.strip(), request.login_username.strip(), salt, digest),
            )
            row = connection.execute("SELECT * FROM outlets WHERE id=?", (outlet_id,)).fetchone()
            return outlet_json(connection, row)
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="Outlet username is already in use for this company")


@app.get("/admin/suppliers")
def get_suppliers(principal: dict = Depends(require_admin)) -> list[dict]:
    with database() as connection:
        rows = connection.execute("SELECT * FROM suppliers WHERE company_id=? ORDER BY name", (principal["company_id"],)).fetchall()
    return [{
        "id": row["id"], "name": row["name"], "contactPerson": row["contact_person"],
        "phone": row["phone"], "email": row["email"],
        "suppliedCategories": json.loads(row["supplied_categories"]),
    } for row in rows]


@app.post("/admin/suppliers", status_code=201)
def create_supplier(request: SupplierInput, principal: dict = Depends(require_admin)) -> dict:
    supplier_id = request.id or new_id("sup")
    with database() as connection:
        connection.execute(
            "INSERT INTO suppliers VALUES (?, ?, ?, ?, ?, ?, ?)",
            (supplier_id, principal["company_id"], request.name.strip(), request.contact_person.strip(),
             request.phone.strip(), request.email.strip(), json.dumps(request.supplied_categories)),
        )
    return {
        "id": supplier_id, "name": request.name.strip(), "contactPerson": request.contact_person.strip(),
        "phone": request.phone.strip(), "email": request.email.strip(),
        "suppliedCategories": request.supplied_categories,
    }


@app.get("/admin/allotments")
def get_allotments(principal: dict = Depends(require_admin)) -> list[dict]:
    with database() as connection:
        rows = connection.execute(
            "SELECT * FROM allotments WHERE company_id=? ORDER BY timestamp DESC", (principal["company_id"],)
        ).fetchall()
    return [{
        "id": row["id"], "itemId": row["item_id"], "itemName": row["item_name"],
        "outletId": row["outlet_id"], "outletName": row["outlet_name"],
        "quantity": row["quantity"], "timestamp": row["timestamp"], "notes": row["notes"],
    } for row in rows]


@app.post("/admin/allotments", status_code=201)
def create_allotment(request: AllotmentInput, principal: dict = Depends(require_admin)) -> dict:
    company_id = principal["company_id"]
    allotment_id = new_id("alt")
    timestamp = now_ms()
    with database() as connection:
        connection.execute("BEGIN IMMEDIATE")
        item = connection.execute(
            "SELECT * FROM items WHERE id=? AND company_id=?", (request.item_id, company_id)
        ).fetchone()
        outlet = connection.execute(
            "SELECT * FROM outlets WHERE id=? AND company_id=?", (request.outlet_id, company_id)
        ).fetchone()
        if not item or not outlet:
            raise HTTPException(status_code=404, detail="Item or outlet not found in this company")
        if item["current_stock"] < request.quantity:
            raise HTTPException(status_code=409, detail="Insufficient warehouse stock")
        connection.execute("UPDATE items SET current_stock=current_stock-? WHERE id=?", (request.quantity, item["id"]))
        connection.execute(
            "INSERT INTO outlet_stock(outlet_id,item_id,quantity) VALUES(?,?,?) "
            "ON CONFLICT(outlet_id,item_id) DO UPDATE SET quantity=quantity+excluded.quantity",
            (outlet["id"], item["id"], request.quantity),
        )
        connection.execute(
            "INSERT INTO allotments VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (allotment_id, company_id, item["id"], item["name"], outlet["id"], outlet["name"],
             request.quantity, timestamp, request.notes),
        )
    return {
        "id": allotment_id, "itemId": item["id"], "itemName": item["name"],
        "outletId": outlet["id"], "outletName": outlet["name"],
        "quantity": request.quantity, "timestamp": timestamp, "notes": request.notes,
    }


@app.get("/admin/sales")
def get_sales(since: Optional[int] = None, principal: dict = Depends(require_admin)) -> list[dict]:
    query = "SELECT * FROM sales WHERE company_id=?"
    args: list = [principal["company_id"]]
    if since is not None:
        query += " AND timestamp>=?"
        args.append(since)
    query += " ORDER BY timestamp DESC"
    with database() as connection:
        rows = connection.execute(query, args).fetchall()
    return [sale_json(row) for row in rows]


@app.get("/outlet/catalog")
def outlet_catalog(principal: dict = Depends(require_outlet)) -> dict:
    company_id = principal["company_id"]
    outlet_id = principal["outlet_id"]
    with database() as connection:
        outlet = connection.execute(
            "SELECT name FROM outlets WHERE id=? AND company_id=?", (outlet_id, company_id)
        ).fetchone()
        if not outlet:
            raise HTTPException(status_code=404, detail="Outlet not found")
        rows = connection.execute(
            "SELECT i.*, COALESCE(s.quantity, 0) AS outlet_stock FROM items i "
            "LEFT JOIN outlet_stock s ON s.item_id=i.id AND s.outlet_id=? "
            "WHERE i.company_id=? ORDER BY i.name", (outlet_id, company_id),
        ).fetchall()
    return {
        "outletName": outlet["name"],
        "items": [{**item_json(row), "outletStock": row["outlet_stock"]} for row in rows],
    }


@app.post("/outlet/sales", status_code=201)
def record_outlet_sale(request: SaleInput, principal: dict = Depends(require_outlet)) -> dict:
    company_id = principal["company_id"]
    outlet_id = principal["outlet_id"]
    sale_id = new_id("sal")
    timestamp = now_ms()
    with database() as connection:
        connection.execute("BEGIN IMMEDIATE")
        item = connection.execute(
            "SELECT * FROM items WHERE id=? AND company_id=?", (request.item_id, company_id)
        ).fetchone()
        outlet = connection.execute(
            "SELECT name FROM outlets WHERE id=? AND company_id=?", (outlet_id, company_id)
        ).fetchone()
        stock = connection.execute(
            "SELECT quantity FROM outlet_stock WHERE item_id=? AND outlet_id=?", (request.item_id, outlet_id)
        ).fetchone()
        if not item or not outlet or not stock:
            raise HTTPException(status_code=404, detail="Item is not stocked at this outlet")
        if stock["quantity"] < request.quantity_sold:
            raise HTTPException(status_code=409, detail="Sale quantity exceeds available outlet stock")
        connection.execute(
            "UPDATE outlet_stock SET quantity=quantity-? WHERE item_id=? AND outlet_id=?",
            (request.quantity_sold, request.item_id, outlet_id),
        )
        connection.execute(
            "INSERT INTO sales VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (sale_id, company_id, outlet_id, outlet["name"], item["id"], item["name"],
             request.quantity_sold, item["cost_price"], item["selling_price"], timestamp),
        )
        sale = connection.execute("SELECT * FROM sales WHERE id=?", (sale_id,)).fetchone()
        remaining = connection.execute(
            "SELECT quantity FROM outlet_stock WHERE item_id=? AND outlet_id=?", (request.item_id, outlet_id)
        ).fetchone()["quantity"]
    return {**sale_json(sale), "total": item["selling_price"] * request.quantity_sold,
            "remainingStock": remaining}


@app.post("/outlet/checkout", status_code=201)
def checkout_outlet(request: CheckoutInput, principal: dict = Depends(require_outlet)) -> dict:
    company_id = principal["company_id"]
    outlet_id = principal["outlet_id"]
    timestamp = now_ms()
    sale_ids = [new_id("sal") for _ in request.items]
    with database() as connection:
        connection.execute("BEGIN IMMEDIATE")
        outlet = connection.execute(
            "SELECT name FROM outlets WHERE id=? AND company_id=?", (outlet_id, company_id)
        ).fetchone()
        if not outlet:
            raise HTTPException(status_code=404, detail="Outlet not found")
        total = 0.0
        sales = []
        for line, sale_id in zip(request.items, sale_ids):
            item = connection.execute(
                "SELECT * FROM items WHERE id=? AND company_id=?", (line.item_id, company_id)
            ).fetchone()
            stock = connection.execute(
                "SELECT quantity FROM outlet_stock WHERE item_id=? AND outlet_id=?",
                (line.item_id, outlet_id),
            ).fetchone()
            if not item or not stock:
                raise HTTPException(status_code=404, detail=f"{line.item_id} is not stocked at this outlet")
            if stock["quantity"] < line.quantity:
                raise HTTPException(status_code=409, detail=f"Insufficient stock for {item['name']}")
            total += item["selling_price"] * line.quantity
            connection.execute(
                "UPDATE outlet_stock SET quantity=quantity-? WHERE item_id=? AND outlet_id=?",
                (line.quantity, line.item_id, outlet_id),
            )
            connection.execute(
                "INSERT INTO sales VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (sale_id, company_id, outlet_id, outlet["name"], item["id"], item["name"],
                 line.quantity, item["cost_price"], item["selling_price"], timestamp),
            )
            sale = connection.execute("SELECT * FROM sales WHERE id=?", (sale_id,)).fetchone()
            sales.append(sale_json(sale))
    return {"sales": sales, "total": total, "timestamp": timestamp}


class AdminSaleInput(SaleInput):
    outlet_id: str


@app.post("/admin/sales", status_code=201)
def record_admin_sale(request: AdminSaleInput, principal: dict = Depends(require_admin)) -> dict:
    company_id = principal["company_id"]
    outlet_id = request.outlet_id
    sale_id = new_id("sal")
    timestamp = now_ms()
    with database() as connection:
        connection.execute("BEGIN IMMEDIATE")
        item = connection.execute(
            "SELECT * FROM items WHERE id=? AND company_id=?", (request.item_id, company_id)
        ).fetchone()
        outlet = connection.execute(
            "SELECT name FROM outlets WHERE id=? AND company_id=?", (outlet_id, company_id)
        ).fetchone()
        stock = connection.execute(
            "SELECT quantity FROM outlet_stock WHERE item_id=? AND outlet_id=?", (request.item_id, outlet_id)
        ).fetchone()
        if not item or not outlet or not stock:
            raise HTTPException(status_code=404, detail="Item is not stocked at this outlet")
        if stock["quantity"] < request.quantity_sold:
            raise HTTPException(status_code=409, detail="Sale quantity exceeds available outlet stock")
        connection.execute(
            "UPDATE outlet_stock SET quantity=quantity-? WHERE item_id=? AND outlet_id=?",
            (request.quantity_sold, request.item_id, outlet_id),
        )
        connection.execute(
            "INSERT INTO sales VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (sale_id, company_id, outlet_id, outlet["name"], item["id"], item["name"],
             request.quantity_sold, item["cost_price"], item["selling_price"], timestamp),
        )
        sale = connection.execute("SELECT * FROM sales WHERE id=?", (sale_id,)).fetchone()
    return sale_json(sale)


if __name__ == "__main__":
    initialize_database()
