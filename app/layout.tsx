import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Viremont",
  description: "Premium personal finance and investment intelligence platform."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
