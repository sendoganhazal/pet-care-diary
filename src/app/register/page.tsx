"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, saveAuth } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.register({ fullName, email, password });
      saveAuth(res);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kayıt oluşturulamadı.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-grid">
      <section className="auth-hero">
        <span className="auth-hero-badge">Yeni Hesap</span>
        <h1>Evcil dostlarınız için düzenli bir bakım günlüğü başlatın.</h1>
        <p>
          Birden fazla evcil hayvan ekleyin, her biri için ayrı aşı, veteriner
          ve mama kaydı oluşturun.
        </p>
      </section>

      <section className="auth-form-wrapper">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div>
            <h2>Kayıt Ol</h2>
            <p className="record-meta">
              Ücretsiz hesabınızı oluşturup hemen başlayın.
            </p>
          </div>

          {error && <div className="alert-error">{error}</div>}

          <div className="form-grid">
            <div className="field">
              <label htmlFor="fullName">Ad Soyad</label>
              <input
                id="fullName"
                type="text"
                required
                minLength={2}
                placeholder="Ayşe Yılmaz"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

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
              <label htmlFor="password">Şifre (en az 6 karakter)</label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Kaydediliyor..." : "Kayıt Ol"}
            </button>
          </div>

          <p className="record-meta">
            Zaten hesabınız var mı? <Link href="/login">Giriş yapın</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
