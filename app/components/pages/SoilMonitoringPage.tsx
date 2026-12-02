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
    selected: "Selected reading", current: "Current pH", back: "Back to latest",
    scale: "pH scale", updated: "Last checked", save: "Save reading", edit: "Edit label",
    saved: "Saved readings", savedHere: "Saved in this browser", name: "Reading name",
    crop: "Crop or group", optional: "Optional", soil: "Soil", carrot: "Carrot",
    potato: "Potato", allGroups: "All groups", cancel: "Cancel", remove: "Remove",
    noSaved: "No saved readings in this group.", saveError: "Could not save in this browser.",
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
    selected: "Mezir swazir", current: "pH swazir", back: "Retourn lor dernie mezir",
    scale: "Lesel pH", updated: "Dernie verifikasion", save: "Anrezistre mezir", edit: "Sanz nom",
    saved: "Mezir anrezistre", savedHere: "Anrezistre dan sa navigater-la", name: "Nom mezir",
    crop: "Plant ouswa group", optional: "Opsionel", soil: "Later", carrot: "Karot",
    potato: "Pomdeter", allGroups: "Tou group", cancel: "Anile", remove: "Tire",
    noSaved: "Pena mezir anrezistre dan sa group-la.", saveError: "Pa finn kapav anrezistre.",
  },
};

type Reading = { event_id: string; ph: number; received_at: string | null };
type History = { mode: "oracle" | "sample"; readings: Reading[] };
type ViewedReading = { reading: Reading; mode: History["mode"] };
type ReadingLabel = { name: string; crop: string };
type SavedReading = ViewedReading & ReadingLabel;

const savedKey = "rekolt.soil.saved-readings.v1";
const readingKey = ({ reading, mode }: ViewedReading) => mode + ":" + reading.event_id;

