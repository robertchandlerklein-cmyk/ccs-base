"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MLB_TEAMS, teamLogo } from "@/lib/mlb";

type Game = {
  gamePk: number; date: string; gameDate: string; status: string; isHome: boolean; venue: string;
  home: { id: number; name: string; abbrev: string; score: number | null };
  away: { id: number; name: string; abbrev: string; score: number | null };
};

const TEAMS_LIST = Object.values(MLB_TEAMS).sort((a, b) => a.name.localeCompare(b.name));

export default function SchedulePage() {
  const [teamId,   setTeamId]   = useState(112); // default: Cubs
  const [schedule, setSchedule] = useState<Game[]>([]);
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    setLoading(true);
    setSchedule([]);
    fetch(`/api/mlb/schedule/${teamId}`)
      .then(r => r.json())
      .then((d: Game[]) => Array.isArray(d) && setSchedule(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [teamId]);

  const today = new Date().toISOString().split("T")[0];
  const selectedTeam = MLB_TEAMS[teamId];

  return (
    <div className="page-shell">
      <nav className="topnav">
        <Link href="/" className="nav-logo-text">← SWINGIN&apos; WITH CC</Link>
        <div className="nav-links">
          <Link href="/"          className="nav-link">Streams</Link>
          <Link href="/standings" className="nav-link">Standings</Link>
          <Link href="/schedule"  className="nav-link active">Schedules</Link>
        </div>
      </nav>

      <div className="inner-page">
        <div className="page-header">
          <h1 className="page-title">Team Schedule</h1>
          <select
            className="team-select"
            value={teamId}
            onChange={e => setTeamId(Number(e.target.value))}
          >
            {TEAMS_LIST.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        {selectedTeam && (
          <div className="schedule-team-header">
            <img className="sched-team-logo" src={teamLogo(selectedTeam.abbrev, 100)} alt="" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
            <div>
              <div className="sched-team-name">{selectedTeam.name}</div>
              <div className="sched-team-div">{selectedTeam.division}</div>
            </div>
          </div>
        )}

        {loading && <div className="page-loading">Loading schedule…</div>}

        {!loading && schedule.length === 0 && (
          <div className="page-loading">No remaining games found.</div>
        )}

        {!loading && schedule.length > 0 && (
          <div className="schedule-list">
            {schedule.map(g => {
              const isToday  = g.date === today;
              const opponent = g.isHome ? g.away : g.home;
              const myScore  = g.isHome ? g.home.score : g.away.score;
              const oppScore = g.isHome ? g.away.score : g.home.score;
              const isDone   = g.status.toLowerCase().includes("final");
              const isLive   = g.status.toLowerCase().includes("progress");
              const gameTime = new Date(g.gameDate).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", timeZoneName: "short" });

              return (
                <div key={g.gamePk} className={`sched-row${isToday ? " sched-row--today" : ""}${isDone ? " sched-row--done" : ""}`}>
                  <div className="sched-date">
                    <div className="sched-day">{new Date(g.date + "T12:00:00").toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}</div>
                    {isToday && <span className="today-chip">TODAY</span>}
                  </div>
                  <div className="sched-ha">{g.isHome ? "HOME" : "AWAY"}</div>
                  <div className="sched-opp">
                    {opponent.abbrev && (
                      <img className="sched-opp-logo" src={teamLogo(opponent.abbrev, 100)} alt="" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
                    )}
                    <span className="sched-opp-name">{opponent.name}</span>
                  </div>
                  <div className="sched-result">
                    {isDone && myScore !== null && oppScore !== null ? (
                      <span className={myScore > oppScore ? "win" : myScore < oppScore ? "loss" : "tie"}>
                        {myScore > oppScore ? "W" : myScore < oppScore ? "L" : "T"} {myScore}–{oppScore}
                      </span>
                    ) : isLive ? (
                      <span className="live-score">{myScore ?? 0}–{oppScore ?? 0} <span className="live-dot-sm" /></span>
                    ) : (
                      <span className="sched-time">{gameTime}</span>
                    )}
                  </div>
                  <div className="sched-venue hide-sm">{g.venue}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
