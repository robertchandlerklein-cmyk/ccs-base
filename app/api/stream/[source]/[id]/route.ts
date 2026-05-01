import { NextResponse } from "next/server";
import { API_BASE } from "@/lib/api";

export const revalidate = 60;

export async function GET(
  _req: Request,
  { params }: { params: { source: string; id: string } }
) {
  try {
    const res = await fetch(
      `${API_BASE}/api/stream/${params.source}/${params.id}`,
      { next: { revalidate: 60 }, headers: { "User-Agent": "Mozilla/5.0" } }
    );
    if (!res.ok) return NextResponse.json({ error: `Upstream ${res.status}` }, { status: res.status });
    return NextResponse.json(await res.json());
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "fetch failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
