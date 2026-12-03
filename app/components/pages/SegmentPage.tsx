"use client";

import { ArrowLeft, ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "../../context/LanguageContext";
import type { SegmentPageData } from "../../backend/pages/types";
import { Footer } from "../Footer";
import { Header } from "../Header";

/**
 * Shared page frame keeps navigation and typography visually identical while
 * each route receives its own independent backend content module.
 */
export function SegmentPage({ page }: { page: SegmentPageData }) {
  const { language, setLanguage } = useLanguage();
  const content = page.content[language];

  return (
    <main className={`inner-page inner-page-${page.variant}`}>
      <div className="inner-page-header">
        <Header
          language={language}
          onLanguageChange={setLanguage}
          activePath={page.activePath}
        />
      </div>

      <section className="inner-page-hero">
        <div>
          <Link className="back-link" href="/">
            <ArrowLeft size={17} />
            {language === "mfe" ? "Retour Akey" : "Back home"}
          </Link>
          <span className="eyebrow light">{content.eyebrow}</span>
          <h1>{content.title}</h1>
          <p>{content.body}</p>
        </div>
      </section>

      {content.metrics && (
        <section className="page-metrics" aria-label="Page summary">
          {content.metrics.map((metric) => (
            <div key={metric.value}>
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </section>
      )}

      <section className={`page-card-grid page-card-grid-${page.variant}`}>
        {content.cards.map((card) => card.guide ? (
          <article className="resource-guide-card" key={card.kicker}>
            <Image
              src={card.guide.image}
              alt={card.guide.alt}
              width={820}
              height={460}
              sizes="(max-width: 760px) 100vw, 400px"
              unoptimized
            />
            <div className="resource-guide-content">
              <h2 id={card.kicker}>{card.title}</h2>
              <p>{card.body}</p>
              <details className="resource-guide">
                <summary aria-labelledby={`${card.kicker}-toggle ${card.kicker}`}>
                  <span id={`${card.kicker}-toggle`}>
                    <span className="resource-guide-open">
                      {language === "mfe" ? "Lir gid-la" : "Read guide"}
                    </span>
                    <span className="resource-guide-close">
                      {language === "mfe" ? "Ferm gid-la" : "Close guide"}
                    </span>
                  </span>
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <ul>
                  {card.guide.checklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </details>
            </div>
          </article>
        ) : (
          <article className="page-feature-card" key={`${card.kicker}-${card.title}`}>
            <div className="page-card-topline">
              <span>{card.kicker}</span>
              {card.meta && <strong>{card.meta}</strong>}
            </div>
            <h2>{card.title}</h2>
            <p>{card.body}</p>
            <ArrowUpRight size={19} aria-hidden="true" />
          </article>
        ))}
      </section>

      <Footer language={language} />
    </main>
  );
}
