"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import type { Stream } from "@/lib/api";

export default function WatchPage() {
  const params  = useParams<{ source: string; id: string }>();
  const search  = useSearchParams();
  const title   = search.get("title") || "Game";

  const [streams, setStreams] = useState<Stream[]>([]);
  const [active,  setActive]  = useState<Stream | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params.source || !params.id) return;
    fetch(`/api/stream/${params.source}/${encodeURIComponent(params.id)}`)
      .then(r => r.json())
      .then((data: Stream[]) => {
        if (!Array.isArray(data)) return;
        const sorted = [...data].sort((a, b) => {
          if (a.hd !== b.hd) return a.hd ? -1 : 1;
          return a.streamNo - b.streamNo;
        });
        setStreams(sorted);
        if (sorted.length) setActive(sorted[0]!);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.source, params.id]);

  const pick = useCallback((s: Stream) => setActive(s), []);

  return (
    <div className="watch-wrap">
      <div className="watch-bar">
        <Link href="/" className="watch-back">← CC&apos;s Base</Link>
        <div className="watch-title-text">{title}</div>
        {streams.length > 1 && (
          <div className="source-selector">
            {streams.map(s => (
              <button
                key={`${s.source}-${s.streamNo}`}
                className={`src-btn${active?.id === s.id && active?.streamNo === s.streamNo ? " active" : ""}`}
                onClick={() => pick(s)}
              >
                {s.hd ? "HD" : "SD"} {s.streamNo}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading && (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#555", fontSize: "0.75rem", letterSpacing: "0.15em", textTransform: "uppercase" }}>
          Loading stream…
        </div>
      )}

      {!loading && active && (
        <iframe
          key={active.embedUrl}
          src={active.embedUrl}
          className="watch-frame"
          allow="encrypted-media; fullscreen; picture-in-picture; autoplay"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads allow-pointer-lock allow-presentation"
          style={{ flex: 1, minHeight: "calc(100vh - 53px)" }}
        />
      )}

      {!loading && !active && (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#555", fontSize: "0.75rem", letterSpacing: "0.15em", textTransform: "uppercase" }}>
          No streams available
        </div>
      )}
    </div>
  );
}
