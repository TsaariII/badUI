// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <div>
//         <a href="https://vite.dev" target="_blank">
//           <img src={viteLogo} className="logo" alt="Vite logo" />
//         </a>
//         <a href="https://react.dev" target="_blank">
//           <img src={reactLogo} className="logo react" alt="React logo" />
//         </a>
//       </div>
//       <h1>Vite + React</h1>
//       <div className="card">
//         <button onClick={() => setCount((count) => count + 1)}>
//           count is {count}
//         </button>
//         <p>
//           Edit <code>src/App.jsx</code> and save to test HMR
//         </p>
//       </div>
//       <p className="read-the-docs">
//         Click on the Vite and React logos to learn more
//       </p>
//     </>
//   )
// }

// export default App

import { useEffect, useMemo, useState } from "react";

export default function App() {
  const [ms, setMs] = useState(String(Date.now()));
  const [tz, setTz] = useState("local time");

  useEffect(() => {
    try {
      setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || "local time");
    } catch {
      setTz("local time");
    }
  }, []);

  const looksLikeSeconds = (raw) => {
    const digits = String(raw || "").replace(/\D/g, "").length;
    return digits >= 9 && digits <= 11;
  };

  const formatLocal = (d) =>
    d.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

  const formatWeekday = (d) =>
    d.toLocaleDateString(undefined, { weekday: "long" });

  const formatRelative = (msVal) => {
    const now = Date.now();
    const diff = msVal - now;
    const abs = Math.abs(diff);
    const s = Math.round(abs / 1000);
    const m = Math.round(s / 60);
    const h = Math.round(m / 60);
    const d = Math.round(h / 24);
    const unit =
      abs < 90 * 1000
        ? "seconds"
        : abs < 90 * 60 * 1000
        ? "minutes"
        : abs < 36 * 60 * 60 * 1000
        ? "hours"
        : "days";
    const val =
      unit === "seconds" ? s : unit === "minutes" ? m : unit === "hours" ? h : d;
    return diff >= 0 ? `in ${val} ${unit}` : `${val} ${unit} ago`;
  };

  const dayMs = 86_400_000;

  const {
    warnSeconds,
    showError,
    showEmpty,
    localText,
    utcText,
    isoText,
    weekdayText,
    relativeText,
  } = useMemo(() => {
    if (!ms) {
      return {
        warnSeconds: false,
        showError: false,
        showEmpty: true,
        localText: "—",
        utcText: "—",
        isoText: "—",
        weekdayText: "—",
        relativeText: "—",
      };
    }

    const n = Number(ms);
    if (!Number.isFinite(n)) {
      return {
        warnSeconds: looksLikeSeconds(ms),
        showError: true,
        showEmpty: false,
        localText: "—",
        utcText: "—",
        isoText: "—",
        weekdayText: "—",
        relativeText: "—",
      };
    }

    const d = new Date(n);
    if (Number.isNaN(d.getTime())) {
      return {
        warnSeconds: looksLikeSeconds(ms),
        showError: true,
        showEmpty: false,
        localText: "—",
        utcText: "—",
        isoText: "—",
        weekdayText: "—",
        relativeText: "—",
      };
    }

    let iso = "(invalid for ISO)";
    try {
      iso = d.toISOString();
    } catch {
      /* ignored */
    }

    return {
      warnSeconds: looksLikeSeconds(ms),
      showError: false,
      showEmpty: false,
      localText: formatLocal(d),
      utcText: d.toUTCString(),
      isoText: iso,
      weekdayText: formatWeekday(d),
      relativeText: formatRelative(n),
    };
  }, [ms]);

  const setNow = () => setMs(String(Date.now()));
  const clearAll = () => setMs("");
  const addDay = () => {
    if (!ms) return;
    const n = Number(ms);
    if (!Number.isFinite(n)) return;
    setMs(String(n + dayMs));
  };
  const subDay = () => {
    if (!ms) return;
    const n = Number(ms);
    if (!Number.isFinite(n)) return;
    setMs(String(n - dayMs));
  };

  return (
    <div style={styles.page}>
      <style>{css}</style>
      <div className="app">
        <h1>Milliseconds → Date</h1>
        <p className="small">Unix epoch reference: Jan 1, 1970 00:00:00 UTC</p>

        <label htmlFor="ms">Enter date</label>
        <input
          id="ms"
          type="text"
          inputMode="numeric"
          placeholder="e.g. 1609459200000"
          autoComplete="off"
          value={ms}
          onChange={(e) => setMs(e.target.value.trim())}
        />
        
        {/* <div className="controls">
          <button type="button" onClick={setNow}>
            Use current time
          </button>
          <button type="button" onClick={clearAll}>
            Clear
          </button>
          <button type="button" onClick={subDay}>
            − 1 day
          </button>
          <button type="button" onClick={addDay}>
            + 1 day
          </button>
        </div> */}

        <div id="hint">
          Your system timezone: <strong id="tz">{tz}</strong>
        </div>

        {warnSeconds && (
          <div id="warn">
            That looks like <strong>seconds</strong> (10 digits). This tool
            assumes <strong>milliseconds</strong>. It will not multiply for you.
          </div>
        )}
        {showError && (
          <div id="error">
            Invalid timestamp. Try a 13-digit number for milliseconds.
          </div>
        )}

        <div id="result" className="card">
          <div className="row">
            <div className="k">Local</div>
            <div id="local" className="v">
              {localText}
            </div>
          </div>
          <div className="row">
            <div className="k">UTC</div>
            <div id="utc" className="v">
              {utcText}
            </div>
          </div>
          <div className="row">
            <div className="k">ISO 8601</div>
            <div id="iso" className="v">
              {isoText}
            </div>
          </div>
          <div className="row">
            <div className="k">Weekday</div>
            <div id="weekday" className="v">
              {weekdayText}
            </div>
          </div>
          <div className="row">
            <div className="k">Relative</div>
            <div id="relative" className="v">
              {relativeText}
            </div>
          </div>
        </div>

        <div id="foot">
          Notes: JS Date ignores leap seconds. Daylight saving will make Local
          look goofy twice a year. Negative values are pre-1970. This thing
          assumes <strong>milliseconds</strong>.
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { background: "#fff700", minHeight: "100vh" },
};

