# Deploy FuelTrack publicly on Render

## 1. Upload with GitHub Desktop

Add this local folder as a repository:

```text
C:\Users\Lakshay\Documents\Codex\2026-06-18\i-want-to-build-an-app\outputs\fueltrack-beginner-code
```

Commit all changes, then click **Publish repository**.

## 2. Create PostgreSQL on Render

1. Open Render Dashboard.
2. Select **New > PostgreSQL**.
3. Name it `fueltrack-db`.
4. Create it and copy its **Internal Database URL**.

## 3. Create the public website

1. Select **New > Web Service**.
2. Connect the GitHub `fueltrack` repository.
3. Render will detect the `Dockerfile`; choose **Docker**.
4. Add these environment variables:

```text
DATABASE_URL=<Render Internal Database URL>
SECRET_KEY=<a long random value>
ADMIN_NAME=FuelTrack Admin
ADMIN_EMAIL=<your admin email>
ADMIN_PASSWORD=<a strong admin password>
```

5. Click **Create Web Service**.

After deployment, Render provides a public URL similar to:

```text
https://fueltrack-xxxx.onrender.com
```

Do not upload `backend/.env`; add secrets only in Render Environment settings.