function loadSavedReadings(): SavedReading[] {
  try {
    const data = JSON.parse(window.localStorage.getItem(savedKey) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((item) =>
      (item?.mode === "oracle" || item?.mode === "sample") &&
      typeof item.name === "string" && typeof item.crop === "string" &&
      typeof item.reading?.event_id === "string" &&
      Number.isFinite(item.reading.ph) && item.reading.ph >= 0 && item.reading.ph <= 14 &&
      (item.reading.received_at === null ||
        (typeof item.reading.received_at === "string" && Number.isFinite(Date.parse(item.reading.received_at)))),
    );
  } catch {
    return [];
  }
}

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
  const [viewed, setViewed] = useState<ViewedReading | null>(null);
  const [saved, setSaved] = useState<SavedReading[]>([]);
  const [labelDraft, setLabelDraft] = useState<ReadingLabel | null>(null);
  const [savedGroup, setSavedGroup] = useState("");
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    setSaved(loadSavedReadings());
  }, []);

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
  const current = viewed ?? (latest && result ? { reading: latest, mode: result.mode } : null);
  const selected = current?.reading;
  const mode = result?.mode ?? viewed?.mode ?? "sample";
  const currentLabel = current && saved.find((item) => readingKey(item) === readingKey(current));
  const savedGroups = Array.from(new Set(saved.map((item) => item.crop))).sort();
  const activeGroup = savedGroups.includes(savedGroup) ? savedGroup : "";
  const savedList = activeGroup ? saved.filter((item) => item.crop === activeGroup) : saved;
  const chronological = [...readings].reverse();
  const values = readings.map((reading) => reading.ph);

  function showReading(reading: Reading, mode: History["mode"]) {
    setViewed({ reading, mode });
    setLabelDraft(null);
    setStorageError(false);
  }

  function storeReadings(items: SavedReading[]) {
    try {
      window.localStorage.setItem(savedKey, JSON.stringify(items));
      setSaved(items);
      setStorageError(false);
      return true;
    } catch {
      setStorageError(true);
      return false;
    }
  }

  function saveCurrentReading() {
    if (!current || !labelDraft) return;
    const enteredCrop = labelDraft.crop.trim();
    const crop = savedGroups.find((group) =>
      group.toLocaleLowerCase() === enteredCrop.toLocaleLowerCase(),
    ) ?? (enteredCrop || copy.soil);
    let name = labelDraft.name.trim();
    if (!name) {
      const base = crop + " " + copy.reading.toLocaleLowerCase();
      const names = new Set(saved.map((item) => item.name.toLocaleLowerCase()));
      let index = 1;
      while (names.has((base + " " + index).toLocaleLowerCase())) index++;
      name = base + " " + index;
    }
    const others = saved.filter((item) => readingKey(item) !== readingKey(current));
    if (storeReadings([{ ...current, name, crop }, ...others])) setLabelDraft(null);
  }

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

          {(result || viewed) && (
            <>
              <div className={styles.controls}>
                <span className={styles.source} data-mode={mode}>
                  {!result ? copy.savedHere : mode === "oracle" ? copy.oracle : copy.samples}
                </span>
                <label className={styles.auto}>
                  <input type="checkbox" checked={auto} onChange={(event) => setAuto(event.target.checked)} />
                  {copy.auto}
                </label>
              </div>

              <div className={styles.overview}>
                <section className={styles.latest} aria-labelledby="soil-latest">
                  <div className={styles.cardHeading}>
                    <h2 id="soil-latest">{viewed ? copy.current : copy.latest}</h2>
                    {viewed && <button type="button" className={styles.secondary} onClick={() => {
                      setViewed(null);
                      setLabelDraft(null);
                      setStorageError(false);
                    }}>{copy.back}</button>}
                  </div>
                  {current && selected ? (
                    <>
                      <p className={styles.bigValue}>{selected.ph.toFixed(2)} <span>pH</span></p>
                      {currentLabel && <p className={styles.readingName}>{currentLabel.name} � {currentLabel.crop}</p>}
                      {selected.received_at && <time className={styles.timestamp} dateTime={selected.received_at}>
                        {dateFormatter.format(new Date(selected.received_at))}
                      </time>}
                      {current.mode === "sample" && viewed && (
                        <p className={styles.muted}>{copy.samples}</p>
                      )}
                      <div className={styles.scale} aria-label={copy.scale}>
                        <div className={styles.scaleBar}>
                          <span style={{ left: (selected.ph / 14) * 100 + "%" }} />
                        </div>
                        <div><span>0</span><span>7</span><span>14</span></div>
                      </div>
                      {labelDraft ? <form className={styles.saveForm} onSubmit={(event) => {
                        event.preventDefault();
                        saveCurrentReading();
                      }}>
                        <label>{copy.crop}<input list="soil-groups" maxLength={40}
                          value={labelDraft.crop} placeholder={copy.optional}
                          onChange={(event) => setLabelDraft({ ...labelDraft, crop: event.target.value })} /></label>
                        <datalist id="soil-groups">
                          {[...new Set([copy.soil, copy.carrot, copy.potato, ...savedGroups])].map((group) =>
                            <option key={group} value={group} />)}
                        </datalist>
                        <label>{copy.name}<input maxLength={70} value={labelDraft.name} placeholder={copy.optional}
                          onChange={(event) => setLabelDraft({ ...labelDraft, name: event.target.value })} /></label>
                        <div className={styles.saveActions}>
                          <button className={styles.primary} type="submit">{copy.save}</button>
                          <button className={styles.secondary} type="button" onClick={() => {
                            setLabelDraft(null);
                            setStorageError(false);
                          }}>{copy.cancel}</button>
                        </div>
                      </form> : <button className={styles.secondary} type="button"
                        onClick={() => {
                          setViewed(current);
                          setLabelDraft({ name: currentLabel?.name ?? "", crop: currentLabel?.crop ?? "" });
                        }}>{currentLabel ? copy.edit : copy.save}</button>}
                      {storageError && <p role="status" className={styles.notice}>{copy.saveError}</p>}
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
                              aria-pressed={current?.mode === mode && selected?.event_id === reading.event_id}
                              title={reading.ph.toFixed(2) + " pH"}
                              aria-label={copy.reading + " " + (index + 1) + " � " + reading.ph.toFixed(2) + " pH"}
                              onClick={() => showReading(reading, mode)} />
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
                    onClick={() => exportReadings(readings, mode)}>
                    <Download size={17} aria-hidden="true" />{copy.export}
                  </button>
                </div>
                {readings.length === 0 ? <p className={styles.muted}>{copy.empty}</p> : (
                  <table className={styles.history}>
                    <thead><tr><th scope="col">{mode === "oracle" ? copy.received : copy.reading}</th><th scope="col">pH</th></tr></thead>
                    <tbody>{readings.map((reading, index) => (
                      <tr key={reading.event_id}>
                        <td><button className={styles.rowButton} type="button"
                          aria-pressed={current?.mode === mode && selected?.event_id === reading.event_id}
                          onClick={() => showReading(reading, mode)}>
                          {reading.received_at ? <time dateTime={reading.received_at}>
                          {dateFormatter.format(new Date(reading.received_at))}
                        </time> : index + 1}</button></td>
                        <td>{reading.ph.toFixed(2)}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                )}
              </section>
            </>
          )}
          {saved.length > 0 && (
            <section className={`${styles.card} ${styles.savedCard}`} aria-labelledby="soil-saved">
              <div className={styles.cardHeading}>
                <div><h2 id="soil-saved">{copy.saved}</h2><small>{copy.savedHere}</small></div>
                <label className={styles.filter}>{copy.crop}
                  <select value={activeGroup} onChange={(event) => setSavedGroup(event.target.value)}>
                    <option value="">{copy.allGroups}</option>
                    {savedGroups.map((group) => <option key={group} value={group}>{group}</option>)}
                  </select>
                </label>
              </div>
              {savedList.length === 0 ? <p className={styles.muted}>{copy.noSaved}</p> : (
                <ul className={styles.savedList}>
                  {savedList.map((item) => (
                    <li key={readingKey(item)}>
                      <button type="button" className={styles.savedEntry}
                        onClick={() => showReading(item.reading, item.mode)}>
                        <span><strong>{item.name}</strong><small>{item.crop}
                          {item.mode === "sample" && " � " + copy.samples}</small></span>
                        <strong>{item.reading.ph.toFixed(2)} pH</strong>
                      </button>
                      <button className={styles.secondary} type="button"
                        aria-label={copy.remove + " " + item.name}
                        onClick={() => storeReadings(saved.filter((entry) => readingKey(entry) !== readingKey(item)))}>
                        {copy.remove}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </main>
      <Footer language={language} />
    </>
  );
}
