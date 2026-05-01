import { NextResponse } from "next/server";
import { teamById } from "@/lib/mlb";

export const revalidate = 0;

export async function GET() {
  const today    = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const nextWeek = new Date(Date.now() + 8 * 86400000).toISOString().split("T")[0];

  try {
    const [todayRes, upcomingRes] = await Promise.all([
      fetch(`https://statsapi.mlb.com/api/v1/schedule?sportId=1&date=${today}&hydrate=linescore,team`, { next: { revalidate: 0 } }),
      fetch(`https://statsapi.mlb.com/api/v1/schedule?sportId=1&startDate=${tomorrow}&endDate=${nextWeek}&hydrate=team`, { next: { revalidate: 0 } }),
    ]);

    const todayData    = todayRes.ok    ? await todayRes.json()    : {};
    const upcomingData = upcomingRes.ok ? await upcomingRes.json() : {};

    // Build next-opponent map by team id
    const nextMap: Record<number, { id: number; name: string; abbrev: string }> = {};
    for (const date of (upcomingData?.dates ?? [])) {
      for (const g of (date?.games ?? [])) {
        const homeId = g.teams?.home?.team?.id;
        const awayId = g.teams?.away?.team?.id;
        if (homeId && !nextMap[homeId]) {
          const opp = teamById(awayId);
          nextMap[homeId] = { id: awayId, name: g.teams?.away?.team?.name ?? "", abbrev: opp?.abbrev ?? "" };
        }
        if (awayId && !nextMap[awayId]) {
          const opp = teamById(homeId);
          nextMap[awayId] = { id: homeId, name: g.teams?.home?.team?.name ?? "", abbrev: opp?.abbrev ?? "" };
        }
      }
    }

    const games = (todayData?.dates?.[0]?.games ?? []).map((g: any) => {
      const homeId = g.teams?.home?.team?.id;
      const awayId = g.teams?.away?.team?.id;
      const homeMeta = teamById(homeId);
      const awayMeta = teamById(awayId);
      return {
        gamePk:     g.gamePk,
        status:     g.status?.detailedState ?? "",
        statusCode: g.status?.statusCode ?? "",
        inning:     g.linescore?.currentInningOrdinal ?? null,
        inningHalf: g.linescore?.inningHalf ?? null,
        home: { id: homeId, name: g.teams?.home?.team?.name ?? "", abbrev: homeMeta?.abbrev ?? "", score: g.teams?.home?.score ?? null },
        away: { id: awayId, name: g.teams?.away?.team?.name ?? "", abbrev: awayMeta?.abbrev ?? "", score: g.teams?.away?.score ?? null },
        nextOpponent: nextMap[homeId] ?? null,
      };
    });

    return NextResponse.json(games);
  } catch {
    return NextResponse.json([]);
  }
}
