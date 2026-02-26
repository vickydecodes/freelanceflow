# ⚡ FreelanceFlow — Freelancer Project & Invoice Manager

> A no-nonsense, brutalist-design project & invoice management system built for freelancers who mean business.

---

## 🎯 What Is It?

FreelanceFlow lets freelancers manage their entire workflow from one place:

- Track clients and projects
- Build professional invoices with line items & tax
- Monitor payment status and earnings
- View revenue charts and analytics

**Stack:** ReactJS + Tailwind CSS + Python FastAPI + SQLite

---

## 📦 5 Modules

| #   | Module        | Route        | Description                                           |
| --- | ------------- | ------------ | ----------------------------------------------------- |
| 1   | **Login**     | `/login`     | Split-panel editorial login page                      |
| 2   | **Signup**    | `/signup`    | 2-step onboarding (account + profile)                 |
| 3   | **Dashboard** | `/dashboard` | Revenue charts, stats, overdue alerts                 |
| 4   | **Projects**  | `/projects`  | Full CRUD project kanban with filters                 |
| 5   | **Invoices**  | `/invoices`  | Invoice builder with line items, tax, status tracking |
| +   | **Clients**   | `/clients`   | Client address book                                   |

---

## 🚀 Quick Start

### Mac / Linux

```bash
chmod +x start.sh
./start.sh
```

### Windows

```
Double-click start.bat
```

### Manual Setup

**Backend:**

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend (new terminal):**

```bash
cd frontend
npm install
npm run dev
```

---

## 🌐 URLs

| Service  | URL                        |
| -------- | -------------------------- |
| App      | http://localhost:5173      |
| API      | http://localhost:8000      |
| API Docs | http://localhost:8000/docs |

---

## 🗂️ Structure

```
freelanceflow/
├── backend/
│   ├── main.py          # FastAPI routes (auth, clients, projects, invoices, stats)
│   ├── models.py        # SQLAlchemy models
│   ├── schemas.py       # Pydantic schemas
│   ├── database.py      # SQLite connection
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx      # Module 1 - split panel
│   │   │   ├── Signup.jsx     # Module 2 - 2-step form
│   │   │   ├── Dashboard.jsx  # Module 3 - stats + charts
│   │   │   ├── Projects.jsx   # Module 4 - project CRUD
│   │   │   ├── Invoices.jsx   # Module 5 - invoice builder
│   │   │   └── Clients.jsx    # Client manager
│   │   ├── components/
│   │   │   └── Layout.jsx     # Dark sidebar layout
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   └── utils/api.js
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
├── start.sh
├── start.bat
└── README.md
```

---

## ✨ Features

- JWT authentication with bcrypt hashing
- 2-step signup with profession & currency selection
- Multi-currency support (USD, EUR, GBP, INR, CAD)
- Project tracking with status filters (active/paused/completed/cancelled)
- Invoice builder with dynamic line items + tax calculation
- Invoice lifecycle: draft → sent → paid / overdue
- Monthly earnings bar chart
- Overdue invoice alerts on dashboard
- Brutalist editorial UI design (cream, charcoal, rust palette)
- Fully responsive (mobile + desktop)
- SQLite database — zero setup required

---

Built using FastAPI + React
