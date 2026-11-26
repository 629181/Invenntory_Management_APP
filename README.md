# Stock inventory apps

The repository contains the administrator app (`:app`), the outlet sales app (`:userapp`), and the shared Render API in `backend`.

## Deploy the API to Render

1. Push this repository to GitHub and create a Render Blueprint from it, using the root `render.yaml`.
2. The Blueprint creates the Python API and a persistent disk for its SQLite database. Wait for the service health check at `/health`.
3. Keep the generated `STOCK_JWT_SECRET` private. The demo administrator accounts use `PORTAL-BAKERY` / `bakery_admin` and `PORTAL-METRO` / `mart_admin`; both demo passwords are `password`. Change or remove these demo accounts before production use.
4. Configure both Android builds with your service URL:

   ```properties
   stockApiBaseUrl=https://YOUR-SERVICE.onrender.com
   ```

   Put this in your user-level Gradle properties file, or pass `-PstockApiBaseUrl=https://YOUR-SERVICE.onrender.com` to Gradle. The default `http://10.0.2.2:8000` is for an Android emulator with the API running locally.
5. Build/install `:app` for administrators and `:userapp` for outlet staff.

The administrator creates each outlet with an outlet username and password. Share those credentials and the company's Company ID (shown in the admin app header) with that outlet. Outlet staff log in using the Company ID and outlet credentials.

The API persists item inventory, outlet stock, allotments and sales. Outlet checkout is atomic: all cart lines are validated and deducted together. The admin app refreshes server data every three seconds while signed in.

For local API development:

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```
