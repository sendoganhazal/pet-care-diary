"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, saveAuth } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.login({ email, password });
      saveAuth(res);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Giriş yapılamadı.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-grid">
      <section className="auth-hero">
        <span className="auth-hero-badge">Pet Bakım Günlüğü</span>
        <h1>Dostunuzun tüm bakım rutini tek bir yerde.</h1>
        <p>
          Aşı takvimini, veteriner randevularını ve günlük mama düzenini
          zahmetsizce takip edin.
        </p>
        <div className="auth-hero-features">
          <div className="auth-hero-item">
            <span className="auth-hero-dot" />
            <span>Yaklaşan aşı tarihlerini ve tamamlanan dozları izleyin</span>
          </div>
          <div className="auth-hero-item">
            <span className="auth-hero-dot" />
            <span>Veteriner ziyaret geçmişini ve klinik notlarını saklayın</span>
          </div>
          <div className="auth-hero-item">
            <span className="auth-hero-dot" />
            <span>Mama markası, porsiyon ve öğün takibini güncel tutun</span>
          </div>
        </div>
      </section>

      <section className="auth-form-wrapper">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div>
            <h2>Giriş Yap</h2>
            <p className="record-meta">
              Kayıtlı petlerinize erişmek için hesabınıza giriş yapın.
            </p>
          </div>

          {error && <div className="alert-error">{error}</div>}

          <div className="form-grid">
            <div className="field">
              <label htmlFor="email">E-posta</label>
              <input
                id="email"
                type="email"
                required
                placeholder="ornek@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="password">Şifre</label>
              <input
                id="password"
                type="password"
                required
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>
          </div>

          <p className="record-meta">
            Hesabınız yok mu? <Link href="/register">Hemen kayıt olun</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
