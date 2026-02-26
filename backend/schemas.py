from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime, date


# ── USER ──────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    profession: Optional[str] = "Freelancer"
    hourly_rate: Optional[float] = 50.0
    currency: Optional[str] = "USD"


class UserUpdate(BaseModel):
    name: Optional[str] = None
    profession: Optional[str] = None
    hourly_rate: Optional[float] = None
    currency: Optional[str] = None


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    profession: str
    hourly_rate: float
    currency: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# ── CLIENT ────────────────────────────────────────────────────────────────────

class ClientCreate(BaseModel):
    name: str
    email: Optional[str] = ""
    company: Optional[str] = ""
    phone: Optional[str] = ""
    address: Optional[str] = ""


class ClientOut(BaseModel):
    id: int
    name: str
    email: str
    company: str
    phone: str
    address: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── PROJECT ───────────────────────────────────────────────────────────────────

class ProjectCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    client_id: Optional[int] = None
    status: Optional[str] = "active"
    budget: Optional[float] = 0.0
    budget_type: Optional[str] = "fixed"
    hours_logged: Optional[float] = 0.0
    deadline: Optional[date] = None
    tags: Optional[str] = ""


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    client_id: Optional[int] = None
    status: Optional[str] = None
    budget: Optional[float] = None
    budget_type: Optional[str] = None
    hours_logged: Optional[float] = None
    deadline: Optional[date] = None
    tags: Optional[str] = None


class ProjectOut(BaseModel):
    id: int
    title: str
    description: str
    client_id: Optional[int]
    status: str
    budget: float
    budget_type: str
    hours_logged: float
    deadline: Optional[date]
    tags: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── INVOICE ───────────────────────────────────────────────────────────────────

class InvoiceCreate(BaseModel):
    client_id: int
    project_id: Optional[int] = None
    line_items: List[Any] = []
    tax_rate: Optional[float] = 0.0
    due_date: Optional[date] = None
    notes: Optional[str] = ""


class InvoiceOut(BaseModel):
    id: int
    invoice_number: str
    client_id: int
    client_name: str
    project_id: Optional[int]
    project_name: Optional[str]
    line_items: List[Any]
    tax_rate: float
    subtotal: float
    tax_amount: float
    total: float
    status: str
    due_date: Optional[str]
    notes: str
    created_at: str
    paid_at: Optional[str]


class StatusUpdate(BaseModel):
    status: str
