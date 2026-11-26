# Stock inventory apps

The repository contains the administrator app (`:app`), the outlet sales app (`:userapp`), and the shared Render API in `backend`.

## Deploy the API to Render

1. Push this repository to GitHub and create/update a Render Blueprint from it, using the root `render.yaml`.
2. Create a MongoDB database user for the app and copy the cluster connection URI from MongoDB Atlas. In Render, set the secret environment variable `STOCK_MONGODB_URI` to that URI. URL-encode special characters in the database user's password. Restrict the database user's permissions to the application database, and configure Atlas Network Access to allow connections from Render.
3. Keep the generated `STOCK_JWT_SECRET` and MongoDB URI private. The demo administrator accounts use `PORTAL-BAKERY` / `bakery_admin` and `PORTAL-METRO` / `mart_admin`; both demo passwords are `password`. Remove or replace demo accounts before production use.
4. Wait for the service health check at `/health`.
5. Configure both Android builds with your service URL:

   ```properties
   stockApiBaseUrl=https://YOUR-SERVICE.onrender.com
   ```

   Put this in your user-level Gradle properties file, or pass `-PstockApiBaseUrl=https://YOUR-SERVICE.onrender.com` to Gradle. The default `http://10.0.2.2:8000` is for an Android emulator with the API running locally.
6. Build/install `:app` for administrators and `:userapp` for outlet staff.

The API stores companies, inventory, outlet stock, allotments, suppliers, and sales in MongoDB. Stock transfers and sales use MongoDB transactions, so use a MongoDB replica set or sharded cluster (MongoDB Atlas clusters support transactions). The administrator creates each outlet with an outlet username and password. Share those credentials and the company's Company ID (shown in the admin app header) with that outlet. Outlet staff log in using the Company ID and outlet credentials.

Existing SQLite data is not automatically copied to MongoDB. Ensure Atlas is empty or migrate any records you need before switching the API to the new database. Outlet checkout is atomic: all cart lines are validated and deducted together. The admin app refreshes server data every three seconds while signed in.

For local API development:

```powershell
cd backend
python -m pip install -r requirements.txt
$env:STOCK_MONGODB_URI = "mongodb://localhost:27017"
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```
