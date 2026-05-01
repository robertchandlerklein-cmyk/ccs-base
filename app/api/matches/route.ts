import { NextResponse } from "next/server";
import { API_BASE, type Match } from "@/lib/api";

function isCubs(m: Match) {
  const s = [m.title, m.teams?.home?.name, m.teams?.away?.name].join(" ").toLowerCase();
  return s.includes("cubs");
}

function isSox(m: Match) {
  const s = [m.title, m.teams?.home?.name, m.teams?.away?.name].join(" ").toLowerCase();
  return s.includes("white sox") && !s.includes("red sox");
}

export const revalidate = 60;

export async function GET() {
  try {
    const res = await fetch(`${API_BASE}/api/matches/baseball`, {
      next: { revalidate: 60 },
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) return NextResponse.json([], { status: 200 });
    const data: Match[] = await res.json();
    if (!Array.isArray(data)) return NextResponse.json([]);

    const filtered = data.filter(m => m.sources?.length > 0 && (isCubs(m) || isSox(m)));
    return NextResponse.json(filtered);
  } catch {
    return NextResponse.json([]);
  }
}
