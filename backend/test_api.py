import os
import unittest
from unittest.mock import patch

import mongomock


class InventoryApiTest(unittest.TestCase):
    def setUp(self):
        self.env = patch.dict(os.environ, {
            "STOCK_MONGODB_URI": "mongodb://localhost",
            "STOCK_MONGODB_DATABASE": "stock_inventory_test",
            "STOCK_MONGODB_TEST_MODE": "true",
            "STOCK_JWT_SECRET": "test-secret",
        })
        self.env.start()
        import main
        main.JWT_SECRET = os.environ["STOCK_JWT_SECRET"]
        self.mongo = patch.object(main, "MongoClient", mongomock.MongoClient)
        self.mongo.start()
        from fastapi.testclient import TestClient
        self.module = main
        self.client_context = TestClient(main.app)
        self.client = self.client_context.__enter__()

    def tearDown(self):
        self.client_context.__exit__(None, None, None)
        self.mongo.stop()
        self.env.stop()

    def test_company_registration_outlet_checkout_and_admin_sync(self):
        registration = self.client.post("/auth/register-admin", json={
            "companyName": "Corner Shop",
            "businessCategory": "Retail",
            "companyCode": "CORNER-01",
            "adminUsername": "corner_admin",
            "adminEmail": "admin@corner.example",
            "password": "SecurePass123",
        })
        self.assertEqual(registration.status_code, 201, registration.text)
        company = registration.json()
        self.assertEqual(company["portalCode"], "CORNER-01")
        admin_headers = {"Authorization": f"Bearer {company['token']}"}

        item = self.client.post("/admin/items", headers=admin_headers, json={
            "id": "test-item",
            "name": "Tea",
            "category": "IN_HOUSE",
            "costPrice": 5,
            "sellingPrice": 12,
            "currentStock": 20,
            "unit": "cup",
            "minStockThreshold": 2,
        })
        self.assertEqual(item.status_code, 201, item.text)

        outlet = self.client.post("/admin/outlets", headers=admin_headers, json={
            "id": "test-outlet",
            "name": "Corner Branch",
            "address": "Main Street",
            "phone": "123",
            "managerName": "Manager",
            "loginUsername": "corner_staff",
            "loginPassword": "OutletPass123",
        })
        self.assertEqual(outlet.status_code, 201, outlet.text)

        allotment = self.client.post("/admin/allotments", headers=admin_headers, json={
            "itemId": "test-item",
            "outletId": "test-outlet",
            "quantity": 8,
            "notes": "Initial stock",
        })
        self.assertEqual(allotment.status_code, 201, allotment.text)
        self.assertEqual(self.client.get("/admin/items", headers=admin_headers).json()[0]["currentStock"], 12)

        outlet_login = self.client.post("/auth/login-outlet", json={
            "companyCode": "CORNER-01",
            "username": "corner_staff",
            "password": "OutletPass123",
        })
        self.assertEqual(outlet_login.status_code, 200, outlet_login.text)
        outlet_headers = {"Authorization": f"Bearer {outlet_login.json()['token']}"}
        catalog = self.client.get("/outlet/catalog", headers=outlet_headers).json()
        self.assertEqual(catalog["outletName"], "Corner Branch")
        self.assertEqual(catalog["items"][0]["outletStock"], 8)

        checkout = self.client.post("/outlet/checkout", headers=outlet_headers, json={
            "items": [{"itemId": "test-item", "quantity": 3}]
        })
        self.assertEqual(checkout.status_code, 201, checkout.text)
        self.assertEqual(checkout.json()["total"], 36)

        refreshed_outlet = self.client.get("/outlet/catalog", headers=outlet_headers).json()
        self.assertEqual(refreshed_outlet["items"][0]["outletStock"], 5)
        admin_sales = self.client.get("/admin/sales", headers=admin_headers).json()
        self.assertEqual(len(admin_sales), 1)
        self.assertEqual(admin_sales[0]["quantitySold"], 3)

        overdraw_checkout = self.client.post("/outlet/checkout", headers=outlet_headers, json={
            "items": [
                {"itemId": "test-item", "quantity": 3},
                {"itemId": "test-item", "quantity": 3},
            ]
        })
        self.assertEqual(overdraw_checkout.status_code, 409)
        unchanged_catalog = self.client.get("/outlet/catalog", headers=outlet_headers).json()
        self.assertEqual(unchanged_catalog["items"][0]["outletStock"], 5)

        failed_checkout = self.client.post("/outlet/checkout", headers=outlet_headers, json={
            "items": [
                {"itemId": "test-item", "quantity": 1},
                {"itemId": "missing-item", "quantity": 1},
            ]
        })
        self.assertEqual(failed_checkout.status_code, 404)
        unchanged_catalog = self.client.get("/outlet/catalog", headers=outlet_headers).json()
        self.assertEqual(unchanged_catalog["items"][0]["outletStock"], 5)
        self.assertEqual(len(self.client.get("/admin/sales", headers=admin_headers).json()), 1)

    def test_company_codes_are_unique_and_login_checks_password(self):
        payload = {
            "companyName": "Another Shop",
            "businessCategory": "Retail",
            "companyCode": "UNIQUE-ID",
            "adminUsername": "unique_admin",
            "adminEmail": "unique@example.com",
            "password": "SecurePass123",
        }
        self.assertEqual(self.client.post("/auth/register-admin", json=payload).status_code, 201)
        self.assertEqual(self.client.post("/auth/register-admin", json=payload).status_code, 409)
        wrong_password = self.client.post("/auth/login", json={
            "companyCode": "unique-id",
            "username": "UNIQUE_ADMIN",
            "password": "BadPassword123",
        })
        self.assertEqual(wrong_password.status_code, 401)
        correct_password = self.client.post("/auth/login", json={
            "companyCode": "unique-id",
            "username": "UNIQUE_ADMIN",
            "password": "SecurePass123",
        })
        self.assertEqual(correct_password.status_code, 200, correct_password.text)


if __name__ == "__main__":
    unittest.main()
