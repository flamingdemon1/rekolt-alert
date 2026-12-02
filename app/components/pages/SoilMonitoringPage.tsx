"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { Footer } from "../Footer";
import { Header } from "../Header";
import styles from "./SoilMonitoringPage.module.css";

const labels = {
  en: {
    title: "Soil Monitoring", plot: "Plot 1", simulated: "Simulated readings",
    samples: "Preview samples", oracle: "Stored in Oracle",
    latest: "Latest pH", history: "Reading history", received: "Received in Oracle",
    loading: "Loading readings…", refresh: "Refresh", empty: "No readings yet.",
    error: "Couldn’t load readings. Try refreshing.", reading: "Reading",
  },
  mfe: {
    title: "Swiv pH later", plot: "Karo 1", simulated: "Mezir simile",
    samples: "Valer lexanp", oracle: "Anrezistre dan Oracle",
    latest: "Dernie pH", history: "Listwar bann mezir", received: "Resevwar dan Oracle",
    loading: "Pe sers bann mezir…", refresh: "Rafresi", empty: "Pena mezir ankor.",
    error: "Pa finn kapav gagn bann mezir. Sey rafresi.", reading: "Mezir",
  },
};

type Reading = { event_id: string; ph: number; received_at: string | null };
type History = { mode: "oracle" | "sample"; readings: Reading[] };

export function SoilMonitoringPage() {
  const { language, setLanguage } = useLanguage();
  const copy = labels[language];
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<History | "error" | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const base = process.env.NEXT_PUBLIC_REKOLT_API_URL?.trim().replace(/\/+$/, "");
    async function load() {
      try {
        if (!base) throw new Error("Missing API URL");
        const response = await fetch(base + "/api/v1/soil/readings", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Soil history unavailable");
        const data: History = await response.json();
        if (!controller.signal.aborted) setResult(data);
      } catch {
        if (!controller.signal.aborted) setResult("error");
      }
    }
    void load();
    return () => controller.abort();
  }, [request]);

  const history = result === "error" ? null : result;
  const latest = history?.readings[0];
  const formatTime = (value: string) =>
    new Intl.DateTimeFormat("en-MU", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Indian/Mauritius",
    }).format(new Date(value));

  return (
    <>
      <Header language={language} onLanguageChange={setLanguage} activePath="/soil" />
      <main className={styles.page}>
        <header className={styles.heading}>
          <div>
            <p>{copy.plot} · {copy.simulated}</p>
            <h1>{copy.title}</h1>
          </div>
          <button type="button" disabled={!result} onClick={() => {
            setResult(null);
            setRequest((current) => current + 1);
          }}>{copy.refresh}</button>
        </header>
        <div aria-live="polite">
          {result === null && <p>{copy.loading}</p>}
          {result === "error" && <p>{copy.error}</p>}
          {history && (
            <div className={styles.grid}>
              <section className={styles.card} aria-labelledby="soil-latest">
                <p className={styles.badge}>{history.mode === "oracle" ? copy.oracle : copy.samples}</p>
                <h2 id="soil-latest">{copy.latest}</h2>
                {latest ? <strong className={styles.value}>{latest.ph.toFixed(2)}</strong> : <p>{copy.empty}</p>}
                {latest?.received_at && (
                  <p>{copy.received}: <time dateTime={latest.received_at}>{formatTime(latest.received_at)}</time></p>
                )}
              </section>
              <section className={styles.card} aria-labelledby="soil-history">
                <h2 id="soil-history">{copy.history}</h2>
                {history.readings.length === 0 ? <p>{copy.empty}</p> : (
                  <table className={styles.history}>
                    <thead><tr><th scope="col">{history.mode === "oracle" ? copy.received : copy.reading}</th><th scope="col">pH</th></tr></thead>
                    <tbody>{history.readings.map((reading, index) => (
                      <tr key={reading.event_id}>
                        <td>{reading.received_at ? <time dateTime={reading.received_at}>{formatTime(reading.received_at)}</time> : index + 1}</td>
                        <td><span className={styles.bar} style={{ width: (reading.ph / 14) * 70 + "%" }} aria-hidden="true" />{reading.ph.toFixed(2)}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                )}
              </section>
            </div>
          )}
        </div>
      </main>
      <Footer language={language} />
    </>
  );
}
