# pyrefly: ignore [missing-import]
from sqlalchemy import Column, String, Boolean, JSON, Text
from database import Base


class User(Base):
    """
    FHIR-aligned: Practitioner resource concept.
    Roles: receptionist | nurse | doctor | lab | cashier | manager
    """
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, nullable=False, index=True)
    specialization = Column(String, nullable=True)   # for doctors
    department = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)


class Patient(Base):
    """FHIR Patient resource."""
    __tablename__ = "patients"

    id = Column(String, primary_key=True, index=True)
    identifier = Column(JSON, nullable=True)   # [{system, value}] e.g. MRN
    name = Column(JSON, nullable=True)         # [{family, given[]}]
    gender = Column(String, nullable=True)
    birthDate = Column(String, nullable=True)
    telecom = Column(JSON, nullable=True)      # [{system, value}]
    address = Column(JSON, nullable=True)      # [{line[], city, state, postalCode, country}]
    maritalStatus = Column(JSON, nullable=True)  # FHIR CodeableConcept
    bloodGroup = Column(String, nullable=True)
    emergencyContact = Column(JSON, nullable=True)


class Encounter(Base):
    """FHIR Encounter resource."""
    __tablename__ = "encounters"

    id = Column(String, primary_key=True, index=True)
    status = Column(String, index=True)        # planned|arrived|triaged|in-progress|finished|cancelled
    encounter_class = Column("class", JSON, nullable=True)  # {code, display}
    subject = Column(JSON, nullable=True)      # {reference: "Patient/id", display}
    participant = Column(JSON, nullable=True)  # [{type, individual: {reference, display}}]
    period = Column(JSON, nullable=True)       # {start, end}
    reasonCode = Column(JSON, nullable=True)   # [{text}]
    serviceType = Column(JSON, nullable=True)  # FHIR CodeableConcept
    priority = Column(JSON, nullable=True)     # FHIR CodeableConcept


class Observation(Base):
    """FHIR Observation resource (vitals, lab values)."""
    __tablename__ = "observations"

    id = Column(String, primary_key=True, index=True)
    status = Column(String, index=True)        # registered|preliminary|final|amended
    category = Column(JSON, nullable=True)     # [{text}] e.g. "Vital Signs"
    code = Column(JSON, nullable=True)         # {text} e.g. "Blood Pressure"
    subject = Column(JSON, nullable=True)      # {reference: "Patient/id"}
    encounter = Column(JSON, nullable=True)    # {reference: "Encounter/id"}
    effectiveDateTime = Column(String, nullable=True)
    valueQuantity = Column(JSON, nullable=True)  # {value, unit, system, code}
    valueString = Column(String, nullable=True)


class Appointment(Base):
    """FHIR Appointment resource."""
    __tablename__ = "appointments"

    id = Column(String, primary_key=True, index=True)
    status = Column(String, index=True)        # proposed|pending|booked|arrived|fulfilled|cancelled|noshow
    serviceType = Column(JSON, nullable=True)  # [{coding: [{code, display}]}]
    patient_id = Column(String, nullable=False, index=True)
    patient_display = Column(String, nullable=True)
    doctor_id = Column(String, nullable=True, index=True)
    doctor_display = Column(String, nullable=True)
    start = Column(String, nullable=True)      # ISO datetime
    end = Column(String, nullable=True)        # ISO datetime
    comment = Column(Text, nullable=True)
    created_by = Column(String, nullable=True) # receptionist user id


class MedicationRequest(Base):
    """FHIR MedicationRequest resource (Prescription)."""
    __tablename__ = "medication_requests"

    id = Column(String, primary_key=True, index=True)
    status = Column(String, index=True)        # active|completed|cancelled
    intent = Column(String, default="order")   # FHIR: proposal|plan|order
    subject = Column(JSON, nullable=True)      # {reference: "Patient/id", display}
    encounter = Column(JSON, nullable=True)    # {reference: "Encounter/id"}
    requester = Column(JSON, nullable=True)    # {reference: "Practitioner/id", display}
    medicationCodeableConcept = Column(JSON, nullable=True)  # {text, coding[]}
    dosageInstruction = Column(JSON, nullable=True)  # [{text, timing, route, doseAndRate[]}]
    authoredOn = Column(String, nullable=True)
    note = Column(JSON, nullable=True)         # [{text}]


class DiagnosticReport(Base):
    """FHIR DiagnosticReport resource (Lab Report)."""
    __tablename__ = "diagnostic_reports"

    id = Column(String, primary_key=True, index=True)
    status = Column(String, index=True)        # registered|partial|preliminary|final|amended
    category = Column(JSON, nullable=True)     # [{coding: [{system, code, display}]}]
    code = Column(JSON, nullable=True)         # {coding[], text} — type of test
    subject = Column(JSON, nullable=True)      # {reference: "Patient/id", display}
    encounter = Column(JSON, nullable=True)    # {reference: "Encounter/id"}
    performer = Column(JSON, nullable=True)    # [{reference: "Practitioner/id", display}]
    effectiveDateTime = Column(String, nullable=True)
    issued = Column(String, nullable=True)
    result = Column(JSON, nullable=True)       # [{reference: "Observation/id"}]
    conclusion = Column(Text, nullable=True)
    presentedForm = Column(JSON, nullable=True)  # [{contentType, data, title}]


class NurseAssessment(Base):
    """
    Custom FHIR-aligned resource extending ClinicalImpression.
    Captures nurse triage/assessment before doctor sees patient.
    """
    __tablename__ = "nurse_assessments"

    id = Column(String, primary_key=True, index=True)
    status = Column(String, index=True)        # draft|completed|approved
    subject = Column(JSON, nullable=True)      # {reference: "Patient/id", display}
    encounter = Column(JSON, nullable=True)    # {reference: "Encounter/id"}
    assessor = Column(JSON, nullable=True)     # {reference: "Practitioner/id", display} — nurse
    approver = Column(JSON, nullable=True)     # {reference: "Practitioner/id", display} — doctor
    date = Column(String, nullable=True)
    finding = Column(JSON, nullable=True)      # vitals JSON: {bp, pulse, temp, spo2, weight, height}
    note = Column(JSON, nullable=True)         # [{text}]
    approved = Column(Boolean, default=False)


class Invoice(Base):
    """FHIR Invoice resource."""
    __tablename__ = "invoices"

    id = Column(String, primary_key=True, index=True)
    status = Column(String, index=True)        # draft|issued|balanced|cancelled
    subject = Column(JSON, nullable=True)      # {reference: "Patient/id", display}
    date = Column(String, nullable=True)
    totalNet = Column(JSON, nullable=True)     # {value, currency: "ETB"}
    totalGross = Column(JSON, nullable=True)   # {value, currency: "ETB"}
    lineItem = Column(JSON, nullable=True)     # [{sequence, chargeItemReference, priceComponent[]}]
    paymentTerms = Column(Text, nullable=True)
    note = Column(JSON, nullable=True)         # [{text}]
