"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import type { Match, Source } from "@/lib/api";

function isCubs(m: Match) {
  const s = [m.title, m.teams?.home?.name, m.teams?.away?.name].join(" ").toLowerCase();
  return s.includes("cubs");
}
function isSox(m: Match) {
  const s = [m.title, m.teams?.home?.name, m.teams?.away?.name].join(" ").toLowerCase();
  return s.includes("white sox") && !s.includes("red sox");
}

export default function Home() {
  const [splashFading, setSplashFading] = useState(false);
  const [splashGone,   setSplashGone]   = useState(false);
  const [matches,      setMatches]      = useState<Match[]>([]);
  const [fetching,     setFetching]     = useState(false);

  // Splash: reveal at 2.2s, remove DOM at 3s
  useEffect(() => {
    const t1 = setTimeout(() => setSplashFading(true), 2200);
    const t2 = setTimeout(() => { setSplashGone(true); setFetching(true); }, 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    if (!fetching) return;
    fetch("/api/matches")
      .then(r => r.json())
      .then((d: Match[]) => Array.isArray(d) && setMatches(d))
      .catch(() => {})
      .finally(() => setFetching(false));
  }, [fetching]);

  const { cubsGame, soxGame } = useMemo(() => {
    const now = Date.now();
    const live = matches.filter(m => m.date <= now);
    return {
      cubsGame: live.find(isCubs) ?? null,
      soxGame:  live.find(isSox)  ?? null,
    };
  }, [matches]);

  return (
    <>
      {/* ── Splash ── */}
      {!splashGone && (
        <div className={`splash${splashFading ? " fading" : ""}`}>
          <div className="splash-logo">
            <div className="splash-top">CC<em>'S</em></div>
            <div className="splash-sub">Base</div>
            <div className="splash-bar" />
          </div>
        </div>
      )}

      {/* ── Main ── */}
      <div className={`main${splashGone ? " visible" : ""}`}>
        <header className="header">
          <div className="logo">CC<span>'S</span> BASE</div>
          <div className="header-sub">Chicago Baseball</div>
        </header>

        <section className="hero">
          <div className="section-label">
            {fetching ? "Loading games…" : "Live now"}
          </div>
          <div className="games">
            <GameCard team="cubs" match={cubsGame} loading={fetching} />
            <GameCard team="sox"  match={soxGame}  loading={fetching} />
          </div>
        </section>

        <footer className="footer">
          <span>CC&apos;s Base</span>
          <span>Data via streamed.pk</span>
        </footer>
      </div>
    </>
  );
}

function GameCard({
  team, match, loading,
}: {
  team: "cubs" | "sox";
  match: Match | null;
  loading: boolean;
}) {
  const teamName = team === "cubs" ? "Chicago Cubs" : "Chicago White Sox";
  const first: Source | undefined = match?.sources?.[0];
  const watchHref = first
    ? `/watch/${first.source}/${encodeURIComponent(first.id)}?title=${encodeURIComponent(match!.title)}`
    : null;

  if (loading) return <div className="card card--skeleton" />;

  if (!match) {
    return (
      <div className="card card--empty">
        <div className="no-game-text">
          <div className="no-game-team">{teamName}</div>
          <div className="no-game-sub">No game on TV today</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`card card--${team}`}>
      <div className="card-content">
        <div className="card-top-row">
          <span className="team-label">{teamName}</span>
          <span className="live-badge">
            <span className="live-dot" />Live
          </span>
        </div>

        <div className="card-matchup">
          <div className="matchup-title">{match.title}</div>
        </div>

        <div className="card-bottom-row">
          {watchHref ? (
            <Link href={watchHref} className="watch-btn">▶ Watch Now</Link>
          ) : (
            <span />
          )}
          <span className="stream-count">
            {match.sources.length} stream{match.sources.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}
