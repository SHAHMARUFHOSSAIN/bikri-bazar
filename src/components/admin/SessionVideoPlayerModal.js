"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Monitor,
  Smartphone,
  MousePointer2,
  Video,
  Clock,
} from "lucide-react";

function formatClock(ms) {
  const totalSec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function SessionVideoPlayerModal({ session, onClose }) {
  const [loading, setLoading] = useState(true);
  const [frames, setFrames] = useState([]);
  const [vw, setVw] = useState(390);
  const [vh, setVh] = useState(844);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [iframePath, setIframePath] = useState(session?.landingPath || "/");
  const [cursor, setCursor] = useState({ x: 180, y: 240 });
  const [clickBurst, setClickBurst] = useState(null);
  const [activeCaption, setActiveCaption] = useState("Session started");

  const iframeRef = useRef(null);
  const stageRef = useRef(null);
  const [stageScale, setStageScale] = useState(0.6);

  useEffect(() => {
    if (!session?.sessionId) return;
    setLoading(true);
    fetch(`/api/analytics/replay?sessionId=${encodeURIComponent(session.sessionId)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setVw(d.vw || 390);
          setVh(d.vh || 844);
          const list = Array.isArray(d.frames) ? d.frames : [];
          setFrames(list);
          if (list[0]?.path) setIframePath(list[0].path);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [session?.sessionId]);

  const { normalizedFrames, minT, totalDuration } = useMemo(() => {
    if (!frames || frames.length === 0) {
      return { normalizedFrames: [], minT: 0, totalDuration: 4000 };
    }
    const startT = Number(frames[0]?.t || 0);
    const norm = frames.map((f) => ({
      ...f,
      relT: Math.max(0, Number(f.t || 0) - startT),
    }));
    const endT = Math.max(3000, (norm[norm.length - 1]?.relT || 0) + 1200);
    return { normalizedFrames: norm, minT: startT, totalDuration: endT };
  }, [frames]);

  // Responsive viewport scale to fit customer screen neatly inside modal
  useEffect(() => {
    const updateScale = () => {
      if (!stageRef.current) return;
      const box = stageRef.current.getBoundingClientRect();
      const availW = Math.max(220, box.width - 28);
      const availH = Math.max(260, box.height - 28);
      const scale = Math.min(availW / Math.max(280, vw), availH / Math.max(360, vh), 1);
      setStageScale(scale);
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [vw, vh, loading]);

  // Playback loop
  useEffect(() => {
    if (!playing || loading || normalizedFrames.length === 0) return;
    let lastTick = performance.now();
    let rafId;

    const step = (now) => {
      const dt = (now - lastTick) * speed;
      lastTick = now;
      setCurrentTimeMs((prev) => {
        const next = prev + dt;
        if (next >= totalDuration) {
          setPlaying(false);
          return totalDuration;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed, loading, normalizedFrames.length, totalDuration]);

  // Sync iframe route, scroll position, cursor position & click ripple with currentTimeMs
  useEffect(() => {
    if (normalizedFrames.length === 0) return;

    let latestFrame = normalizedFrames[0];
    let latestNav = null;
    let latestScroll = null;
    let latestPointer = null;
    let recentClick = null;

    for (const f of normalizedFrames) {
      if (f.relT <= currentTimeMs) {
        latestFrame = f;
        if (f.path) latestNav = f;
        if (f.scrollY !== undefined || f.scrollX !== undefined) latestScroll = f;
        if (f.x !== undefined && f.y !== undefined) latestPointer = f;
        if (f.kind === "click" && currentTimeMs - f.relT < 750) {
          recentClick = f;
        }
      } else {
        break;
      }
    }

    if (latestNav?.path && latestNav.path !== iframePath) {
      setIframePath(latestNav.path);
    }
    if (latestNav?.vw && latestNav?.vh && (latestNav.vw !== vw || latestNav.vh !== vh)) {
      setVw(latestNav.vw);
      setVh(latestNav.vh);
    }

    if (latestPointer) {
      setCursor({ x: latestPointer.x, y: latestPointer.y });
    }

    if (recentClick) {
      setClickBurst({
        x: recentClick.x,
        y: recentClick.y,
        label: recentClick.label || "Click",
        id: recentClick.relT,
      });
    } else {
      setClickBurst(null);
    }

    if (latestScroll && iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.scrollTo({
          left: latestScroll.scrollX || 0,
          top: latestScroll.scrollY || 0,
          behavior: "auto",
        });
      } catch {}
    }

    if (latestFrame) {
      if (latestFrame.kind === "click") {
        setActiveCaption(`Tapped "${latestFrame.label || "Button"}" on ${latestFrame.path}`);
      } else if (latestFrame.kind === "nav") {
        setActiveCaption(`Opened page ${latestFrame.path}`);
      } else if (latestFrame.kind === "scroll") {
        setActiveCaption(`Scrolled to ${latestFrame.scrollY || 0}px on ${latestFrame.path}`);
      } else if (latestFrame.kind === "focus") {
        setActiveCaption(`${latestFrame.label || "Focused field"} on ${latestFrame.path}`);
      }
    }
  }, [currentTimeMs, normalizedFrames, iframePath, vw, vh]);

  const notableEvents = useMemo(
    () => normalizedFrames.filter((f) => ["nav", "click", "focus"].includes(f.kind)),
    [normalizedFrames]
  );

  const isMobile = vw < 768;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5">
      <div className="bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/15 w-full max-w-6xl h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Player Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#0C0D10] text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#FB5300] text-white flex items-center justify-center shrink-0">
              <Video className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold truncate">
                  Customer Session Replay #{session?.sessionId?.slice(-6)}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-semibold inline-flex items-center gap-1">
                  {isMobile ? <Smartphone className="w-3 h-3" /> : <Monitor className="w-3 h-3" />}
                  {vw}×{vh}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#FB5300]/20 text-[#FF8A4C] text-[10px] font-bold">
                  {session?.source || "DIRECT"}
                </span>
              </div>
              <p className="text-[11px] text-stone-300 truncate">{activeCaption}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block font-mono text-[11px] px-2.5 py-1 rounded bg-white/10 text-stone-200 max-w-[220px] truncate">
              {iframePath}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-[#FB5300] text-white transition-colors"
              aria-label="Close Replay Player"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Split Body: Live Video Viewport + Timeline Actions */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Simulated Customer Screen Viewport */}
          <div
            ref={stageRef}
            className="lg:col-span-8 bg-[#1A1C22] flex items-center justify-center overflow-hidden relative p-3"
          >
            {loading ? (
              <div className="text-xs text-stone-300 animate-pulse">
                Loading recorded customer frames...
              </div>
            ) : normalizedFrames.length === 0 ? (
              <div className="text-center max-w-sm space-y-2 p-6 text-stone-300 text-xs">
                <Video className="w-8 h-8 mx-auto text-[#FB5300]" />
                <p className="font-bold text-white text-sm">
                  Visual screen frames haven&apos;t been recorded for this older session yet.
                </p>
                <p>
                  Visit any storefront page after deploying this update — all new customer visits will record real mouse, scroll, click &amp; page navigation replays here!
                </p>
              </div>
            ) : (
              <div
                style={{
                  width: Math.round(vw * stageScale),
                  height: Math.round(vh * stageScale),
                }}
                className="relative bg-white shadow-[0_24px_60px_rgba(0,0,0,0.65)] ring-4 ring-white/15 overflow-hidden shrink-0"
              >
                <div
                  style={{
                    width: vw,
                    height: vh,
                    transform: `scale(${stageScale})`,
                    transformOrigin: "top left",
                  }}
                  className="relative bg-white overflow-hidden"
                >
                  <iframe
                    ref={iframeRef}
                    src={iframePath}
                    title="Customer Storefront Replay"
                    className="w-full h-full border-0 pointer-events-none select-none bg-white"
                    onLoad={() => {
                      // Re-apply latest scroll after iframe finishes loading route
                      const latestScroll = [...normalizedFrames]
                        .reverse()
                        .find((f) => f.relT <= currentTimeMs && f.scrollY !== undefined);
                      if (latestScroll && iframeRef.current?.contentWindow) {
                        try {
                          iframeRef.current.contentWindow.scrollTo({
                            left: latestScroll.scrollX || 0,
                            top: latestScroll.scrollY || 0,
                            behavior: "auto",
                          });
                        } catch {}
                      }
                    }}
                  />

                  {/* Animated Customer Cursor + Click Ripple Overlay */}
                  <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
                    <div
                      style={{
                        transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`,
                        transition: "transform 180ms linear",
                      }}
                      className="absolute top-0 left-0 -ml-1 -mt-1"
                    >
                      <div className="relative">
                        <MousePointer2 className="w-6 h-6 text-[#FB5300] fill-[#FB5300] drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]" />
                        <span className="ml-4 -mt-1 inline-block px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-bold whitespace-nowrap">
                          Customer
                        </span>
                      </div>
                    </div>

                    {clickBurst && (
                      <div
                        key={clickBurst.id}
                        style={{ left: clickBurst.x, top: clickBurst.y }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                      >
                        <span className="block w-11 h-11 rounded-full border-4 border-[#FB5300] bg-[#FB5300]/25 animate-ping" />
                        <span className="mt-1 inline-block px-2 py-0.5 rounded bg-[#FB5300] text-white text-[10px] font-bold whitespace-nowrap shadow-md">
                          {clickBurst.label}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Recorded Action Chapter List */}
          <div className="lg:col-span-4 border-l border-[#E6E2D8] dark:border-white/10 bg-[#FAF9F6] dark:bg-[#111318] flex flex-col min-h-0">
            <div className="px-4 py-3 border-b border-[#E6E2D8] dark:border-white/10 flex items-center justify-between text-xs shrink-0">
              <span className="font-bold text-[#0C0D10] dark:text-white">
                Recorded Actions ({notableEvents.length})
              </span>
              <span className="text-[11px] text-[#6E6D68]">Click any step to jump</span>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {notableEvents.map((ev, i) => {
                const isPast = ev.relT <= currentTimeMs;
                return (
                  <button
                    key={`${ev.relT}-${i}`}
                    type="button"
                    onClick={() => {
                      setCurrentTimeMs(ev.relT);
                      setPlaying(true);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-start justify-between gap-2 ${
                      isPast
                        ? "bg-white dark:bg-white/10 border-[#FB5300]/40"
                        : "bg-white/60 dark:bg-white/5 border-[#E6E2D8]/70 dark:border-white/10 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <div className="min-w-0">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase mr-1.5 ${
                          ev.kind === "click"
                            ? "bg-[#FB5300] text-white"
                            : ev.kind === "nav"
                            ? "bg-black text-white"
                            : "bg-indigo-600 text-white"
                        }`}
                      >
                        {ev.kind}
                      </span>
                      <span className="font-semibold text-[#0C0D10] dark:text-white break-words">
                        {ev.label || ev.path}
                      </span>
                      <div className="font-mono text-[10px] text-[#6E6D68] truncate mt-0.5">
                        {ev.path}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-[#6E6D68] shrink-0 inline-flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      {formatClock(ev.relT)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Video Scrubber & Controls */}
        <div className="px-4 sm:px-6 py-3 bg-white dark:bg-[#16181D] border-t border-[#E6E2D8] dark:border-white/10 flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (!playing && currentTimeMs >= totalDuration) {
                  setCurrentTimeMs(0);
                }
                setPlaying((p) => !p);
              }}
              disabled={normalizedFrames.length === 0}
              className="w-9 h-9 rounded-full bg-[#FB5300] hover:bg-[#D64700] disabled:opacity-40 text-white flex items-center justify-center transition-colors"
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentTimeMs(0);
                setPlaying(true);
              }}
              disabled={normalizedFrames.length === 0}
              className="w-8 h-8 rounded-full border border-[#E6E2D8] dark:border-white/15 hover:border-black flex items-center justify-center text-[#0C0D10] dark:text-white"
              title="Restart Replay"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="font-mono text-xs font-bold text-[#0C0D10] dark:text-white tabular-nums">
            {formatClock(currentTimeMs)} / {formatClock(totalDuration)}
          </span>

          <div className="flex-1 min-w-[160px] relative flex items-center">
            <input
              type="range"
              min={0}
              max={totalDuration}
              value={Math.min(totalDuration, currentTimeMs)}
              onChange={(e) => setCurrentTimeMs(Number(e.target.value))}
              className="w-full accent-[#FB5300] cursor-pointer"
              aria-label="Replay Timeline"
            />
          </div>

          <div className="flex items-center gap-1">
            {[1, 2, 4].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  speed === sp
                    ? "bg-black text-white dark:bg-[#FB5300]"
                    : "bg-[#FAF9F6] dark:bg-white/10 text-[#6E6D68] hover:text-black"
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
