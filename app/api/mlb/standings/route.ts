import { NextResponse } from "next/server";
import { teamById } from "@/lib/mlb";

export const revalidate = 300; // 5 min

export async function GET() {
  const year = new Date().getFullYear();
  try {
    const res = await fetch(
      `https://statsapi.mlb.com/api/v1/standings?leagueId=103,104&season=${year}&standingsTypes=regularSeason&hydrate=team,division`,
      { next: { revalidate: 300 }, headers: { "User-Agent": "Mozilla/5.0" } }
    );
    if (!res.ok) return NextResponse.json([]);
    const data = await res.json();
    const records = (data?.records ?? []).map((rec: any) => ({
      division: rec.division?.name ?? "",
      teams: (rec.teamRecords ?? []).map((tr: any) => {
        const meta = teamById(tr.team?.id);
        return {
          id:     tr.team?.id,
          name:   tr.team?.name ?? "",
          abbrev: meta?.abbrev ?? "",
          wins:   tr.wins,
          losses: tr.losses,
          pct:    tr.winningPercentage,
          gb:     tr.gamesBack,
          wcgb:   tr.wildCardGamesBack ?? "-",
          streak: tr.streak?.streakCode ?? "-",
          last10: tr.records?.splitRecords?.find((s: any) => s.type === "lastTen")?.wins != null
            ? `${tr.records.splitRecords.find((s: any) => s.type === "lastTen").wins}-${tr.records.splitRecords.find((s: any) => s.type === "lastTen").losses}`
            : "-",
          home:   tr.records?.overallRecords?.find((s: any) => s.type === "home") != null
            ? `${tr.records.overallRecords.find((s: any) => s.type === "home").wins}-${tr.records.overallRecords.find((s: any) => s.type === "home").losses}`
            : "-",
          away:   tr.records?.overallRecords?.find((s: any) => s.type === "away") != null
            ? `${tr.records.overallRecords.find((s: any) => s.type === "away").wins}-${tr.records.overallRecords.find((s: any) => s.type === "away").losses}`
            : "-",
          divisionRank: Number(tr.divisionRank ?? 99),
        };
      }),
    }));
    return NextResponse.json(records);
  } catch {
    return NextResponse.json([]);
  }
}
