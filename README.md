# OralVis Healthcare — Full Stack Starter

This project implements the OralVis coding task: a minimal full-stack web app where a Technician uploads patient scans and a Dentist views them.

## How to run locally

1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env to add CLOUDINARY credentials and JWT_SECRET
npm install
npm run dev
```

2. Frontend

```bash
cd frontend
npm install
npm run dev
```

- Frontend runs on Vite (usually http://localhost:5173)
- Backend runs on http://localhost:4000 (unless changed)

## Test accounts

- Technician: tech@example.com / techpass
- Dentist: dentist@example.com / dentistpass

## Notes

- Set Cloudinary credentials in backend/.env to enable image uploads. If you don't have Cloudinary, you can adapt the code to use local storage or S3.
- SQLite database file `oralvis.db` is created in the backend folder.
