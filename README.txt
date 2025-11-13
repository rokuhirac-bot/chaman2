
SkillShare Lite - full project (frontend + backend)

Quick start (local):
1. Install MongoDB locally or use Atlas.
2. Copy backend/.env.example to backend/.env and set MONGO_URI and JWT_SECRET.
3. cd backend && npm install
4. npm run dev (or npm start)
5. Open http://localhost:4000

Notes:
- Uploaded videos are saved to /uploads (or the UPLOAD_DIR environment variable).
- In production, switch to S3 for file storage.
