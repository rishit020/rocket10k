import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rocket",
  description: "Social media content for small businesses.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
