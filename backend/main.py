from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional, List
import jwt
import bcrypt
from database import SessionLocal, engine, Base
import models
import schemas

Base.metadata.create_all(bind=engine)

app = FastAPI(title="FreelanceFlow API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "freelanceflow_jwt_secret_2024_xK9#mP"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())


def create_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if not email:
            raise HTTPException(status_code=401, detail="Invalid token")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


# ── AUTH ─────────────────────────────────────────────────────────────────────

@app.post("/auth/signup", response_model=schemas.UserOut)
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    db_user = models.User(
        name=user.name,
        email=user.email,
        password_hash=hash_password(user.password),
        profession=user.profession,
        hourly_rate=user.hourly_rate,
        currency=user.currency or "USD",
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@app.post("/auth/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    token = create_token({"sub": user.email}, timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    return {"access_token": token, "token_type": "bearer", "user": user}


@app.get("/auth/me", response_model=schemas.UserOut)
def get_me(current_user: models.User = Depends(get_current_user)):
    return current_user


@app.put("/auth/me", response_model=schemas.UserOut)
def update_me(update: schemas.UserUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    for k, v in update.dict(exclude_unset=True).items():
        setattr(current_user, k, v)
    db.commit()
    db.refresh(current_user)
    return current_user


# ── CLIENTS ───────────────────────────────────────────────────────────────────

@app.post("/clients", response_model=schemas.ClientOut)
def create_client(client: schemas.ClientCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_client = models.Client(user_id=current_user.id, **client.dict())
    db.add(db_client)
    db.commit()
    db.refresh(db_client)
    return db_client


@app.get("/clients", response_model=List[schemas.ClientOut])
def get_clients(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Client).filter(models.Client.user_id == current_user.id).all()


@app.delete("/clients/{client_id}")
def delete_client(client_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    client = db.query(models.Client).filter(models.Client.id == client_id, models.Client.user_id == current_user.id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(client)
    db.commit()
    return {"message": "Deleted"}


# ── PROJECTS ──────────────────────────────────────────────────────────────────

@app.post("/projects", response_model=schemas.ProjectOut)
def create_project(project: schemas.ProjectCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_project = models.Project(user_id=current_user.id, **project.dict())
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project


@app.get("/projects", response_model=List[schemas.ProjectOut])
def get_projects(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Project).filter(models.Project.user_id == current_user.id).order_by(models.Project.created_at.desc()).all()


@app.put("/projects/{project_id}", response_model=schemas.ProjectOut)
def update_project(project_id: int, update: schemas.ProjectUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    project = db.query(models.Project).filter(models.Project.id == project_id, models.Project.user_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Not found")
    for k, v in update.dict(exclude_unset=True).items():
        setattr(project, k, v)
    db.commit()
    db.refresh(project)
    return project


@app.delete("/projects/{project_id}")
def delete_project(project_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    project = db.query(models.Project).filter(models.Project.id == project_id, models.Project.user_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(project)
    db.commit()
    return {"message": "Deleted"}


# ── INVOICES ──────────────────────────────────────────────────────────────────

@app.post("/invoices", response_model=schemas.InvoiceOut)
def create_invoice(invoice: schemas.InvoiceCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Generate invoice number
    count = db.query(models.Invoice).filter(models.Invoice.user_id == current_user.id).count()
    inv_number = f"INV-{datetime.now().year}-{str(count + 1).zfill(4)}"

    subtotal = sum(item["quantity"] * item["rate"] for item in invoice.line_items)
    tax_amount = subtotal * (invoice.tax_rate / 100)
    total = subtotal + tax_amount

    import json
    db_invoice = models.Invoice(
        user_id=current_user.id,
        invoice_number=inv_number,
        client_id=invoice.client_id,
        project_id=invoice.project_id,
        line_items_json=json.dumps(invoice.line_items),
        tax_rate=invoice.tax_rate,
        subtotal=subtotal,
        tax_amount=tax_amount,
        total=total,
        due_date=invoice.due_date,
        notes=invoice.notes,
        status="draft",
    )
    db.add(db_invoice)
    db.commit()
    db.refresh(db_invoice)
    return _serialize_invoice(db_invoice, db)


@app.get("/invoices", response_model=List[schemas.InvoiceOut])
def get_invoices(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    invoices = db.query(models.Invoice).filter(models.Invoice.user_id == current_user.id).order_by(models.Invoice.created_at.desc()).all()
    return [_serialize_invoice(inv, db) for inv in invoices]


@app.put("/invoices/{invoice_id}/status")
def update_invoice_status(invoice_id: int, body: schemas.StatusUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    invoice = db.query(models.Invoice).filter(models.Invoice.id == invoice_id, models.Invoice.user_id == current_user.id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Not found")
    invoice.status = body.status
    if body.status == "paid":
        invoice.paid_at = datetime.utcnow()
    db.commit()
    db.refresh(invoice)
    return _serialize_invoice(invoice, db)


@app.delete("/invoices/{invoice_id}")
def delete_invoice(invoice_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    invoice = db.query(models.Invoice).filter(models.Invoice.id == invoice_id, models.Invoice.user_id == current_user.id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(invoice)
    db.commit()
    return {"message": "Deleted"}


# ── DASHBOARD ─────────────────────────────────────────────────────────────────

@app.get("/dashboard/stats")
def get_stats(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    import json
    projects = db.query(models.Project).filter(models.Project.user_id == current_user.id).all()
    invoices = db.query(models.Invoice).filter(models.Invoice.user_id == current_user.id).all()

    total_earned = sum(inv.total for inv in invoices if inv.status == "paid")
    pending_amount = sum(inv.total for inv in invoices if inv.status == "sent")
    active_projects = len([p for p in projects if p.status == "active"])
    overdue = [inv for inv in invoices if inv.status == "sent" and inv.due_date and inv.due_date < datetime.utcnow().date()]

    # Monthly earnings (last 6 months)
    from collections import defaultdict
    monthly = defaultdict(float)
    for inv in invoices:
        if inv.status == "paid" and inv.paid_at:
            key = inv.paid_at.strftime("%b %Y")
            monthly[key] += inv.total

    return {
        "total_earned": round(total_earned, 2),
        "pending_amount": round(pending_amount, 2),
        "active_projects": active_projects,
        "total_projects": len(projects),
        "total_invoices": len(invoices),
        "overdue_count": len(overdue),
        "monthly_earnings": [{"month": k, "amount": round(v, 2)} for k, v in list(monthly.items())[-6:]],
        "total_clients": db.query(models.Client).filter(models.Client.user_id == current_user.id).count(),
    }


def _serialize_invoice(inv, db):
    import json
    client = db.query(models.Client).filter(models.Client.id == inv.client_id).first()
    project = db.query(models.Project).filter(models.Project.id == inv.project_id).first() if inv.project_id else None
    return {
        "id": inv.id,
        "invoice_number": inv.invoice_number,
        "client_id": inv.client_id,
        "client_name": client.name if client else "Unknown",
        "project_id": inv.project_id,
        "project_name": project.title if project else None,
        "line_items": json.loads(inv.line_items_json) if inv.line_items_json else [],
        "tax_rate": inv.tax_rate,
        "subtotal": inv.subtotal,
        "tax_amount": inv.tax_amount,
        "total": inv.total,
        "status": inv.status,
        "due_date": str(inv.due_date) if inv.due_date else None,
        "notes": inv.notes,
        "created_at": str(inv.created_at),
        "paid_at": str(inv.paid_at) if inv.paid_at else None,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
