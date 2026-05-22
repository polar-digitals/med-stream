import {
  Patient, Encounter, Observation, Appointment,
  MedicationRequest, DiagnosticReport, NurseAssessment,
  Invoice, User, ReportSummary
} from '@/types/fhir';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    ...init,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `Request failed: ${res.status}`);
  }
  return res.json();
}

// ── AUTH ──────────────────────────────────────────────────────────────────
export const login = (username: string, password: string) =>
  apiFetch<{ user: User; message: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });

// ── USERS / STAFF ─────────────────────────────────────────────────────────
export const fetchUsers = (role?: string) =>
  apiFetch<User[]>(`/users${role ? `?role=${role}` : ''}`);

// ── PATIENTS ──────────────────────────────────────────────────────────────
export const fetchPatients = () => apiFetch<Patient[]>('/patients');
export const fetchPatient = (id: string) => apiFetch<Patient>(`/patients/${id}`);
export const createPatient = (data: Partial<Patient>) =>
  apiFetch<Patient>('/patients', { method: 'POST', body: JSON.stringify(data) });

// ── ENCOUNTERS ────────────────────────────────────────────────────────────
export const fetchEncounters = (status?: string) =>
  apiFetch<Encounter[]>(`/encounters${status ? `?status=${status}` : ''}`);
export const createEncounter = (data: Partial<Encounter>) =>
  apiFetch<Encounter>('/encounters', { method: 'POST', body: JSON.stringify(data) });
export const updateEncounterStatus = (id: string, status: string) =>
  apiFetch(`/encounters/${id}?status=${status}`, { method: 'PATCH' });

// ── OBSERVATIONS ──────────────────────────────────────────────────────────
export const fetchObservations = (patientId?: string) =>
  apiFetch<Observation[]>(`/observations${patientId ? `?patient_id=${patientId}` : ''}`);
export const createObservation = (data: Partial<Observation>) =>
  apiFetch<Observation>('/observations', { method: 'POST', body: JSON.stringify(data) });

// ── APPOINTMENTS ──────────────────────────────────────────────────────────
export const fetchAppointments = (params?: { patient_id?: string; doctor_id?: string; status?: string; date_filter?: string }) => {
  const q = new URLSearchParams(params as Record<string, string>).toString();
  return apiFetch<Appointment[]>(`/appointments${q ? `?${q}` : ''}`);
};
export const createAppointment = (data: Partial<Appointment>) =>
  apiFetch<Appointment>('/appointments', { method: 'POST', body: JSON.stringify(data) });
export const updateAppointment = (id: string, data: Partial<Appointment>) =>
  apiFetch<Appointment>(`/appointments/${id}`, { method: 'PATCH', body: JSON.stringify(data) });

// ── MEDICATION REQUESTS (PRESCRIPTIONS) ──────────────────────────────────
export const fetchPrescriptions = (patientId?: string) =>
  apiFetch<MedicationRequest[]>(`/medication-requests${patientId ? `?patient_id=${patientId}` : ''}`);
export const createPrescription = (data: Partial<MedicationRequest>) =>
  apiFetch<MedicationRequest>('/medication-requests', { method: 'POST', body: JSON.stringify(data) });
export const updatePrescription = (id: string, status: string) =>
  apiFetch(`/medication-requests/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });

// ── DIAGNOSTIC REPORTS (LAB) ──────────────────────────────────────────────
export const fetchLabReports = (status?: string) =>
  apiFetch<DiagnosticReport[]>(`/diagnostic-reports${status ? `?status=${status}` : ''}`);
export const createLabReport = (data: Partial<DiagnosticReport>) =>
  apiFetch<DiagnosticReport>('/diagnostic-reports', { method: 'POST', body: JSON.stringify(data) });
export const updateLabReport = (id: string, data: Partial<DiagnosticReport>) =>
  apiFetch<DiagnosticReport>(`/diagnostic-reports/${id}`, { method: 'PATCH', body: JSON.stringify(data) });

// ── NURSE ASSESSMENTS ─────────────────────────────────────────────────────
export const fetchNurseAssessments = (approved?: boolean) =>
  apiFetch<NurseAssessment[]>(`/nurse-assessments${approved !== undefined ? `?approved=${approved}` : ''}`);
export const createNurseAssessment = (data: Partial<NurseAssessment>) =>
  apiFetch<NurseAssessment>('/nurse-assessments', { method: 'POST', body: JSON.stringify(data) });
export const approveNurseAssessment = (id: string, approverId: string, approverDisplay: string) =>
  apiFetch<NurseAssessment>(`/nurse-assessments/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ approved: true, status: 'approved', approver: { reference: `Practitioner/${approverId}`, display: approverDisplay } }),
  });

// ── INVOICES ──────────────────────────────────────────────────────────────
export const fetchInvoices = (status?: string) =>
  apiFetch<Invoice[]>(`/invoices${status ? `?status=${status}` : ''}`);
export const createInvoice = (data: Partial<Invoice>) =>
  apiFetch<Invoice>('/invoices', { method: 'POST', body: JSON.stringify(data) });
export const updateInvoiceStatus = (id: string, status: string) =>
  apiFetch<Invoice>(`/invoices/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });

// ── MANAGER REPORT ────────────────────────────────────────────────────────
export const fetchReportSummary = () => apiFetch<ReportSummary>('/reports/summary');
