import bcrypt
import uuid
from datetime import datetime, date
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional

import models, schemas
from database import engine, get_db

# Create all tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Med-Stream HMS API", version="2.0.0",
              description="FHIR-aligned Hospital Management System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────────
def new_id(prefix: str = "") -> str:
    return f"{prefix}{uuid.uuid4().hex[:12]}"

def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())


# ─────────────────────────────────────────────────────────────
# AUTH
# ─────────────────────────────────────────────────────────────
@app.post("/api/auth/login", response_model=schemas.LoginResponse)
def login(req: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == req.username).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account disabled")
    return schemas.LoginResponse(user=schemas.UserOut.model_validate(user))

@app.get("/api/auth/me/{user_id}", response_model=schemas.UserOut)
def get_me(user_id: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# ─────────────────────────────────────────────────────────────
# USERS / STAFF
# ─────────────────────────────────────────────────────────────
@app.get("/api/users", response_model=List[schemas.UserOut])
def list_users(role: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(models.User)
    if role:
        q = q.filter(models.User.role == role)
    return q.all()

@app.post("/api/users", response_model=schemas.UserOut)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.username == user.username).first():
        raise HTTPException(status_code=400, detail="Username already exists")
    db_user = models.User(
        id=user.id or new_id("usr-"),
        username=user.username,
        password_hash=hash_password(user.password),
        full_name=user.full_name,
        role=user.role,
        specialization=user.specialization,
        department=user.department,
        is_active=user.is_active,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


# ─────────────────────────────────────────────────────────────
# PATIENTS (FHIR Patient)
# ─────────────────────────────────────────────────────────────
@app.get("/api/patients", response_model=List[schemas.Patient])
def list_patients(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Patient).offset(skip).limit(limit).all()

@app.get("/api/patients/{patient_id}", response_model=schemas.Patient)
def get_patient(patient_id: str, db: Session = Depends(get_db)):
    p = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Patient not found")
    return p

@app.post("/api/patients", response_model=schemas.Patient)
def create_patient(patient: schemas.PatientCreate, db: Session = Depends(get_db)):
    if not patient.id:
        patient.id = new_id("pt-")
    if db.query(models.Patient).filter(models.Patient.id == patient.id).first():
        raise HTTPException(status_code=400, detail="Patient already exists")
    db_patient = models.Patient(**patient.model_dump())
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient


# ─────────────────────────────────────────────────────────────
# ENCOUNTERS (FHIR Encounter)
# ─────────────────────────────────────────────────────────────
@app.get("/api/encounters", response_model=List[schemas.Encounter])
def list_encounters(status: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(models.Encounter)
    if status:
        q = q.filter(models.Encounter.status == status)
    return q.all()

@app.post("/api/encounters", response_model=schemas.Encounter)
def create_encounter(encounter: schemas.EncounterCreate, db: Session = Depends(get_db)):
    if not encounter.id:
        encounter.id = new_id("enc-")
    data = encounter.model_dump(by_alias=True)
    if "class" in data:
        data["encounter_class"] = data.pop("class")
    db_enc = models.Encounter(**data)
    db.add(db_enc)
    db.commit()
    db.refresh(db_enc)
    return db_enc

@app.patch("/api/encounters/{encounter_id}")
def update_encounter_status(encounter_id: str, status: str, db: Session = Depends(get_db)):
    enc = db.query(models.Encounter).filter(models.Encounter.id == encounter_id).first()
    if not enc:
        raise HTTPException(status_code=404, detail="Encounter not found")
    enc.status = status
    if status == "finished":
        enc.period = {**(enc.period or {}), "end": datetime.utcnow().isoformat() + "Z"}
    db.commit()
    return {"status": "updated"}


# ─────────────────────────────────────────────────────────────
# OBSERVATIONS (FHIR Observation)
# ─────────────────────────────────────────────────────────────
@app.get("/api/observations", response_model=List[schemas.Observation])
def list_observations(patient_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(models.Observation)
    if patient_id:
        q = q.filter(models.Observation.subject["reference"].astext == f"Patient/{patient_id}")
    return q.all()

@app.post("/api/observations", response_model=schemas.Observation)
def create_observation(obs: schemas.ObservationCreate, db: Session = Depends(get_db)):
    if not obs.id:
        obs.id = new_id("obs-")
    db_obs = models.Observation(**obs.model_dump())
    db.add(db_obs)
    db.commit()
    db.refresh(db_obs)
    return db_obs


# ─────────────────────────────────────────────────────────────
# APPOINTMENTS (FHIR Appointment)
# ─────────────────────────────────────────────────────────────
@app.get("/api/appointments", response_model=List[schemas.Appointment])
def list_appointments(
    patient_id: Optional[str] = None,
    doctor_id: Optional[str] = None,
    status: Optional[str] = None,
    date_filter: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(models.Appointment)
    if patient_id:
        q = q.filter(models.Appointment.patient_id == patient_id)
    if doctor_id:
        q = q.filter(models.Appointment.doctor_id == doctor_id)
    if status:
        q = q.filter(models.Appointment.status == status)
    if date_filter:
        q = q.filter(models.Appointment.start.like(f"{date_filter}%"))
    return q.all()

@app.post("/api/appointments", response_model=schemas.Appointment)
def create_appointment(appt: schemas.AppointmentCreate, db: Session = Depends(get_db)):
    if not appt.id:
        appt.id = new_id("appt-")
    db_appt = models.Appointment(**appt.model_dump())
    db.add(db_appt)
    db.commit()
    db.refresh(db_appt)
    return db_appt

@app.patch("/api/appointments/{appt_id}", response_model=schemas.Appointment)
def update_appointment(appt_id: str, update: schemas.AppointmentUpdate, db: Session = Depends(get_db)):
    appt = db.query(models.Appointment).filter(models.Appointment.id == appt_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    for field, value in update.model_dump(exclude_none=True).items():
        setattr(appt, field, value)
    db.commit()
    db.refresh(appt)
    return appt


# ─────────────────────────────────────────────────────────────
# MEDICATION REQUESTS / PRESCRIPTIONS (FHIR MedicationRequest)
# ─────────────────────────────────────────────────────────────
@app.get("/api/medication-requests", response_model=List[schemas.MedicationRequest])
def list_medication_requests(patient_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(models.MedicationRequest)
    if patient_id:
        q = q.filter(models.MedicationRequest.subject["reference"].astext == f"Patient/{patient_id}")
    return q.all()

@app.post("/api/medication-requests", response_model=schemas.MedicationRequest)
def create_medication_request(rx: schemas.MedicationRequestCreate, db: Session = Depends(get_db)):
    if not rx.id:
        rx.id = new_id("rx-")
    db_rx = models.MedicationRequest(**rx.model_dump())
    db.add(db_rx)
    db.commit()
    db.refresh(db_rx)
    return db_rx

@app.patch("/api/medication-requests/{rx_id}")
def update_medication_request(rx_id: str, update: schemas.MedicationRequestUpdate, db: Session = Depends(get_db)):
    rx = db.query(models.MedicationRequest).filter(models.MedicationRequest.id == rx_id).first()
    if not rx:
        raise HTTPException(status_code=404, detail="Prescription not found")
    for field, value in update.model_dump(exclude_none=True).items():
        setattr(rx, field, value)
    db.commit()
    return {"status": "updated"}


# ─────────────────────────────────────────────────────────────
# DIAGNOSTIC REPORTS / LAB REPORTS (FHIR DiagnosticReport)
# ─────────────────────────────────────────────────────────────
@app.get("/api/diagnostic-reports", response_model=List[schemas.DiagnosticReport])
def list_diagnostic_reports(status: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(models.DiagnosticReport)
    if status:
        q = q.filter(models.DiagnosticReport.status == status)
    return q.all()

@app.post("/api/diagnostic-reports", response_model=schemas.DiagnosticReport)
def create_diagnostic_report(report: schemas.DiagnosticReportCreate, db: Session = Depends(get_db)):
    if not report.id:
        report.id = new_id("dr-")
    db_report = models.DiagnosticReport(**report.model_dump())
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    return db_report

@app.patch("/api/diagnostic-reports/{report_id}", response_model=schemas.DiagnosticReport)
def update_diagnostic_report(report_id: str, update: schemas.DiagnosticReportUpdate, db: Session = Depends(get_db)):
    report = db.query(models.DiagnosticReport).filter(models.DiagnosticReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Lab report not found")
    for field, value in update.model_dump(exclude_none=True).items():
        setattr(report, field, value)
    if update.status == "final":
        report.issued = datetime.utcnow().isoformat() + "Z"
    db.commit()
    db.refresh(report)
    return report


# ─────────────────────────────────────────────────────────────
# NURSE ASSESSMENTS
# ─────────────────────────────────────────────────────────────
@app.get("/api/nurse-assessments", response_model=List[schemas.NurseAssessment])
def list_nurse_assessments(approved: Optional[bool] = None, db: Session = Depends(get_db)):
    q = db.query(models.NurseAssessment)
    if approved is not None:
        q = q.filter(models.NurseAssessment.approved == approved)
    return q.all()

@app.post("/api/nurse-assessments", response_model=schemas.NurseAssessment)
def create_nurse_assessment(assessment: schemas.NurseAssessmentCreate, db: Session = Depends(get_db)):
    if not assessment.id:
        assessment.id = new_id("na-")
    db_na = models.NurseAssessment(**assessment.model_dump())
    db.add(db_na)
    db.commit()
    db.refresh(db_na)
    return db_na

@app.patch("/api/nurse-assessments/{na_id}", response_model=schemas.NurseAssessment)
def update_nurse_assessment(na_id: str, update: schemas.NurseAssessmentUpdate, db: Session = Depends(get_db)):
    na = db.query(models.NurseAssessment).filter(models.NurseAssessment.id == na_id).first()
    if not na:
        raise HTTPException(status_code=404, detail="Nurse assessment not found")
    for field, value in update.model_dump(exclude_none=True).items():
        setattr(na, field, value)
    if update.approved:
        na.status = "approved"
    db.commit()
    db.refresh(na)
    return na


# ─────────────────────────────────────────────────────────────
# INVOICES (FHIR Invoice) — ETB
# ─────────────────────────────────────────────────────────────
@app.get("/api/invoices", response_model=List[schemas.Invoice])
def list_invoices(status: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(models.Invoice)
    if status:
        q = q.filter(models.Invoice.status == status)
    return q.all()

@app.post("/api/invoices", response_model=schemas.Invoice)
def create_invoice(invoice: schemas.InvoiceCreate, db: Session = Depends(get_db)):
    if not invoice.id:
        invoice.id = new_id("inv-")
    db_inv = models.Invoice(**invoice.model_dump())
    db.add(db_inv)
    db.commit()
    db.refresh(db_inv)
    return db_inv

@app.patch("/api/invoices/{inv_id}", response_model=schemas.Invoice)
def update_invoice(inv_id: str, update: schemas.InvoiceUpdate, db: Session = Depends(get_db)):
    inv = db.query(models.Invoice).filter(models.Invoice.id == inv_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")
    for field, value in update.model_dump(exclude_none=True).items():
        setattr(inv, field, value)
    db.commit()
    db.refresh(inv)
    return inv


# ─────────────────────────────────────────────────────────────
# MANAGER REPORT SUMMARY
# ─────────────────────────────────────────────────────────────
@app.get("/api/reports/summary", response_model=schemas.ReportSummary)
def get_report_summary(db: Session = Depends(get_db)):
    today = date.today().isoformat()
    balanced_invoices = db.query(models.Invoice).filter(models.Invoice.status == "balanced").all()
    total_revenue = sum(
        (inv.totalGross or {}).get("value", 0) for inv in balanced_invoices
    )
    return schemas.ReportSummary(
        total_patients=db.query(models.Patient).count(),
        total_encounters=db.query(models.Encounter).count(),
        total_revenue_etb=total_revenue,
        pending_invoices=db.query(models.Invoice).filter(models.Invoice.status.in_(["draft", "issued"])).count(),
        active_doctors=db.query(models.User).filter(models.User.role == "doctor", models.User.is_active == True).count(),
        active_nurses=db.query(models.User).filter(models.User.role == "nurse", models.User.is_active == True).count(),
        appointments_today=db.query(models.Appointment).filter(models.Appointment.start.like(f"{today}%")).count(),
        pending_lab_reports=db.query(models.DiagnosticReport).filter(models.DiagnosticReport.status.in_(["registered", "partial"])).count(),
    )


# ─────────────────────────────────────────────────────────────
# SEED ENDPOINT
# ─────────────────────────────────────────────────────────────
@app.get("/api/seed")
def seed_data(db: Session = Depends(get_db)):
    from seed import seed_db
    seed_db(db)
    return {"status": "seeded"}
