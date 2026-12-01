# EstatePro — Real Estate Management & Lead Generation Platform

EstatePro is a full-stack real estate showcase and lead management CRM built for property dealers, builders, and advisory teams across **Faridabad & Delhi NCR**.

## Architecture
- **Frontend (`frontend/`)**: React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide Icons
- **Backend (`backend/`)**: Python 3.12, Django 5.1, Django REST Framework, SimpleJWT, `drf-spectacular` (Swagger/ReDoc), `django-filter`
- **Database**: PostgreSQL via `DATABASE_URL` in production (automatic SQLite fallback for local development)
- **Media Storage**: Cloudinary (when configured via env vars) with automatic local `/media/` fallback

## Project Structure
```
estatepro/
├── backend/
│   ├── config/
│   ├── accounts/
│   ├── properties/
│   ├── enquiries/
│   ├── leads/
│   ├── dashboard/
│   ├── common/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/{public,customer,agent,admin}/
│   │   ├── context/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── docs/
    ├── api-documentation.md
    └── database-design.md
```

## Quick Start (Local Development)

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py seed_demo_data
python manage.py runserver
```
Backend API will run at `http://127.0.0.1:8000/api/` and Swagger docs at `http://127.0.0.1:8000/api/docs/`.

### 2. Frontend Setup
```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```
Frontend will run at `http://localhost:5173`.

> **Portfolio Demo Tip**: After running `seed_demo_data`, visit `/login` to access clearly-labelled 1-click demo logins for Customer, Agent, and Admin roles using fictional Faridabad & Delhi NCR sample data.

### 3. Run Backend Tests
```bash
cd backend
venv\Scripts\python.exe manage.py test
```

## Production Deployment (Render + Vercel)
1. **PostgreSQL + Backend (Render)**:
   - Set `DEBUG=False`, a strong `SECRET_KEY`, `ALLOWED_HOSTS`, `DATABASE_URL` (Managed PostgreSQL), `CORS_ALLOWED_ORIGINS` (your Vercel URL), and optional Cloudinary keys.
   - Build command: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate`
   - Start command: `gunicorn config.wsgi:application`
2. **Frontend (Vercel)**:
   - Root directory: `frontend`
   - Build command: `npm run build`, Output directory: `dist`
   - Env var: `VITE_API_BASE_URL=https://your-render-backend.onrender.com/api`

## Documentation
- [Database Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
