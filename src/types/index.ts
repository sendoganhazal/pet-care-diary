export interface User {
  id: number;
  fullName: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PetSummary {
  id: number;
  name: string;
  species: string;
  breed: string;
  birthDate?: string | null;
  weightKg?: number | null;
  notes?: string | null;
  vaccinationCount: number;
  vetVisitCount: number;
  feedingCount: number;
}

export interface Vaccination {
  id: number;
  petId: number;
  vaccineName: string;
  administeredDate: string;
  nextDueDate?: string | null;
  vetClinic?: string | null;
  notes?: string | null;
  isCompleted: boolean;
}

export interface VetVisit {
  id: number;
  petId: number;
  visitDate: string;
  clinicName: string;
  vetName?: string | null;
  reason: string;
  diagnosisOrNotes?: string | null;
  nextAppointmentDate?: string | null;
}

export interface Feeding {
  id: number;
  petId: number;
  foodBrand: string;
  foodType: string;
  portionGrams: number;
  feedingTimesPerDay: number;
  lastFedAt: string;
  notes?: string | null;
}

export interface PetDetail {
  id: number;
  name: string;
  species: string;
  breed: string;
  birthDate?: string | null;
  weightKg?: number | null;
  notes?: string | null;
  vaccinations: Vaccination[];
  vetVisits: VetVisit[];
  feedings: Feeding[];
}
