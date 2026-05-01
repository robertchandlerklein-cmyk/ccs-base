"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CcLogo from "@/components/CcLogo";

function LoginForm() {
  const err = useSearchParams().get("err");
  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a12",
      backgroundImage: "radial-gradient(ellipse at 50% 0%, rgba(14,51,134,0.35) 0%, transparent 70%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
      padding: "24px",
      gap: "32px",
    }}>
      <CcLogo size={130} />

      <div style={{ textAlign: "center" }}>
        <div style={{
          fontFamily: "'Oswald', 'Impact', sans-serif",
          fontSize: "1.6rem",
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: "#fff",
        }}>
          SWINGIN&apos; WITH CC
        </div>
        <div style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: "#555", marginTop: 4, textTransform: "uppercase" }}>
          Private access
        </div>
      </div>

      <form action="/api/auth" method="POST" style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: 280 }}>
        <input
          name="password"
          type="password"
          placeholder="Enter password"
          autoFocus
          autoComplete="current-password"
          style={{
            background: "#111",
            border: `1px solid ${err ? "#CC3433" : "#1e1e1e"}`,
            borderRadius: 4,
            color: "#fff",
            fontFamily: "inherit",
            fontSize: "0.95rem",
            padding: "11px 14px",
            outline: "none",
            width: "100%",
          }}
        />
        {err && (
          <div style={{ fontSize: "0.65rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#CC3433" }}>
            Wrong password — try again
          </div>
        )}
        <button type="submit" style={{
          background: "#0E3386",
          border: "none",
          borderRadius: 4,
          color: "#fff",
          fontFamily: "'Oswald', sans-serif",
          fontSize: "0.85rem",
          fontWeight: 500,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          padding: "11px",
          cursor: "pointer",
          width: "100%",
          transition: "background 0.15s",
        }}>
          Enter
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
