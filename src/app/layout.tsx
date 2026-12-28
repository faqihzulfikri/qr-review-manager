import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QR Review Manager",
  description: "Kelola QR review Google Maps untuk bisnis Anda."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}