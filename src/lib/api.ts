import { AuthResponse, Feeding, PetDetail, PetSummary, Vaccination, VetVisit } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("pet_diary_token");
}

export function saveAuth(data: AuthResponse): void {
  localStorage.setItem("pet_diary_token", data.token);
  localStorage.setItem("pet_diary_user", JSON.stringify(data.user));
}

export function clearAuth(): void {
  localStorage.removeItem("pet_diary_token");
  localStorage.removeItem("pet_diary_user");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    let errMsg = "İşlem sırasında bir hata oluştu.";
    try {
      const errData = await res.json();
      if (errData?.message) errMsg = errData.message;
    } catch {
      // ignore json parse error
    }
    throw new Error(errMsg);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
}

export const api = {
  register: (payload: { fullName: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getPets: () => request<PetSummary[]>("/pets"),

  getPetDetail: (petId: number) => request<PetDetail>(`/pets/${petId}`),

  createPet: (payload: {
    name: string;
    species: string;
    breed: string;
    birthDate?: string | null;
    weightKg?: number | null;
    notes?: string | null;
  }) =>
    request<PetSummary>("/pets", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deletePet: (petId: number) =>
    request<void>(`/pets/${petId}`, { method: "DELETE" }),

  addVaccination: (
    petId: number,
    payload: {
      vaccineName: string;
      administeredDate: string;
      nextDueDate?: string | null;
      vetClinic?: string | null;
      notes?: string | null;
      isCompleted: boolean;
    }
  ) =>
    request<Vaccination>(`/pets/${petId}/vaccinations`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  toggleVaccination: (petId: number, recordId: number) =>
    request<void>(`/pets/${petId}/vaccinations/${recordId}/toggle`, {
      method: "PATCH",
    }),

  deleteVaccination: (petId: number, recordId: number) =>
    request<void>(`/pets/${petId}/vaccinations/${recordId}`, {
      method: "DELETE",
    }),

  addVetVisit: (
    petId: number,
    payload: {
      visitDate: string;
      clinicName: string;
      vetName?: string | null;
      reason: string;
      diagnosisOrNotes?: string | null;
      nextAppointmentDate?: string | null;
    }
  ) =>
    request<VetVisit>(`/pets/${petId}/vet-visits`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteVetVisit: (petId: number, visitId: number) =>
    request<void>(`/pets/${petId}/vet-visits/${visitId}`, {
      method: "DELETE",
    }),

  addFeeding: (
    petId: number,
    payload: {
      foodBrand: string;
      foodType: string;
      portionGrams: number;
      feedingTimesPerDay: number;
      notes?: string | null;
    }
  ) =>
    request<Feeding>(`/pets/${petId}/feedings`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  markFedNow: (petId: number, feedingId: number) =>
    request<void>(`/pets/${petId}/feedings/${feedingId}/feed-now`, {
      method: "PATCH",
    }),

  deleteFeeding: (petId: number, feedingId: number) =>
    request<void>(`/pets/${petId}/feedings/${feedingId}`, {
      method: "DELETE",
    }),
};
