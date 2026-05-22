"""
Seed script for Med-Stream HMS.
Run from the backend/ directory: python seed.py
Populates with realistic Ethiopian hospital data (ETB currency, local names).
"""
import os
import sys
import bcrypt

from database import SessionLocal, engine
import models

models.Base.metadata.create_all(bind=engine)


def hash_pw(plain: str) -> str:
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()


def seed_db(db):
    # ── USERS ──────────────────────────────────────────────────────────────
    users = [
        {"id": "usr-receptionist-1", "username": "reception1", "password_hash": hash_pw("password123"),
         "full_name": "Selamawit Tadesse", "role": "receptionist", "department": "Front Desk", "is_active": True},
        {"id": "usr-nurse-1", "username": "nurse1", "password_hash": hash_pw("password123"),
         "full_name": "Tigist Hailu", "role": "nurse", "department": "General Ward", "is_active": True},
        {"id": "usr-doctor-1", "username": "doctor1", "password_hash": hash_pw("password123"),
         "full_name": "Dr. Amanuel Bekele", "role": "doctor", "specialization": "General Medicine",
         "department": "Outpatient", "is_active": True},
        {"id": "usr-doctor-2", "username": "doctor2", "password_hash": hash_pw("password123"),
         "full_name": "Dr. Mekdes Girma", "role": "doctor", "specialization": "Pediatrics",
         "department": "Pediatric Ward", "is_active": True},
        {"id": "usr-lab-1", "username": "lab1", "password_hash": hash_pw("password123"),
         "full_name": "Biruk Alemu", "role": "lab", "department": "Laboratory", "is_active": True},
        {"id": "usr-cashier-1", "username": "cashier1", "password_hash": hash_pw("password123"),
         "full_name": "Hiwot Mekonnen", "role": "cashier", "department": "Finance", "is_active": True},
        {"id": "usr-manager-1", "username": "manager1", "password_hash": hash_pw("password123"),
         "full_name": "Dawit Tesfaye", "role": "manager", "department": "Administration", "is_active": True},
    ]
    for u in users:
        if not db.query(models.User).filter(models.User.id == u["id"]).first():
            db.add(models.User(**u))

    # ── PATIENTS ────────────────────────────────────────────────────────────
    patients = [
        {
            "id": "pt-1",
            "identifier": [{"system": "http://medstream.et/mrn", "value": "MRN-10001"}],
            "name": [{"family": "Girma", "given": ["Abebe", "Tilahun"]}],
            "gender": "male", "birthDate": "1985-03-12",
            "telecom": [{"system": "phone", "value": "+251911234567"}],
            "address": [{"line": ["Bole Sub-City"], "city": "Addis Ababa", "state": "Addis Ababa",
                         "postalCode": "1000", "country": "ETH"}],
            "bloodGroup": "O+",
            "emergencyContact": {"name": "Almaz Girma", "phone": "+251922345678", "relationship": "spouse"},
        },
        {
            "id": "pt-2",
            "identifier": [{"system": "http://medstream.et/mrn", "value": "MRN-10002"}],
            "name": [{"family": "Tadesse", "given": ["Marta"]}],
            "gender": "female", "birthDate": "1992-07-25",
            "telecom": [{"system": "phone", "value": "+251933456789"}],
            "address": [{"line": ["Kirkos Sub-City"], "city": "Addis Ababa", "state": "Addis Ababa",
                         "postalCode": "1000", "country": "ETH"}],
            "bloodGroup": "A+",
            "emergencyContact": {"name": "Yonas Tadesse", "phone": "+251944567890", "relationship": "brother"},
        },
        {
            "id": "pt-3",
            "identifier": [{"system": "http://medstream.et/mrn", "value": "MRN-10003"}],
            "name": [{"family": "Bekele", "given": ["Samuel"]}],
            "gender": "male", "birthDate": "1978-11-08",
            "telecom": [{"system": "phone", "value": "+251955678901"}],
            "address": [{"line": ["Yeka Sub-City"], "city": "Addis Ababa", "state": "Addis Ababa",
                         "postalCode": "1000", "country": "ETH"}],
            "bloodGroup": "B-",
            "emergencyContact": {"name": "Sara Bekele", "phone": "+251966789012", "relationship": "wife"},
        },
        {
            "id": "pt-4",
            "identifier": [{"system": "http://medstream.et/mrn", "value": "MRN-10004"}],
            "name": [{"family": "Alemu", "given": ["Hana"]}],
            "gender": "female", "birthDate": "2001-02-14",
            "telecom": [{"system": "phone", "value": "+251977890123"}],
            "address": [{"line": ["Nifas Silk-Lafto Sub-City"], "city": "Addis Ababa", "state": "Addis Ababa",
                         "postalCode": "1000", "country": "ETH"}],
            "bloodGroup": "AB+",
        },
        {
            "id": "pt-5",
            "identifier": [{"system": "http://medstream.et/mrn", "value": "MRN-10005"}],
            "name": [{"family": "Hailu", "given": ["Tesfaye"]}],
            "gender": "male", "birthDate": "1965-09-19",
            "telecom": [{"system": "phone", "value": "+251988901234"}],
            "address": [{"line": ["Akaki-Kaliti Sub-City"], "city": "Addis Ababa", "state": "Addis Ababa",
                         "postalCode": "1000", "country": "ETH"}],
            "bloodGroup": "O-",
        },
    ]
    for p in patients:
        if not db.query(models.Patient).filter(models.Patient.id == p["id"]).first():
            db.add(models.Patient(**p))

    # ── ENCOUNTERS ──────────────────────────────────────────────────────────
    encounters = [
        {
            "id": "enc-1", "status": "in-progress",
            "encounter_class": {"code": "AMB", "display": "Ambulatory"},
            "subject": {"reference": "Patient/pt-1", "display": "Abebe Girma"},
            "participant": [{"type": "ATND", "individual": {"reference": "Practitioner/usr-doctor-1", "display": "Dr. Amanuel Bekele"}}],
            "period": {"start": "2026-05-14T08:00:00Z"},
            "reasonCode": [{"text": "Routine Checkup"}],
            "serviceType": {"text": "General Medicine"},
            "priority": {"text": "routine"},
        },
        {
            "id": "enc-2", "status": "arrived",
            "encounter_class": {"code": "EMER", "display": "Emergency"},
            "subject": {"reference": "Patient/pt-2", "display": "Marta Tadesse"},
            "participant": [{"type": "ATND", "individual": {"reference": "Practitioner/usr-doctor-1", "display": "Dr. Amanuel Bekele"}}],
            "period": {"start": "2026-05-14T09:30:00Z"},
            "reasonCode": [{"text": "Severe Headache"}],
            "serviceType": {"text": "Emergency"},
            "priority": {"text": "urgent"},
        },
        {
            "id": "enc-3", "status": "finished",
            "encounter_class": {"code": "AMB", "display": "Ambulatory"},
            "subject": {"reference": "Patient/pt-3", "display": "Samuel Bekele"},
            "participant": [{"type": "ATND", "individual": {"reference": "Practitioner/usr-doctor-2", "display": "Dr. Mekdes Girma"}}],
            "period": {"start": "2026-05-13T10:00:00Z", "end": "2026-05-13T11:00:00Z"},
            "reasonCode": [{"text": "Follow-up visit"}],
            "serviceType": {"text": "General Medicine"},
        },
    ]
    for e in encounters:
        if not db.query(models.Encounter).filter(models.Encounter.id == e["id"]).first():
            db.add(models.Encounter(**e))

    # ── APPOINTMENTS ────────────────────────────────────────────────────────
    appointments = [
        {
            "id": "appt-1", "status": "booked",
            "patient_id": "pt-1", "patient_display": "Abebe Girma",
            "doctor_id": "usr-doctor-1", "doctor_display": "Dr. Amanuel Bekele",
            "start": "2026-05-14T08:00:00Z", "end": "2026-05-14T08:30:00Z",
            "comment": "Routine checkup follow-up", "created_by": "usr-receptionist-1",
            "serviceType": [{"coding": [{"code": "GEN", "display": "General Medicine"}]}],
        },
        {
            "id": "appt-2", "status": "booked",
            "patient_id": "pt-2", "patient_display": "Marta Tadesse",
            "doctor_id": "usr-doctor-2", "doctor_display": "Dr. Mekdes Girma",
            "start": "2026-05-14T10:00:00Z", "end": "2026-05-14T10:30:00Z",
            "comment": "Pediatric consultation", "created_by": "usr-receptionist-1",
            "serviceType": [{"coding": [{"code": "PED", "display": "Pediatrics"}]}],
        },
        {
            "id": "appt-3", "status": "fulfilled",
            "patient_id": "pt-3", "patient_display": "Samuel Bekele",
            "doctor_id": "usr-doctor-1", "doctor_display": "Dr. Amanuel Bekele",
            "start": "2026-05-13T10:00:00Z", "end": "2026-05-13T10:30:00Z",
            "comment": "Follow-up", "created_by": "usr-receptionist-1",
        },
    ]
    for a in appointments:
        if not db.query(models.Appointment).filter(models.Appointment.id == a["id"]).first():
            db.add(models.Appointment(**a))

    # ── OBSERVATIONS (Vitals) ───────────────────────────────────────────────
    observations = [
        {
            "id": "obs-1", "status": "final",
            "category": [{"text": "Vital Signs"}],
            "code": {"text": "Blood Pressure"},
            "subject": {"reference": "Patient/pt-1"},
            "encounter": {"reference": "Encounter/enc-1"},
            "effectiveDateTime": "2026-05-14T08:15:00Z",
            "valueString": "120/80 mmHg",
        },
        {
            "id": "obs-2", "status": "final",
            "category": [{"text": "Vital Signs"}],
            "code": {"text": "Body Temperature"},
            "subject": {"reference": "Patient/pt-1"},
            "encounter": {"reference": "Encounter/enc-1"},
            "effectiveDateTime": "2026-05-14T08:15:00Z",
            "valueQuantity": {"value": 36.8, "unit": "°C", "system": "http://unitsofmeasure.org", "code": "Cel"},
        },
        {
            "id": "obs-3", "status": "final",
            "category": [{"text": "Vital Signs"}],
            "code": {"text": "Body Weight"},
            "subject": {"reference": "Patient/pt-3"},
            "encounter": {"reference": "Encounter/enc-3"},
            "effectiveDateTime": "2026-05-13T10:05:00Z",
            "valueQuantity": {"value": 72, "unit": "kg", "system": "http://unitsofmeasure.org", "code": "kg"},
        },
    ]
    for o in observations:
        if not db.query(models.Observation).filter(models.Observation.id == o["id"]).first():
            db.add(models.Observation(**o))

    # ── NURSE ASSESSMENTS ───────────────────────────────────────────────────
    nurse_assessments = [
        {
            "id": "na-1", "status": "completed", "approved": True,
            "subject": {"reference": "Patient/pt-1", "display": "Abebe Girma"},
            "encounter": {"reference": "Encounter/enc-1"},
            "assessor": {"reference": "Practitioner/usr-nurse-1", "display": "Tigist Hailu"},
            "approver": {"reference": "Practitioner/usr-doctor-1", "display": "Dr. Amanuel Bekele"},
            "date": "2026-05-14T08:10:00Z",
            "finding": {"bp": "120/80", "pulse": "72 bpm", "temp": "36.8°C", "spo2": "98%", "weight": "75 kg", "height": "175 cm"},
            "note": [{"text": "Patient appears stable. No acute distress observed."}],
        },
        {
            "id": "na-2", "status": "completed", "approved": False,
            "subject": {"reference": "Patient/pt-2", "display": "Marta Tadesse"},
            "encounter": {"reference": "Encounter/enc-2"},
            "assessor": {"reference": "Practitioner/usr-nurse-1", "display": "Tigist Hailu"},
            "date": "2026-05-14T09:35:00Z",
            "finding": {"bp": "140/90", "pulse": "88 bpm", "temp": "37.5°C", "spo2": "96%", "weight": "60 kg", "height": "163 cm"},
            "note": [{"text": "Patient reports severe headache. Elevated BP noted."}],
        },
    ]
    for na in nurse_assessments:
        if not db.query(models.NurseAssessment).filter(models.NurseAssessment.id == na["id"]).first():
            db.add(models.NurseAssessment(**na))

    # ── PRESCRIPTIONS ───────────────────────────────────────────────────────
    prescriptions = [
        {
            "id": "rx-1", "status": "active", "intent": "order",
            "subject": {"reference": "Patient/pt-1", "display": "Abebe Girma"},
            "encounter": {"reference": "Encounter/enc-1"},
            "requester": {"reference": "Practitioner/usr-doctor-1", "display": "Dr. Amanuel Bekele"},
            "medicationCodeableConcept": {"text": "Amoxicillin 500mg", "coding": [{"system": "http://www.nlm.nih.gov/research/umls/rxnorm", "code": "723", "display": "Amoxicillin"}]},
            "dosageInstruction": [{"text": "1 capsule 3 times daily for 7 days", "timing": {"code": {"text": "TID"}}, "route": {"text": "Oral"}}],
            "authoredOn": "2026-05-14T09:00:00Z",
            "note": [{"text": "Take with food. Complete full course."}],
        },
        {
            "id": "rx-2", "status": "active", "intent": "order",
            "subject": {"reference": "Patient/pt-3", "display": "Samuel Bekele"},
            "encounter": {"reference": "Encounter/enc-3"},
            "requester": {"reference": "Practitioner/usr-doctor-2", "display": "Dr. Mekdes Girma"},
            "medicationCodeableConcept": {"text": "Metformin 500mg"},
            "dosageInstruction": [{"text": "1 tablet twice daily with meals"}],
            "authoredOn": "2026-05-13T10:30:00Z",
        },
    ]
    for rx in prescriptions:
        if not db.query(models.MedicationRequest).filter(models.MedicationRequest.id == rx["id"]).first():
            db.add(models.MedicationRequest(**rx))

    # ── LAB REPORTS ─────────────────────────────────────────────────────────
    lab_reports = [
        {
            "id": "dr-1", "status": "final",
            "category": [{"coding": [{"system": "http://terminology.hl7.org/CodeSystem/v2-0074", "code": "HM", "display": "Hematology"}]}],
            "code": {"text": "Complete Blood Count (CBC)", "coding": [{"code": "58410-2", "display": "CBC panel - Blood by Automated count"}]},
            "subject": {"reference": "Patient/pt-1", "display": "Abebe Girma"},
            "encounter": {"reference": "Encounter/enc-1"},
            "performer": [{"reference": "Practitioner/usr-lab-1", "display": "Biruk Alemu"}],
            "effectiveDateTime": "2026-05-14T08:30:00Z",
            "issued": "2026-05-14T10:00:00Z",
            "conclusion": "WBC 7.2 x10³/µL (Normal), RBC 4.8 x10⁶/µL (Normal), Hgb 14.2 g/dL (Normal). No abnormalities detected.",
        },
        {
            "id": "dr-2", "status": "registered",
            "category": [{"coding": [{"code": "MB", "display": "Microbiology"}]}],
            "code": {"text": "Urinalysis", "coding": [{"code": "24357-6", "display": "Urinalysis macro (dipstick) panel"}]},
            "subject": {"reference": "Patient/pt-2", "display": "Marta Tadesse"},
            "encounter": {"reference": "Encounter/enc-2"},
            "performer": [{"reference": "Practitioner/usr-lab-1", "display": "Biruk Alemu"}],
            "effectiveDateTime": "2026-05-14T09:45:00Z",
            "conclusion": None,
        },
    ]
    for dr in lab_reports:
        if not db.query(models.DiagnosticReport).filter(models.DiagnosticReport.id == dr["id"]).first():
            db.add(models.DiagnosticReport(**dr))

    # ── INVOICES (ETB) ──────────────────────────────────────────────────────
    invoices = [
        {
            "id": "inv-1", "status": "issued",
            "subject": {"reference": "Patient/pt-1", "display": "Abebe Girma"},
            "date": "2026-05-14T09:00:00Z",
            "totalNet": {"value": 450.0, "currency": "ETB"},
            "totalGross": {"value": 450.0, "currency": "ETB"},
            "lineItem": [
                {"sequence": 1, "chargeItemReference": {"display": "General Consultation"}, "priceComponent": [{"type": "base", "amount": {"value": 250.0, "currency": "ETB"}}]},
                {"sequence": 2, "chargeItemReference": {"display": "CBC Lab Test"}, "priceComponent": [{"type": "base", "amount": {"value": 200.0, "currency": "ETB"}}]},
            ],
            "paymentTerms": "Payment due upon service delivery.",
        },
        {
            "id": "inv-2", "status": "balanced",
            "subject": {"reference": "Patient/pt-3", "display": "Samuel Bekele"},
            "date": "2026-05-13T11:00:00Z",
            "totalNet": {"value": 300.0, "currency": "ETB"},
            "totalGross": {"value": 300.0, "currency": "ETB"},
            "lineItem": [
                {"sequence": 1, "chargeItemReference": {"display": "Follow-up Consultation"}, "priceComponent": [{"type": "base", "amount": {"value": 200.0, "currency": "ETB"}}]},
                {"sequence": 2, "chargeItemReference": {"display": "Medication (Metformin)"}, "priceComponent": [{"type": "base", "amount": {"value": 100.0, "currency": "ETB"}}]},
            ],
        },
        {
            "id": "inv-3", "status": "draft",
            "subject": {"reference": "Patient/pt-2", "display": "Marta Tadesse"},
            "date": "2026-05-14T10:00:00Z",
            "totalNet": {"value": 550.0, "currency": "ETB"},
            "totalGross": {"value": 550.0, "currency": "ETB"},
            "lineItem": [
                {"sequence": 1, "chargeItemReference": {"display": "Emergency Consultation"}, "priceComponent": [{"type": "base", "amount": {"value": 350.0, "currency": "ETB"}}]},
                {"sequence": 2, "chargeItemReference": {"display": "Urinalysis"}, "priceComponent": [{"type": "base", "amount": {"value": 200.0, "currency": "ETB"}}]},
            ],
        },
    ]
    for inv in invoices:
        if not db.query(models.Invoice).filter(models.Invoice.id == inv["id"]).first():
            db.add(models.Invoice(**inv))

    db.commit()
    print("✅ Database seeded with Ethiopian hospital data!")


if __name__ == "__main__":
    db = SessionLocal()
    try:
        seed_db(db)
    finally:
        db.close()
