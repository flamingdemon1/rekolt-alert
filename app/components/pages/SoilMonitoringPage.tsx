"use client";

import { Download, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { Footer } from "../Footer";
import { Header } from "../Header";
import styles from "./SoilMonitoringPage.module.css";

const labels = {
  en: {
    title: "Soil Monitoring", plot: "Plot 1", simulated: "Simulated readings",
    samples: "Preview samples", oracle: "Stored in Oracle", latest: "Latest pH",
    history: "Reading log", received: "Received in Oracle", trend: "pH trend",
    loading: "Loading readings.", refreshing: "Refreshing.", refresh: "Refresh",
    empty: "No readings yet.", error: "Refresh failed. Try again.",
    stale: "Refresh failed. Showing the last successful fetch.",
    reading: "Reading", minimum: "Lowest pH", maximum: "Highest pH",
    count: "Readings shown", filter: "Show readings", export: "Export CSV",
    auto: "Auto-refresh every 15 s", oldest: "Oldest", newest: "Newest",
    selected: "Selected reading", scale: "pH scale", updated: "Last checked",
  },
  mfe: {
    title: "Swiv pH later", plot: "Karo 1", simulated: "Mezir simile",
    samples: "Valer lexanp", oracle: "Anrezistre dan Oracle", latest: "Dernie pH",
    history: "Listwar bann mezir", received: "Resevwar dan Oracle", trend: "Sanzman pH",
    loading: "Pe sers bann mezir.", refreshing: "Pe rafresi.", refresh: "Rafresi",
    empty: "Pena mezir ankor.", error: "Pa finn kapav rafresi. Sey ankor.",
    stale: "Pa finn kapav rafresi. Pe montre bann dernie mezir resevwar.",
    reading: "Mezir", minimum: "pH pli ba", maximum: "pH pli ot",
    count: "Kantite mezir", filter: "Montre bann mezir", export: "Telesarz CSV",
    auto: "Rafresi sak 15 segonn", oldest: "Pli vie", newest: "Pli resan",
    selected: "Mezir swazir", scale: "Lesel pH", updated: "Dernie verifikasion",
  },
};

type Reading = { event_id: string; ph: number; received_at: string | null };
type History = { mode: "oracle" | "sample"; readings: Reading[] };

const axis = [14, 10.5, 7, 3.5, 0];
const pointX = (index: number, total: number) =>
  total < 2 ? 50 : 3 + (index * 94) / (total - 1);
const pointY = (ph: number) => 100 - (ph / 14) * 100;
const dateFormatter = new Intl.DateTimeFormat("en-MU", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Indian/Mauritius",
});

