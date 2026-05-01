"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { teamLogo, DIVISIONS } from "@/lib/mlb";

type TeamRecord = {
  id: number; name: string; abbrev: string;
  wins: number; losses: number; pct: string;
  gb: string; streak: string; last10: string; home: string; away: string;
  divisionRank: number;
};
type Division = { division: string; teams: TeamRecord[] };

const TABS = ["All", ...DIVISIONS] as const;

export default function StandingsPage() {
  const [standings,    setStandings]    = useState<Division[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [lastUpdated,  setLastUpdated]  = useState<Date | null>(null);
  const [activeTab,    setActiveTab]    = useState<string>("All");

  const load = () => {
    setLoading(true);
    fetch("/api/mlb/standings")
      .then(r => r.json())
      .then((d: Division[]) => { setStandings(d); setLastUpdated(new Date()); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const iv = setInterval(load, 5 * 60_000);
    return () => clearInterval(iv);
  }, []);

  const displayed = activeTab === "All" ? standings : standings.filter(d => d.division === activeTab);

  return (
    <div className="page-shell">
      <nav className="topnav">
        <Link href="/" className="nav-logo-text">← SWINGIN&apos; WITH CC</Link>
        <div className="nav-links">
          <Link href="/"          className="nav-link">Streams</Link>
          <Link href="/standings" className="nav-link active">Standings</Link>
          <Link href="/schedule"  className="nav-link">Schedules</Link>
        </div>
      </nav>

      <div className="inner-page">
        <div className="page-header">
          <h1 className="page-title">MLB Standings</h1>
          {lastUpdated && (
            <span className="updated-at">Updated {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          )}
          <button className="refresh-btn" onClick={load} disabled={loading}>↻ Refresh</button>
        </div>

        {/* Division tabs */}
        <div className="tab-bar">
          {TABS.map(t => (
            <button key={t} className={`tab-btn${activeTab === t ? " active" : ""}`} onClick={() => setActiveTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {loading && <div className="page-loading">Loading standings…</div>}

        {!loading && displayed.map(div => (
          <div key={div.division} className="division-block">
            <div className="division-name">{div.division}</div>
            <div className="standings-table-wrap">
              <table className="standings-table">
                <thead>
                  <tr>
                    <th className="col-rank">#</th>
                    <th className="col-team">Team</th>
                    <th>W</th><th>L</th><th>PCT</th><th>GB</th>
                    <th className="hide-sm">HOME</th>
                    <th className="hide-sm">AWAY</th>
                    <th className="hide-sm">L10</th>
                    <th>STK</th>
                  </tr>
                </thead>
                <tbody>
                  {div.teams.map((t, i) => (
                    <tr key={t.id} className={t.name.toLowerCase().includes("cubs") ? "row-highlight-cubs" : t.name.toLowerCase().includes("white sox") ? "row-highlight-sox" : ""}>
                      <td className="col-rank">{i + 1}</td>
                      <td className="col-team">
                        {t.abbrev && (
                          <img className="table-logo" src={teamLogo(t.abbrev, 100)} alt="" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
                        )}
                        <span className="team-name-cell">{t.name}</span>
                      </td>
                      <td><strong>{t.wins}</strong></td>
                      <td>{t.losses}</td>
                      <td>{t.pct}</td>
                      <td>{t.gb === "0.0" ? "—" : t.gb}</td>
                      <td className="hide-sm muted">{t.home}</td>
                      <td className="hide-sm muted">{t.away}</td>
                      <td className="hide-sm muted">{t.last10}</td>
                      <td className="muted">{t.streak}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
