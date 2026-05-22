// Extended FHIR-aligned types for Med-Stream HMS

export type HumanName = { family: string; given: string[] };
export type ContactPoint = { system: 'phone' | 'email' | 'fax'; value: string };
export type Address = { line: string[]; city: string; state: string; postalCode: string; country: string };
export type CodeableConcept = { text: string; coding?: { system?: string; code: string; display: string }[] };
export type Reference = { reference: string; display?: string };
export type Money = { value: number; currency: 'ETB' | 'USD' };
export type Annotation = { text: string; time?: string };

// ── FHIR Patient ──────────────────────────────────────────────────────────
export type Patient = {
  id: string;
  identifier: { system: string; value: string }[];
  name: HumanName[];
  gender: 'male' | 'female' | 'other' | 'unknown';
  birthDate: string;
  telecom: ContactPoint[];
  address: Address[];
  maritalStatus?: CodeableConcept;
  bloodGroup?: string;
  emergencyContact?: { name: string; phone: string; relationship: string };
};

// ── FHIR Encounter ────────────────────────────────────────────────────────
export type Encounter = {
  id: string;
  status: 'planned' | 'arrived' | 'triaged' | 'in-progress' | 'finished' | 'cancelled';
  class?: { code: string; display: string };
  subject: Reference;
  participant: { type: string; individual: Reference }[];
  period: { start: string; end?: string };
  reasonCode: { text: string }[];
  serviceType?: CodeableConcept;
  priority?: CodeableConcept;
};

// ── FHIR Observation (Vitals/Lab) ─────────────────────────────────────────
export type Observation = {
  id: string;
  status: 'registered' | 'preliminary' | 'final' | 'amended';
  category: { text: string }[];
  code: CodeableConcept;
  subject: Reference;
  encounter: Reference;
  effectiveDateTime: string;
  valueQuantity?: { value: number; unit: string; system: string; code: string };
  valueString?: string;
};

// ── FHIR Appointment ──────────────────────────────────────────────────────
export type Appointment = {
  id: string;
  status: 'proposed' | 'pending' | 'booked' | 'arrived' | 'fulfilled' | 'cancelled' | 'noshow';
  serviceType?: { coding: { code: string; display: string }[] }[];
  patient_id: string;
  patient_display: string;
  doctor_id?: string;
  doctor_display?: string;
  start: string;
  end?: string;
  comment?: string;
  created_by?: string;
};

// ── FHIR MedicationRequest (Prescription) ─────────────────────────────────
export type MedicationRequest = {
  id: string;
  status: 'active' | 'completed' | 'cancelled';
  intent: string;
  subject: Reference;
  encounter?: Reference;
  requester?: Reference;
  medicationCodeableConcept?: CodeableConcept;
  dosageInstruction?: { text: string; timing?: { code: { text: string } }; route?: { text: string } }[];
  authoredOn: string;
  note?: Annotation[];
};

// ── FHIR DiagnosticReport (Lab Report) ────────────────────────────────────
export type DiagnosticReport = {
  id: string;
  status: 'registered' | 'partial' | 'preliminary' | 'final' | 'amended';
  category?: { coding: { system?: string; code: string; display: string }[] }[];
  code: CodeableConcept;
  subject: Reference;
  encounter?: Reference;
  performer?: Reference[];
  effectiveDateTime?: string;
  issued?: string;
  result?: Reference[];
  conclusion?: string;
};

// ── Nurse Assessment (FHIR-aligned Custom) ────────────────────────────────
export type NurseAssessment = {
  id: string;
  status: 'draft' | 'completed' | 'approved';
  subject: Reference;
  encounter?: Reference;
  assessor: Reference;
  approver?: Reference;
  date: string;
  finding?: { bp?: string; pulse?: string; temp?: string; spo2?: string; weight?: string; height?: string };
  note?: Annotation[];
  approved: boolean;
};

// ── FHIR Invoice (ETB) ────────────────────────────────────────────────────
export type Invoice = {
  id: string;
  status: 'draft' | 'issued' | 'balanced' | 'cancelled';
  subject: Reference;
  date: string;
  totalNet: Money;
  totalGross: Money;
  lineItem: {
    sequence: number;
    chargeItemReference: { display: string };
    priceComponent: { type: string; amount: Money }[];
  }[];
  paymentTerms?: string;
  note?: Annotation[];
};

// ── Auth / Staff ───────────────────────────────────────────────────────────
export type Role = 'receptionist' | 'nurse' | 'doctor' | 'lab' | 'cashier' | 'manager';

export type User = {
  id: string;
  username: string;
  full_name: string;
  role: Role;
  specialization?: string;
  department?: string;
  is_active: boolean;
};

// ── Manager Summary ────────────────────────────────────────────────────────
export type ReportSummary = {
  total_patients: number;
  total_encounters: number;
  total_revenue_etb: number;
  pending_invoices: number;
  active_doctors: number;
  active_nurses: number;
  appointments_today: number;
  pending_lab_reports: number;
};
