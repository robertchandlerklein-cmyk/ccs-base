import { NextResponse } from "next/server";

export const revalidate = 0; // always fresh

export async function GET() {
  const date = new Date().toISOString().split("T")[0];
  try {
    const res = await fetch(
      `https://statsapi.mlb.com/api/v1/schedule?sportId=1&date=${date}&hydrate=linescore,team`,
      { next: { revalidate: 0 }, headers: { "User-Agent": "Mozilla/5.0" } }
    );
    if (!res.ok) return NextResponse.json([]);
    const data = await res.json();
    const games = (data?.dates?.[0]?.games ?? []).map((g: any) => ({
      gamePk:     g.gamePk,
      gameDate:   g.gameDate,
      status:     g.status?.detailedState ?? "",
      statusCode: g.status?.statusCode ?? "",
      inning:     g.linescore?.currentInningOrdinal ?? null,
      inningHalf: g.linescore?.inningHalf ?? null,
      home: {
        id:    g.teams?.home?.team?.id,
        name:  g.teams?.home?.team?.name ?? "",
        score: g.teams?.home?.score ?? null,
      },
      away: {
        id:    g.teams?.away?.team?.id,
        name:  g.teams?.away?.team?.name ?? "",
        score: g.teams?.away?.score ?? null,
      },
    }));
    return NextResponse.json(games);
  } catch {
    return NextResponse.json([]);
  }
}
