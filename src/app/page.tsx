"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    if (token) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [router]);

  return (
    <main style={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
      <p>Yönlendiriliyor...</p>
    </main>
  );
}
