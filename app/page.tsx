"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import CcLogo from "@/components/CcLogo";
import { teamLogo } from "@/lib/mlb";
import type { Match, Source } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────
type MlbGame = {
  gamePk: number;
  status: string;
  statusCode: string;
  inning: string | null;
  inningHalf: string | null;
  home: { id: number; name: string; abbrev: string; score: number | null };
  away: { id: number; name: string; abbrev: string; score: number | null };
  nextOpponent: { id: number; name: string; abbrev: string } | null;
};

// ─── Helpers ───────────────────────────────────────────────────────
function matchTeam(title: string, keyword: string) {
  return title.toLowerCase().includes(keyword.toLowerCase());
}
function isCubs(m: Match) {
  return matchTeam([m.title, m.teams?.home?.name ?? "", m.teams?.away?.name ?? ""].join(" "), "cubs");
}
function isSox(m: Match) {
  const s = [m.title, m.teams?.home?.name ?? "", m.teams?.away?.name ?? ""].join(" ").toLowerCase();
  return s.includes("white sox") && !s.includes("red sox");
}
function findScore(mlbGames: MlbGame[], matchTitle: string): MlbGame | null {
  const t = matchTitle.toLowerCase();
  return mlbGames.find(g =>
    t.includes(g.home.name.toLowerCase().split(" ").pop()!) ||
    t.includes(g.away.name.toLowerCase().split(" ").pop()!)
  ) ?? null;
}
function scoreLabel(g: MlbGame): string {
  if (g.statusCode === "F" || g.status.toLowerCase().includes("final")) {
    return `Final: ${g.away.score ?? 0}–${g.home.score ?? 0}`;
  }
  if (g.inning) {
    const half = g.inningHalf === "Bottom" ? "▼" : "▲";
    return `${g.away.score ?? 0}–${g.home.score ?? 0} ${half}${g.inning}`;
  }
  return g.status;
}