function ReadingChart({ readings }: { readings: Reading[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    function draw() {
      if (!canvas || !ctx) return;
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;

      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.scale(ratio, ratio);
      const points = readings.map((reading, index) => ({
        x: (pointX(index, readings.length) * width) / 100,
        y: (pointY(reading.ph) * height) / 100,
      }));
      if (points.length < 2) return;

      const first = points[0];
      const last = points[points.length - 1];
      ctx.beginPath();
      ctx.moveTo(first.x, first.y);
      for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
      ctx.lineTo(last.x, height);
      ctx.lineTo(first.x, height);
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, 0, 0, height);
      fill.addColorStop(0, "rgba(172, 229, 115, .26)");
      fill.addColorStop(1, "rgba(172, 229, 115, .01)");
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(first.x, first.y);
      for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
      ctx.strokeStyle = "#b9ee88";
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [readings]);

  return <canvas className={styles.canvas} ref={ref} aria-hidden="true" />;
}

function exportReadings(readings: Reading[], mode: History["mode"]) {
  const escape = (value: string) => {
    const safe = /^[=+\-@\t\r\n]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const rows = readings.map((reading) =>
    [escape(reading.event_id), reading.ph.toFixed(2), escape(reading.received_at ?? ""), mode].join(","),
  );
  const url = URL.createObjectURL(
    new Blob([["event_id,ph,received_at,data_mode", ...rows].join("\r\n")], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "rekolt-plot-1-ph.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SoilMonitoringPage() {
  const { language, setLanguage } = useLanguage();
  const copy = labels[language];
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<History | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [limit, setLimit] = useState(10);
  const [auto, setAuto] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const base = process.env.NEXT_PUBLIC_REKOLT_API_URL?.trim().replace(/\/+$/, "");
    let timer: number | undefined;
    async function load() {
      setLoading(true);
      try {
        if (!base) throw new Error("Missing API URL");
        const response = await fetch(base + "/api/v1/soil/readings", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Soil history unavailable");
        const data: History = await response.json();
        if (controller.signal.aborted) return;
        setResult(data);
        setLastChecked(new Date());
        setError(false);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          if (auto) timer = window.setTimeout(load, 15_000);
        }
      }
    }
    void load();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [auto, request]);

  const readings = result?.readings.slice(0, limit) ?? [];
  const latest = readings[0];
  const selected = readings.find((reading) => reading.event_id === selectedId) ?? latest;
  const chronological = [...readings].reverse();
  const values = readings.map((reading) => reading.ph);

  return (
    <>
      <div className={styles.headerShell}>
        <Header language={language} onLanguageChange={setLanguage} activePath="/soil" />
      </div>
      <main className={styles.page}>
        <div className={styles.dashboard}>
          <header className={styles.heading}>
            <div>
              <p className={styles.plot}>{copy.plot} <span>�</span> {copy.simulated}</p>
              <h1>{copy.title}</h1>
            </div>
            <div className={styles.toolbar}>
              {lastChecked && <small>{copy.updated} � {dateFormatter.format(lastChecked)}</small>}
              <button className={styles.primary} type="button" disabled={loading}
                onClick={() => setRequest((current) => current + 1)}>
                <RefreshCw size={17} aria-hidden="true" />
                {loading ? copy.refreshing : copy.refresh}
              </button>
            </div>
          </header>

          {error && <p role="status" className={styles.notice}>{result ? copy.stale : copy.error}</p>}
          {!result && loading && <p role="status" className={styles.notice}>{copy.loading}</p>}

          {result && (
            <>
              <div className={styles.controls}>
                <span className={styles.source} data-mode={result.mode}>
                  {result.mode === "oracle" ? copy.oracle : copy.samples}
                </span>
                <label className={styles.auto}>
                  <input type="checkbox" checked={auto} onChange={(event) => setAuto(event.target.checked)} />
                  {copy.auto}
                </label>
              </div>

              <div className={styles.overview}>
                <section className={styles.latest} aria-labelledby="soil-latest">
                  <h2 id="soil-latest">{copy.latest}</h2>
                  {latest ? (
                    <>
                      <p className={styles.bigValue}>{latest.ph.toFixed(2)} <span>pH</span></p>
                      {latest.received_at && <time className={styles.timestamp} dateTime={latest.received_at}>
                        {dateFormatter.format(new Date(latest.received_at))}
                      </time>}
                      <div className={styles.scale} aria-label={copy.scale}>
                        <div className={styles.scaleBar}>
                          <span style={{ left: (latest.ph / 14) * 100 + "%" }} />
                        </div>
                        <div><span>0</span><span>7</span><span>14</span></div>
                      </div>
                    </>
                  ) : <p className={styles.muted}>{copy.empty}</p>}
                </section>

                <section className={styles.card} aria-labelledby="soil-trend">
                  <div className={styles.cardHeading}>
                    <h2 id="soil-trend">{copy.trend}</h2>
                    <label className={styles.filter}>
                      {copy.filter}
                      <select value={limit} onChange={(event) => setLimit(Number(event.target.value))}>
                        {[5, 10, 20].map((count) => <option key={count} value={count}>{count}</option>)}
                      </select>
                    </label>
                  </div>
                  {latest ? (
                    <>
                      <div className={styles.chart}>
                        <div className={styles.axis} aria-hidden="true">
                          {axis.map((label) => <span key={label}>{label}</span>)}
                        </div>
                        <div className={styles.plotArea}>
                          {axis.map((label) => <span key={label} className={styles.gridline}
                            style={{ top: pointY(label) + "%" }} aria-hidden="true" />)}
                          <ReadingChart readings={chronological} />
                          {chronological.map((reading, index) => (
                            <button type="button" key={reading.event_id} className={styles.point}
                              style={{ left: pointX(index, chronological.length) + "%", top: pointY(reading.ph) + "%" }}
                              aria-pressed={selected?.event_id === reading.event_id}
                              title={reading.ph.toFixed(2) + " pH"}
                              aria-label={copy.reading + " " + (index + 1) + " � " + reading.ph.toFixed(2) + " pH"}
                              onClick={() => setSelectedId(reading.event_id)} />
                          ))}
                        </div>
                        <div className={styles.xAxis}><span>{copy.oldest}</span><span>{copy.newest}</span></div>
                      </div>
                      {selected && <p className={styles.pointDetail} aria-live="polite">
                        {copy.selected} <strong>{selected.ph.toFixed(2)} pH</strong>
                        {selected.received_at && <time dateTime={selected.received_at}>
                          {dateFormatter.format(new Date(selected.received_at))}
                        </time>}
                      </p>}
                    </>
                  ) : <p className={styles.muted}>{copy.empty}</p>}
                </section>
              </div>

              <dl className={styles.stats}>
                <div><dt>{copy.minimum}</dt><dd>{values.length ? Math.min(...values).toFixed(2) : "-"}</dd></div>
                <div><dt>{copy.maximum}</dt><dd>{values.length ? Math.max(...values).toFixed(2) : "-"}</dd></div>
                <div><dt>{copy.count}</dt><dd>{readings.length}</dd></div>
              </dl>

              <section className={styles.card} aria-labelledby="soil-history">
                <div className={styles.cardHeading}>
                  <h2 id="soil-history">{copy.history}</h2>
                  <button className={styles.secondary} type="button" disabled={!readings.length}
                    onClick={() => exportReadings(readings, result.mode)}>
                    <Download size={17} aria-hidden="true" />{copy.export}
                  </button>
                </div>
                {readings.length === 0 ? <p className={styles.muted}>{copy.empty}</p> : (
                  <table className={styles.history}>
                    <thead><tr><th scope="col">{result.mode === "oracle" ? copy.received : copy.reading}</th><th scope="col">pH</th></tr></thead>
                    <tbody>{readings.map((reading, index) => (
                      <tr key={reading.event_id}>
                        <td>{reading.received_at ? <time dateTime={reading.received_at}>
                          {dateFormatter.format(new Date(reading.received_at))}
                        </time> : index + 1}</td>
                        <td>{reading.ph.toFixed(2)}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                )}
              </section>
            </>
          )}
        </div>
      </main>
      <Footer language={language} />
    </>
  );
}
