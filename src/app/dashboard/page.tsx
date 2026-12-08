"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, clearAuth, getToken } from "@/lib/api";
import { PetDetail, PetSummary, User } from "@/types";

function formatDate(iso?: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("tr-TR");
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("tr-TR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [pets, setPets] = useState<PetSummary[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<number | null>(null);
  const [petDetail, setPetDetail] = useState<PetDetail | null>(null);
  const [error, setError] = useState("");
  const [showAddPet, setShowAddPet] = useState(false);

  const [petName, setPetName] = useState("");
  const [petSpecies, setPetSpecies] = useState("Kedi");
  const [petBreed, setPetBreed] = useState("");
  const [petWeight, setPetWeight] = useState("");
  const [petBirthDate, setPetBirthDate] = useState("");

  const [vaccineName, setVaccineName] = useState("");
  const [vaccineDate, setVaccineDate] = useState("");
  const [nextVaccineDate, setNextVaccineDate] = useState("");
  const [vaccineClinic, setVaccineClinic] = useState("");

  const [visitDate, setVisitDate] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [vetName, setVetName] = useState("");
  const [visitReason, setVisitReason] = useState("");

  const [foodBrand, setFoodBrand] = useState("");
  const [foodType, setFoodType] = useState("Kuru Mama");
  const [portionGrams, setPortionGrams] = useState("80");
  const [timesPerDay, setTimesPerDay] = useState("2");

  const loadPets = useCallback(async (preferredId?: number) => {
    try {
      const list = await api.getPets();
      setPets(list);
      if (list.length > 0) {
        const targetId = preferredId ?? list[0].id;
        setSelectedPetId(targetId);
      } else {
        setSelectedPetId(null);
        setPetDetail(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Petler yüklenemedi.");
    }
  }, []);

  const loadPetDetail = useCallback(async (petId: number) => {
    try {
      const detail = await api.getPetDetail(petId);
      setPetDetail(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Detaylar yüklenemedi.");
    }
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    const storedUser = localStorage.getItem("pet_diary_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    loadPets();
  }, [router, loadPets]);

  useEffect(() => {
    if (selectedPetId !== null) {
      loadPetDetail(selectedPetId);
    }
  }, [selectedPetId, loadPetDetail]);

  function handleLogout() {
    clearAuth();
    router.push("/login");
  }

  async function handleCreatePet(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const created = await api.createPet({
        name: petName,
        species: petSpecies,
        breed: petBreed,
        weightKg: petWeight ? Number(petWeight) : null,
        birthDate: petBirthDate || null,
      });
      setPetName("");
      setPetBreed("");
      setPetWeight("");
      setPetBirthDate("");
      setShowAddPet(false);
      await loadPets(created.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pet eklenemedi.");
    }
  }

  async function handleDeletePet(petId: number) {
    try {
      await api.deletePet(petId);
      await loadPets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pet silinemedi.");
    }
  }

  async function handleAddVaccination(e: FormEvent) {
    e.preventDefault();
    if (!selectedPetId) return;
    try {
      await api.addVaccination(selectedPetId, {
        vaccineName,
        administeredDate: vaccineDate,
        nextDueDate: nextVaccineDate || null,
        vetClinic: vaccineClinic || null,
        isCompleted: true,
      });
      setVaccineName("");
      setVaccineDate("");
      setNextVaccineDate("");
      setVaccineClinic("");
      await loadPetDetail(selectedPetId);
      await loadPets(selectedPetId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Aşı eklenemedi.");
    }
  }

  async function handleAddVetVisit(e: FormEvent) {
    e.preventDefault();
    if (!selectedPetId) return;
    try {
      await api.addVetVisit(selectedPetId, {
        visitDate,
        clinicName,
        vetName: vetName || null,
        reason: visitReason,
      });
      setVisitDate("");
      setClinicName("");
      setVetName("");
      setVisitReason("");
      await loadPetDetail(selectedPetId);
      await loadPets(selectedPetId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Veteriner kaydı eklenemedi.");
    }
  }

  async function handleAddFeeding(e: FormEvent) {
    e.preventDefault();
    if (!selectedPetId) return;
    try {
      await api.addFeeding(selectedPetId, {
        foodBrand,
        foodType,
        portionGrams: Number(portionGrams),
        feedingTimesPerDay: Number(timesPerDay),
      });
      setFoodBrand("");
      setPortionGrams("80");
      setTimesPerDay("2");
      await loadPetDetail(selectedPetId);
      await loadPets(selectedPetId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Mama kaydı eklenemedi.");
    }
  }

  return (
    <div className="app-shell-grid">
      <header className="app-header">
        <div className="brand-title">
          <span>Pet Bakım Günlüğü</span>
          <span className="brand-pill">Takip Paneli</span>
        </div>
        <div className="header-actions">
          <span>Merhaba, {user?.fullName || "Kullanıcı"}</span>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Çıkış Yap
          </button>
        </div>
      </header>

      <aside className="app-sidebar">
        <div className="column-header">
          <h3>Kayıtlı Petlerim</h3>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowAddPet((prev) => !prev)}
          >
            {showAddPet ? "Kapat" : "+ Pet Ekle"}
          </button>
        </div>

        {showAddPet && (
          <form className="record-card form-grid" onSubmit={handleCreatePet}>
            <div className="field">
              <label>İsim</label>
              <input
                required
                placeholder="Pamuk"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
              />
            </div>
            <div className="form-grid-2col">
              <div className="field">
                <label>Tür</label>
                <select
                  value={petSpecies}
                  onChange={(e) => setPetSpecies(e.target.value)}
                >
                  <option value="Kedi">Kedi</option>
                  <option value="Köpek">Köpek</option>
                  <option value="Kuş">Kuş</option>
                  <option value="Diğer">Diğer</option>
                </select>
              </div>
              <div className="field">
                <label>Kilo (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="4.2"
                  value={petWeight}
                  onChange={(e) => setPetWeight(e.target.value)}
                />
              </div>
            </div>
            <div className="field">
              <label>Irk</label>
              <input
                placeholder="Tekir / Golden"
                value={petBreed}
                onChange={(e) => setPetBreed(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Doğum Tarihi</label>
              <input
                type="date"
                value={petBirthDate}
                onChange={(e) => setPetBirthDate(e.target.value)}
              />
            </div>
            <button className="btn btn-khaki" type="submit">
              Kaydet
            </button>
          </form>
        )}

        <div className="pet-list-grid">
          {pets.length === 0 ? (
            <p className="record-meta">Henüz kayıtlı petiniz yok.</p>
          ) : (
            pets.map((pet) => (
              <button
                key={pet.id}
                className={`pet-nav-card ${
                  selectedPetId === pet.id ? "active" : ""
                }`}
                onClick={() => setSelectedPetId(pet.id)}
              >
                <div className="pet-nav-title">
                  <span>{pet.name}</span>
                  <span className="pet-species-tag">{pet.species}</span>
                </div>
                <span className="record-meta">
                  {pet.breed || "Irk belirtilmedi"} •{" "}
                  {pet.weightKg ? `${pet.weightKg} kg` : "Kilo yok"}
                </span>
              </button>
            ))
          )}
        </div>
      </aside>

      <main className="app-main">
        {error && <div className="alert-error">{error}</div>}

        {!petDetail ? (
          <div className="empty-state">
            <h2>Hoş Geldiniz!</h2>
            <p>
              Sol menüden yeni bir evcil hayvan ekleyerek aşı, veteriner ve
              mama takibine başlayabilirsiniz.
            </p>
          </div>
        ) : (
          <>
            <section className="pet-banner-grid">
              <div>
                <h2>{petDetail.name}</h2>
                <div className="pet-meta-grid">
                  <span>Tür: {petDetail.species}</span>
                  <span>Irk: {petDetail.breed || "-"}</span>
                  <span>
                    Kilo: {petDetail.weightKg ? `${petDetail.weightKg} kg` : "-"}
                  </span>
                  <span>Doğum: {formatDate(petDetail.birthDate)}</span>
                </div>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => handleDeletePet(petDetail.id)}
              >
                Peti Sil
              </button>
            </section>

            <section className="kpi-grid">
              <div className="kpi-card">
                <span className="kpi-label">Kayıtlı Aşı</span>
                <span className="kpi-value">
                  {petDetail.vaccinations.length}
                </span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Veteriner Ziyareti</span>
                <span className="kpi-value">{petDetail.vetVisits.length}</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Mama Planı</span>
                <span className="kpi-value">{petDetail.feedings.length}</span>
              </div>
            </section>

            <section className="tracking-grid">
              <div className="tracking-column">
                <div className="column-header">
                  <h3>Aşı Takibi</h3>
                  <span className="status-badge status-done">
                    {petDetail.vaccinations.length} kayıt
                  </span>
                </div>

                <form className="form-grid" onSubmit={handleAddVaccination}>
                  <div className="field">
                    <label>Aşı Adı</label>
                    <input
                      required
                      placeholder="Kuduz / Karma Aşı"
                      value={vaccineName}
                      onChange={(e) => setVaccineName(e.target.value)}
                    />
                  </div>
                  <div className="form-grid-2col">
                    <div className="field">
                      <label>Yapılma Tarihi</label>
                      <input
                        type="date"
                        required
                        value={vaccineDate}
                        onChange={(e) => setVaccineDate(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Sonraki Tarih</label>
                      <input
                        type="date"
                        value={nextVaccineDate}
                        onChange={(e) => setNextVaccineDate(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label>Klinik (Opsiyonel)</label>
                    <input
                      placeholder="Pati Veteriner"
                      value={vaccineClinic}
                      onChange={(e) => setVaccineClinic(e.target.value)}
                    />
                  </div>
                  <button className="btn btn-khaki" type="submit">
                    Aşı Ekle
                  </button>
                </form>

                <div className="record-list-grid">
                  {petDetail.vaccinations.map((v) => (
                    <div key={v.id} className="record-card">
                      <div className="record-card-top">
                        <strong>{v.vaccineName}</strong>
                        <span
                          className={`status-badge ${
                            v.isCompleted ? "status-done" : "status-pending"
                          }`}
                        >
                          {v.isCompleted ? "Tamamlandı" : "Bekliyor"}
                        </span>
                      </div>
                      <span className="record-meta">
                        Tarih: {formatDate(v.administeredDate)} • Sonraki:{" "}
                        {formatDate(v.nextDueDate)}
                      </span>
                      {v.vetClinic && (
                        <span className="record-meta">Klinik: {v.vetClinic}</span>
                      )}
                      <div className="form-grid-2col">
                        <button
                          className="btn btn-khaki btn-sm"
                          onClick={async () => {
                            await api.toggleVaccination(petDetail.id, v.id);
                            loadPetDetail(petDetail.id);
                          }}
                        >
                          Durum Değiştir
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            await api.deleteVaccination(petDetail.id, v.id);
                            loadPetDetail(petDetail.id);
                          }}
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="tracking-column accent-orange">
                <div className="column-header">
                  <h3>Veteriner Ziyaretleri</h3>
                  <span className="status-badge status-pending">
                    {petDetail.vetVisits.length} kayıt
                  </span>
                </div>

                <form className="form-grid" onSubmit={handleAddVetVisit}>
                  <div className="form-grid-2col">
                    <div className="field">
                      <label>Ziyaret Tarihi</label>
                      <input
                        type="date"
                        required
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Klinik Adı</label>
                      <input
                        required
                        placeholder="Dost Klinik"
                        value={clinicName}
                        onChange={(e) => setClinicName(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label>Veteriner Hekim</label>
                    <input
                      placeholder="Dr. Mehmet Kaya"
                      value={vetName}
                      onChange={(e) => setVetName(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Ziyaret Nedeni / Not</label>
                    <input
                      required
                      placeholder="Genel kontrol"
                      value={visitReason}
                      onChange={(e) => setVisitReason(e.target.value)}
                    />
                  </div>
                  <button className="btn btn-primary" type="submit">
                    Ziyaret Ekle
                  </button>
                </form>

                <div className="record-list-grid">
                  {petDetail.vetVisits.map((visit) => (
                    <div key={visit.id} className="record-card">
                      <div className="record-card-top">
                        <strong>{visit.clinicName}</strong>
                        <span className="record-meta">
                          {formatDate(visit.visitDate)}
                        </span>
                      </div>
                      <span>{visit.reason}</span>
                      {visit.vetName && (
                        <span className="record-meta">Hekim: {visit.vetName}</span>
                      )}
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={async () => {
                          await api.deleteVetVisit(petDetail.id, visit.id);
                          loadPetDetail(petDetail.id);
                        }}
                      >
                        Sil
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="tracking-column">
                <div className="column-header">
                  <h3>Mama Takibi</h3>
                  <span className="status-badge status-done">
                    {petDetail.feedings.length} plan
                  </span>
                </div>

                <form className="form-grid" onSubmit={handleAddFeeding}>
                  <div className="field">
                    <label>Mama Markası</label>
                    <input
                      required
                      placeholder="ProPlan / Royal Canin"
                      value={foodBrand}
                      onChange={(e) => setFoodBrand(e.target.value)}
                    />
                  </div>
                  <div className="form-grid-2col">
                    <div className="field">
                      <label>Mama Türü</label>
                      <select
                        value={foodType}
                        onChange={(e) => setFoodType(e.target.value)}
                      >
                        <option value="Kuru Mama">Kuru Mama</option>
                        <option value="Yaş Mama">Yaş Mama</option>
                        <option value="Ödül">Ödül</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Porsiyon (g)</label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={portionGrams}
                        onChange={(e) => setPortionGrams(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label>Günlük Öğün Sayısı</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={10}
                      value={timesPerDay}
                      onChange={(e) => setTimesPerDay(e.target.value)}
                    />
                  </div>
                  <button className="btn btn-khaki" type="submit">
                    Mama Planı Ekle
                  </button>
                </form>

                <div className="record-list-grid">
                  {petDetail.feedings.map((f) => (
                    <div key={f.id} className="record-card">
                      <div className="record-card-top">
                        <strong>{f.foodBrand}</strong>
                        <span className="status-badge status-pending">
                          {f.foodType}
                        </span>
                      </div>
                      <span className="record-meta">
                        {f.portionGrams}g × günde {f.feedingTimesPerDay} öğün
                      </span>
                      <span className="record-meta">
                        Son beslenme: {formatDateTime(f.lastFedAt)}
                      </span>
                      <div className="form-grid-2col">
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={async () => {
                            await api.markFedNow(petDetail.id, f.id);
                            loadPetDetail(petDetail.id);
                          }}
                        >
                          Şimdi Beslendi
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            await api.deleteFeeding(petDetail.id, f.id);
                            loadPetDetail(petDetail.id);
                          }}
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