// ─── Main page ─────────────────────────────────────────────────────
export default function Home() {
  const [splashFading, setSplashFading] = useState(false);
  const [splashGone,   setSplashGone]   = useState(false);
  const [matches,      setMatches]      = useState<Match[]>([]);
  const [mlbGames,     setMlbGames]     = useState<MlbGame[]>([]);
  const [sidebarGames, setSidebarGames] = useState<MlbGame[]>([]);
  const [fetching,     setFetching]     = useState(false);

  // Splash timing
  useEffect(() => {
    const t1 = setTimeout(() => setSplashFading(true), 2400);
    const t2 = setTimeout(() => { setSplashGone(true); setFetching(true); }, 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // Fetch streams
  useEffect(() => {
    if (!fetching) return;
    fetch("/api/matches")
      .then(r => r.json())
      .then((d: Match[]) => Array.isArray(d) && setMatches(d))
      .catch(() => {})
      .finally(() => setFetching(false));
  }, [fetching]);

  // Fetch MLB scores + sidebar, refresh every 30s
  const fetchMlb = useCallback(() => {
    fetch("/api/mlb/today").then(r => r.json()).then(d => Array.isArray(d) && setMlbGames(d)).catch(() => {});
    fetch("/api/mlb/sidebar").then(r => r.json()).then(d => Array.isArray(d) && setSidebarGames(d)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!splashGone) return;
    fetchMlb();
    const iv = setInterval(fetchMlb, 30_000);
    return () => clearInterval(iv);
  }, [splashGone, fetchMlb]);

  // Classify streams
  const { cubsMatch, soxMatch, otherMatches } = useMemo(() => {
    const live = matches.filter(m => m.date <= Date.now());
    return {
      cubsMatch:    live.find(isCubs)  ?? null,
      soxMatch:     live.find(isSox)   ?? null,
      otherMatches: live.filter(m => !isCubs(m) && !isSox(m)),
    };
  }, [matches]);

  return (
    <>
      {/* ── Splash ── */}
      {!splashGone && (
        <div className={`splash${splashFading ? " fading" : ""}`}>
          <div className="splash-logo">
            <CcLogo size={140} />
            <div className="splash-name">SWINGIN&apos; WITH CC</div>
            <div className="splash-bar" />
          </div>
        </div>
      )}

      {/* ── App shell ── */}
      <div className={`app${splashGone ? " visible" : ""}`}>
        {/* Nav */}
        <nav className="topnav">
          <Link href="/" className="nav-logo">
            <CcLogo size={36} />
            <span>SWINGIN&apos; WITH <em>CC</em></span>
          </Link>
          <div className="nav-links">
            <Link href="/" className="nav-link active">Streams</Link>
            <Link href="/standings" className="nav-link">Standings</Link>
            <Link href="/schedule" className="nav-link">Schedules</Link>
          </div>
        </nav>

        {/* Body: content + sidebar */}
        <div className="body-grid">
          <main className="content">
            {/* Cubs + Sox big cards */}
            <div className="section-label">
              {fetching ? "Loading streams…" : "Live now · Chicago"}
            </div>
            <div className="hero-cards">
              <BigCard team="cubs" match={cubsMatch} loading={fetching} mlbGames={mlbGames} />
              <BigCard team="sox"  match={soxMatch}  loading={fetching} mlbGames={mlbGames} />
            </div>

            {/* Other games */}
            {(otherMatches.length > 0 || fetching) && (
              <>
                <div className="section-label" style={{ marginTop: 28 }}>
                  Other games streaming today
                </div>
                <div className="small-cards">
                  {fetching
                    ? [0,1,2].map(i => <div key={i} className="small-card small-card--skeleton" />)
                    : otherMatches.map(m => (
                        <SmallCard key={m.id} match={m} mlbGames={mlbGames} />
                      ))
                  }
                </div>
              </>
            )}

            {!fetching && !cubsMatch && !soxMatch && otherMatches.length === 0 && (
              <div className="no-streams">No games streaming today</div>
            )}
          </main>

          {/* Sidebar */}
          <aside className="sidebar">
            <div className="sidebar-head">TODAY&apos;S MLB</div>
            {sidebarGames.length === 0
              ? <div className="sidebar-empty">No games scheduled</div>
              : sidebarGames.map(g => <SidebarRow key={g.gamePk} game={g} />)
            }
          </aside>
        </div>
      </div>
    </>
  );
}

// ─── Big streaming card ────────────────────────────────────────────
function BigCard({ team, match, loading, mlbGames }: {
  team: "cubs" | "sox";
  match: Match | null;
  loading: boolean;
  mlbGames: MlbGame[];
}) {
  const label = team === "cubs" ? "Chicago Cubs" : "Chicago White Sox";
  const score = match ? findScore(mlbGames, match.title) : null;
  const first: Source | undefined = match?.sources?.[0];
  const href = first
    ? `/watch/${first.source}/${encodeURIComponent(first.id)}?title=${encodeURIComponent(match!.title)}`
    : null;

  if (loading) return <div className={`big-card big-card--${team} big-card--skeleton`} />;

  if (!match) {
    return (
      <div className={`big-card big-card--${team} big-card--empty`}>
        <div className="card-empty-text">
          <div className="card-team-label">{label}</div>
          <div className="card-no-game">No game on TV today</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`big-card big-card--${team}`}>
      {score && (
        <div className="score-badge">{scoreLabel(score)}</div>
      )}
      <div className="card-inner">
        <div className="card-top-row">
          <span className="card-team-label">{label}</span>
          <span className="live-badge"><span className="live-dot" />LIVE</span>
        </div>
        <div className="card-title-text">{match.title}</div>
        <div className="card-bottom-row">
          {href && <Link href={href} className="watch-btn">▶ Watch Now</Link>}
          <span className="stream-count">{match.sources.length} stream{match.sources.length !== 1 ? "s" : ""}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Small streaming card ──────────────────────────────────────────
function SmallCard({ match, mlbGames }: { match: Match; mlbGames: MlbGame[] }) {
  const score = findScore(mlbGames, match.title);
  const first: Source | undefined = match.sources?.[0];
  const href = first
    ? `/watch/${first.source}/${encodeURIComponent(first.id)}?title=${encodeURIComponent(match.title)}`
    : null;

  return (
    <div className="small-card">
      {score && <div className="score-badge-sm">{scoreLabel(score)}</div>}
      <div className="small-card-title">{match.title}</div>
      <div className="small-card-bottom">
        {href && <Link href={href} className="small-watch-btn">▶ Watch</Link>}
        <span className="small-src-count">{match.sources.length} src</span>
      </div>
    </div>
  );
}

// ─── Sidebar row ───────────────────────────────────────────────────
function SidebarRow({ game }: { game: MlbGame }) {
  const isLive  = ["I","IR","MA","MC","MF","NA"].includes(game.statusCode);
  const isFinal = game.statusCode === "F" || game.status.toLowerCase().includes("final");

  return (
    <div className="sb-row">
      <div className="sb-matchup">
        {game.home.abbrev && (
          <img className="sb-logo" src={teamLogo(game.home.abbrev, 100)} alt={game.home.name} onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
        )}
        <div className="sb-score-col">
          {isLive || isFinal ? (
            <>
              <span className="sb-score">{game.home.score ?? 0}</span>
              <span className="sb-dash">–</span>
              <span className="sb-score">{game.away.score ?? 0}</span>
            </>
          ) : (
            <span className="sb-vs">VS</span>
          )}
          <span className={`sb-status${isLive ? " sb-status--live" : ""}`}>
            {isLive && game.inning
              ? `${game.inningHalf === "Bottom" ? "▼" : "▲"}${game.inning}`
              : isFinal ? "Final" : game.status.replace("Scheduled", "PPD").slice(0, 8)}
          </span>
        </div>
        {game.away.abbrev && (
          <img className="sb-logo" src={teamLogo(game.away.abbrev, 100)} alt={game.away.name} onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
        )}
      </div>
      {game.nextOpponent && (
        <div className="sb-next">
          <span className="sb-next-label">Next:</span>
          {game.nextOpponent.abbrev && (
            <img className="sb-next-logo" src={teamLogo(game.nextOpponent.abbrev, 100)} alt={game.nextOpponent.name} onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
          )}
          <span className="sb-next-name">{game.nextOpponent.name.split(" ").pop()}</span>
        </div>
      )}
    </div>
  );
}
