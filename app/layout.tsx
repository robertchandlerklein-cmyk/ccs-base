import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Swingin' with CC",
  description: "Chicago baseball streams — Cubs & White Sox",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
