from pydantic import BaseModel, Field
from typing import List, Optional, Any, Dict


# ──────────────────────────────────────────────
# AUTH
# ──────────────────────────────────────────────
class LoginRequest(BaseModel):
    username: str
    password: str

class UserOut(BaseModel):
    id: str
    username: str
    full_name: str
    role: str
    specialization: Optional[str] = None
    department: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True

class LoginResponse(BaseModel):
    user: UserOut
    message: str = "Login successful"


# ──────────────────────────────────────────────
# USER / STAFF (Practitioner)
# ──────────────────────────────────────────────
class UserCreate(BaseModel):
    id: str
    username: str
    password: str
    full_name: str
    role: str
    specialization: Optional[str] = None
    department: Optional[str] = None
    is_active: bool = True


# ──────────────────────────────────────────────
# PATIENT (FHIR Patient)
# ──────────────────────────────────────────────
class PatientBase(BaseModel):
    id: str
    identifier: Optional[List[Dict[str, Any]]] = None
    name: Optional[List[Dict[str, Any]]] = None
    gender: Optional[str] = None
    birthDate: Optional[str] = None
    telecom: Optional[List[Dict[str, Any]]] = None
    address: Optional[List[Dict[str, Any]]] = None
    maritalStatus: Optional[Dict[str, Any]] = None
    bloodGroup: Optional[str] = None
    emergencyContact: Optional[Dict[str, Any]] = None

class PatientCreate(PatientBase):
    pass

class Patient(PatientBase):
    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# ENCOUNTER (FHIR Encounter)
# ──────────────────────────────────────────────
class EncounterBase(BaseModel):
    id: str
    status: str
    encounter_class: Optional[Dict[str, Any]] = Field(None, alias="class")
    subject: Optional[Dict[str, Any]] = None
    participant: Optional[List[Dict[str, Any]]] = None
    period: Optional[Dict[str, Any]] = None
    reasonCode: Optional[List[Dict[str, Any]]] = None
    serviceType: Optional[Dict[str, Any]] = None
    priority: Optional[Dict[str, Any]] = None

class EncounterCreate(EncounterBase):
    pass

class Encounter(EncounterBase):
    class Config:
        from_attributes = True
        populate_by_name = True


# ──────────────────────────────────────────────
# OBSERVATION (FHIR Observation)
# ──────────────────────────────────────────────
class ObservationBase(BaseModel):
    id: str
    status: str
    category: Optional[List[Dict[str, Any]]] = None
    code: Optional[Dict[str, Any]] = None
    subject: Optional[Dict[str, Any]] = None
    encounter: Optional[Dict[str, Any]] = None
    effectiveDateTime: Optional[str] = None
    valueQuantity: Optional[Dict[str, Any]] = None
    valueString: Optional[str] = None

class ObservationCreate(ObservationBase):
    pass

class Observation(ObservationBase):
    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# APPOINTMENT (FHIR Appointment)
# ──────────────────────────────────────────────
class AppointmentBase(BaseModel):
    id: str
    status: str
    serviceType: Optional[List[Dict[str, Any]]] = None
    patient_id: str
    patient_display: Optional[str] = None
    doctor_id: Optional[str] = None
    doctor_display: Optional[str] = None
    start: Optional[str] = None
    end: Optional[str] = None
    comment: Optional[str] = None
    created_by: Optional[str] = None

class AppointmentCreate(AppointmentBase):
    pass

class AppointmentUpdate(BaseModel):
    status: Optional[str] = None
    comment: Optional[str] = None
    start: Optional[str] = None
    end: Optional[str] = None

class Appointment(AppointmentBase):
    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# MEDICATION REQUEST / PRESCRIPTION (FHIR MedicationRequest)
# ──────────────────────────────────────────────
class MedicationRequestBase(BaseModel):
    id: str
    status: str
    intent: str = "order"
    subject: Optional[Dict[str, Any]] = None
    encounter: Optional[Dict[str, Any]] = None
    requester: Optional[Dict[str, Any]] = None
    medicationCodeableConcept: Optional[Dict[str, Any]] = None
    dosageInstruction: Optional[List[Dict[str, Any]]] = None
    authoredOn: Optional[str] = None
    note: Optional[List[Dict[str, Any]]] = None

class MedicationRequestCreate(MedicationRequestBase):
    pass

class MedicationRequestUpdate(BaseModel):
    status: Optional[str] = None

class MedicationRequest(MedicationRequestBase):
    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# DIAGNOSTIC REPORT / LAB REPORT (FHIR DiagnosticReport)
# ──────────────────────────────────────────────
class DiagnosticReportBase(BaseModel):
    id: str
    status: str
    category: Optional[List[Dict[str, Any]]] = None
    code: Optional[Dict[str, Any]] = None
    subject: Optional[Dict[str, Any]] = None
    encounter: Optional[Dict[str, Any]] = None
    performer: Optional[List[Dict[str, Any]]] = None
    effectiveDateTime: Optional[str] = None
    issued: Optional[str] = None
    result: Optional[List[Dict[str, Any]]] = None
    conclusion: Optional[str] = None
    presentedForm: Optional[List[Dict[str, Any]]] = None

class DiagnosticReportCreate(DiagnosticReportBase):
    pass

class DiagnosticReportUpdate(BaseModel):
    status: Optional[str] = None
    conclusion: Optional[str] = None
    issued: Optional[str] = None
    result: Optional[List[Dict[str, Any]]] = None

class DiagnosticReport(DiagnosticReportBase):
    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# NURSE ASSESSMENT (Custom FHIR-aligned)
# ──────────────────────────────────────────────
class NurseAssessmentBase(BaseModel):
    id: str
    status: str
    subject: Optional[Dict[str, Any]] = None
    encounter: Optional[Dict[str, Any]] = None
    assessor: Optional[Dict[str, Any]] = None
    approver: Optional[Dict[str, Any]] = None
    date: Optional[str] = None
    finding: Optional[Dict[str, Any]] = None   # vitals: {bp, pulse, temp, spo2, weight, height}
    note: Optional[List[Dict[str, Any]]] = None
    approved: bool = False

class NurseAssessmentCreate(NurseAssessmentBase):
    pass

class NurseAssessmentUpdate(BaseModel):
    approved: Optional[bool] = None
    status: Optional[str] = None
    approver: Optional[Dict[str, Any]] = None

class NurseAssessment(NurseAssessmentBase):
    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# INVOICE (FHIR Invoice) — ETB currency
# ──────────────────────────────────────────────
class InvoiceBase(BaseModel):
    id: str
    status: str
    subject: Optional[Dict[str, Any]] = None
    date: Optional[str] = None
    totalNet: Optional[Dict[str, Any]] = None    # {value, currency: "ETB"}
    totalGross: Optional[Dict[str, Any]] = None  # {value, currency: "ETB"}
    lineItem: Optional[List[Dict[str, Any]]] = None
    paymentTerms: Optional[str] = None
    note: Optional[List[Dict[str, Any]]] = None

class InvoiceCreate(InvoiceBase):
    pass

class InvoiceUpdate(BaseModel):
    status: Optional[str] = None

class Invoice(InvoiceBase):
    class Config:
        from_attributes = True


# ──────────────────────────────────────────────
# MANAGER REPORT SUMMARY
# ──────────────────────────────────────────────
class ReportSummary(BaseModel):
    total_patients: int
    total_encounters: int
    total_revenue_etb: float
    pending_invoices: int
    active_doctors: int
    active_nurses: int
    appointments_today: int
    pending_lab_reports: int
