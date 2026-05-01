import { NextRequest, NextResponse } from "next/server";
import { teamById } from "@/lib/mlb";

export const revalidate = 3600; // 1 hr

export async function GET(
  _req: NextRequest,
  { params }: { params: { teamId: string } }
) {
  const today = new Date().toISOString().split("T")[0];
  const end   = `${new Date().getFullYear()}-10-05`;
  try {
    const res = await fetch(
      `https://statsapi.mlb.com/api/v1/schedule?sportId=1&teamId=${params.teamId}&startDate=${today}&endDate=${end}&hydrate=team`,
      { next: { revalidate: 3600 }, headers: { "User-Agent": "Mozilla/5.0" } }
    );
    if (!res.ok) return NextResponse.json([]);
    const data = await res.json();
    const games: any[] = [];
    for (const date of (data?.dates ?? [])) {
      for (const g of (date?.games ?? [])) {
        const homeId  = g.teams?.home?.team?.id;
        const awayId  = g.teams?.away?.team?.id;
        const homeMeta = teamById(homeId);
        const awayMeta = teamById(awayId);
        games.push({
          gamePk:   g.gamePk,
          date:     date.date,
          gameDate: g.gameDate,
          status:   g.status?.detailedState ?? "",
          isHome:   homeId === Number(params.teamId),
          home: { id: homeId, name: g.teams?.home?.team?.name ?? "", abbrev: homeMeta?.abbrev ?? "", score: g.teams?.home?.score ?? null },
          away: { id: awayId, name: g.teams?.away?.team?.name ?? "", abbrev: awayMeta?.abbrev ?? "", score: g.teams?.away?.score ?? null },
          venue: g.venue?.name ?? "",
        });
      }
    }
    return NextResponse.json(games);
  } catch {
    return NextResponse.json([]);
  }
}
