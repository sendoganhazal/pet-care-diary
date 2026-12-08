import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pet Bakım Günlüğü",
  description: "Aşı, veteriner ve mama takibi için kişisel evcil hayvan bakım günlüğü",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