const css = `
:root { --bg:#fff700; --ink:#1d1d1d; --panel:#fff; --bad:#ff3b30; --meh:#ffcc00; }
html,body,#root { height:100%; }
body { margin:0; background:var(--bg); color:var(--ink); font-family:"Comic Sans MS", "Comic Sans", system-ui, sans-serif; }
.app { max-width:760px; margin:32px auto; padding:24px; background:var(--panel); box-shadow:0 10px 30px rgba(0,0,0,.15); border-radius:18px; border:4px solid black; }
h1 { margin:0 0 8px; font-size:28px; text-align:center; letter-spacing:.5px; }
p.small { margin:4px 0 16px; text-align:center; font-size:13px; color:#333; }
label { display:block; font-weight:700; margin:12px 0 6px; }
input[type="text"] { width:100%; padding:14px 12px; font-size:18px; border:3px solid black; border-radius:10px; outline:none; }
.controls { display:flex; gap:10px; margin:12px 0 6px; flex-wrap:wrap; }
button { flex:0 0 auto; padding:10px 14px; font-size:16px; border:3px solid black; border-radius:999px; background:var(--meh); cursor:pointer; }
button:hover { transform:translateY(-1px); }
#hint { font-size:12px; color:#444; margin:6px 0 14px; }
.card { border:3px dashed black; padding:14px; border-radius:14px; background:#f7f7f7; }
.row { display:flex; align-items:center; gap:10px; padding:8px 0; border-bottom:1px dotted #bbb; }
.row:last-child { border-bottom:0; }
.k { width:110px; font-weight:700; }
.v { font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace; word-break:break-all; }
#warn { margin:8px 0; padding:10px; background:#fff4cc; border:2px solid #000; border-radius:12px; }
#error { margin:8px 0; padding:10px; background:#ffe8e6; border:2px solid var(--bad); border-radius:12px; color:#7a0000; font-weight:700; }
#foot { margin-top:14px; font-size:12px; color:#333; }
`;