# CareerPilot Deployment Guide

## 1. GitHub Setup

1. Ensure `.env` and `backend/uploads/*` (except `.gitkeep`) are excluded in `.gitignore`.
2. Commit the root project, `backend/`, `database/`, `docs/`, and `src/` directories.

## 2. Database Provisioning (MySQL 8 or TiDB Cloud MySQL)

### Option A: TiDB Cloud Serverless / Dedicated (Recommended Managed MySQL)
1. Create a free TiDB Cloud Serverless cluster in the TiDB Cloud console.
2. Open **Connect** in your cluster dashboard to copy your host (`gateway01.<region>.prod.aws.tidbcloud.com`), port (`4000`), username, and generated password.
3. Run `database/schema.sql` and `database/seed.sql` via the TiDB Cloud SQL Editor or `mysql` CLI with `--ssl-mode=VERIFY_IDENTITY`.
4. Set environment variables:
   ```env
   DB_HOST=gateway01.<region>.prod.aws.tidbcloud.com
   DB_PORT=4000
   DB_USER=<cluster-prefix>.root
   DB_PASSWORD=<your-password>
   DB_NAME=careerpilot
   DB_SSL=true
   DB_SSL_REJECT_UNAUTHORIZED=true
   ```
   `backend/config/db.js` automatically negotiates TLSv1.2+ for TiDB Cloud.

### Option B: Standard MySQL 8 (Local, RDS, Cloud SQL, DigitalOcean)
1. Provision MySQL 8.0+.
2. Import `database/schema.sql` and `database/seed.sql`.
3. Set `DB_HOST`, `DB_PORT=3306`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=careerpilot`, and `DB_SSL=false` (or `true` with `DB_SSL_CA` if required).

## 3. Server Environment Variables

- `NODE_ENV=production`
- `PORT=3000` (or platform-assigned port)
- `JWT_SECRET` (strong 32+ character random string)
- `CORS_ORIGIN` (comma-separated allowed frontend URLs)
- `MAX_FILE_SIZE_MB=5`

## 4. Build & Start Commands

- Build frontend assets: `npm run build`
- Start unified server: `npm run start` (`node server.ts`)
- Or run `backend/` standalone (`cd backend && npm start`) and deploy the Vite `dist/` bundle separately.

## 5. Persistent File Storage

In local or VM deployments, resumes save under `UPLOAD_DIR`. For ephemeral container platforms, replace local disk storage in `backend/controllers/resumeController.js` and `backend/routes/resumeRoutes.js` with private object storage (S3 or GCS).
