"use client";

import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Camera,
  CheckCircle2,
  CloudSun,
  Code2,
  Languages,
  LayoutDashboard,
  Leaf,
  Mic,
  Monitor,
  Server,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useLanguage } from "../../context/LanguageContext";
import type { Language } from "../../types";
import { Footer } from "../Footer";
import { Header } from "../Header";
import styles from "../../lor-nou/about.module.css";

// The farmer's question and Dokter Plant's reply come from a real staging test.
const FARMER_QUESTION = "Mo bann fey tomat ena tach nwar. Ki mo kapav fer?";

const pageCopy = {
  en: {
    back: "Back home",
    heroTitle: "For the hands that feed Mauritius.",
    heroBody:
      "Rekolt Alert gives every grower a patient, plain-spoken first step when a crop starts to struggle — in Kreol Morisien or English, by voice, text or photo.",
    meetTeam: "Meet the team",
    seeHow: "See how it works",
    conversationLabel: "A real exchange with Dokter Plant",
    questionMeaning: "My tomato leaves have black spots. What can I do?",
    reply:
      "Look closely at the spots. Water the soil, not the leaves, and let air pass between the plants. Don't start any treatment before an agricultural advisor confirms the problem.",
    followUp: "Are the spots on the older leaves or the new ones?",
    conversationNote:
      "From our testing. Every answer is a first step, not a diagnosis.",
    storyEyebrow: "Why it exists",
    storyTitle: "Why we built Rekolt Alert",
    storyParagraphs: [
      "A grower usually notices that something is wrong long before anyone can tell them what it is: a spot on a leaf, a plant that wilts by noon, a row that won't grow. The help that exists is often far away, highly technical, or written in a language they don't speak at home.",
      "So we built something that listens first. Farmers describe the problem the way they would to a neighbour — in Kreol or English, by voice or with a photo — and get a careful first step, with local weather, district risks and soil readings close at hand. The final decision always stays with the farmer and a qualified advisor.",
    ],
    quote:
      "Technology should adapt to the farmer — not the other way round.",
    pillarsEyebrow: "Designed around the farmer",
    pillarsTitle: "Local support, from first question to next step.",
    pillars: [
      {
        title: "Speak naturally",
        body: "Explain a crop problem in Kreol Morisien or English, by typing, speaking or adding a photo.",
        icon: Mic,
      },
      {
        title: "See the local picture",
        body: "Answers draw on FAREI crop guides, local weather, district risks and soil pH — not generic advice written for somewhere else.",
        icon: BrainCircuit,
      },
      {
        title: "Act with care",
        body: "A practical first step that is honest about uncertainty, with relevant products from the shop. It never pretends to replace an agricultural professional.",
        icon: ShieldCheck,
      },
    ],
    processEyebrow: "One connected journey",
    processTitle: "How Rekolt Alert works",
    process: [
      ["The farmer speaks, types or adds a photo", Camera],
      ["Dokter Plant understands Kreol or English", Languages],
      ["Local context is added: crop guides, weather, risks, soil", CloudSun],
      ["A careful first step and useful products come back", ShoppingBag],
    ],
    teamEyebrow: "Commitment-Issues",
    teamTitle: "The people behind Rekolt Alert",
    teamIntro:
      "Five students at Middlesex University Mauritius, each bringing a different skill to one shared problem: helping Mauritian growers protect their harvest.",
    teamName:
      "We called ourselves Commitment-Issues. The one thing we never wavered on: the farmer.",
    roles: [
      {
        name: "Shihad",
        role: "Kreol AI, voice & Oracle Cloud",
        body: "Shaped how Dokter Plant speaks and listens in Kreol, tested its answers for safety, and runs our Oracle Cloud backend and database.",
      },
      {
        name: "Kavish",
        role: "Backend & soil sensing",
        body: "Built the FastAPI backend that connects the AI, weather and soil data, and the simulated pH sensor that feeds readings into Oracle.",
      },
      {
        name: "Fahim",
        role: "Farmer interface & dashboards",
        body: "Designed and built the screens farmers use — Dokter Plant, the district map and the dashboards — so they work on any phone.",
      },
      {
        name: "Manav",
        role: "UX, testing & reliability",
        body: "Mapped the farmer's journey, tested every flow from start to finish, and made sure the experience holds up when it matters.",
      },
      {
        name: "Inshiraah",
        role: "Kreol language & evaluation",
        body: "Evaluated Dokter Plant's Kreol against real farming phrases, so replies sound natural, clear and respectful.",
      },
    ],
    purposeTitle: "Five roles. One promise to farmers.",
    purposeBody:
      "Every part — the voice, the backend, the screens, the testing, the language — exists so a grower can ask for help in their own words and get an honest answer.",
    roleLabels: [
      ["Kreol AI & Oracle", Sparkles],
      ["Backend & sensors", Server],
      ["Interface", Monitor],
      ["UX & testing", CheckCircle2],
      ["Kreol language", Languages],
    ],
    techEyebrow: "What it runs on",
    techTitle: "Built on Oracle Cloud, made for the field.",
    techBody:
      "The backend runs on Oracle Cloud: OCI Compute hosts the AI service, Autonomous Database and ORDS keep the soil readings, and API Gateway gives the website a stable connection. Cloudflare serves the website itself.",
    technologies: [
      "OCI Compute",
      "Autonomous Database",
      "ORDS",
      "OCI API Gateway",
      "Oracle APEX",
      "FastAPI",
      "React + TypeScript",
      "Cloudflare Workers",
      "my.t Kreol speech",
      "DeepSeek",
    ],
    techLabel: "Technology used",
    responsible:
      "Rekolt Alert provides AI-assisted preliminary guidance. It does not replace inspection or advice from a qualified agricultural professional.",
    ctaTitle: "See Rekolt Alert in action.",
    ctaBody:
      "Start with a crop question, add what you can see, and explore the local context behind every response.",
    start: "Ask Dokter Plant",
    dashboard: "See district risks",
  },
  mfe: {
    back: "Retour Akey",
    heroTitle: "Pou bann lame ki nouri Moris.",
    heroBody:
      "Rekolt Alert donn sak planter enn premie pa kler ek pasian kan enn plant koumans soufer — an Kreol Morisien ouswa English, par lavwa, text ouswa foto.",
    meetTeam: "Zwenn lekip-la",
    seeHow: "Get kouma li marse",
    conversationLabel: "Enn vre lesanz avek Dokter Plant",
    questionMeaning: "",
    reply:
      "Gade tach-la byin pre. Pa met delo lor fey; done delo dan later. Les bon vant pase ant bann plant. Pa kominse okenn tretman avan problem-la konfirme ek enn konseye agrikol.",
    followUp: "Eski tach-la lor bann fey pli ansien ouswa lor bann nouvo fey?",
    conversationNote:
      "Depi nou bann test. Sak repons se enn premie pa, pa enn diagnostik.",
    storyEyebrow: "Kifer li egziste",
    storyTitle: "Kifer nou finn kree Rekolt Alert",
    storyParagraphs: [
      "Souvan, enn planter trouve ki enn zafer pa bon lontan avan ki kikenn kapav dir li ki li ete: enn tas lor enn fey, enn plant ki fane avan midi, enn ranze ki pa pouse. Led ki egziste souvan lwin, tro teknik, ouswa ekrir dan enn langaz ki li pa koz lakaz.",
      "Alor nou finn kree enn zouti ki ekout avan. Planter explik problem-la kouma li ti pou explik so vwazin — an Kreol ouswa English, par lavwa ouswa avek enn foto — ek li gagn enn premie pa prisan, avek meteo lokal, risk par distrik ek done later pre kot li. Desizion final res touzour ant lame planter ek enn konseye kalifie.",
    ],
    quote: "Teknolozi bizin adapte ar planter — pa lekontrer.",
    pillarsEyebrow: "Kree otour planter",
    pillarsTitle: "Sipor lokal, depi premie kestyon ziska prosin etap.",
    pillars: [
      {
        title: "Koz dan ou fason",
        body: "Explik enn problem rekolt an Kreol Morisien ouswa English, par ekrir, koze ouswa azout enn foto.",
        icon: Mic,
      },
      {
        title: "Get sityasion lokal",
        body: "Bann repons servi gid FAREI, meteo lokal, risk par distrik ek pH later — pa konsey zeneral ki finn ekrir pou lot plas.",
        icon: BrainCircuit,
      },
      {
        title: "Azir avek pridans",
        body: "Enn premie aksion pratik, onet lor seki pa sir, avek prodwi apropriye depi magazin. Li zame pretann ranplas enn profesionel agrikol.",
        icon: ShieldCheck,
      },
    ],
    processEyebrow: "Enn parkour konekte",
    processTitle: "Kouma Rekolt Alert marse",
    process: [
      ["Planter koze, ekrir ouswa azout enn foto", Camera],
      ["Dokter Plant konpran Kreol ouswa English", Languages],
      ["Konteks lokal azoute: gid, meteo, risk, later", CloudSun],
      ["Enn premie pa prisan ek prodwi itil retourne", ShoppingBag],
    ],
    teamEyebrow: "Commitment-Issues",
    teamTitle: "Bann dimounn deryer Rekolt Alert",
    teamIntro:
      "Sink etidian Middlesex University Mauritius, sakenn avek enn konpetans diferan, lor enn sel problem: ed bann planter Morisien protez zot rekolt.",
    teamName:
      "Nou finn apel nou-mem Commitment-Issues. Me enn sel zafer nou zame finn lese tonbe: planter.",
    roles: [
      {
        name: "Shihad",
        role: "AI Kreol, lavwa & Oracle Cloud",
        body: "Finn form fason Dokter Plant koze ek ekoute an Kreol, finn teste so bann repons pou sekirite, ek li fer backend ek bazdone Oracle Cloud marse.",
      },
      {
        name: "Kavish",
        role: "Backend & sanser later",
        body: "Finn kree backend FastAPI ki konekte AI, meteo ek done later, ek sanser pH simile ki avoy bann mezir dan Oracle.",
      },
      {
        name: "Fahim",
        role: "Linterfas planter & dashboard",
        body: "Finn desine ek kree bann ekran ki planter servi — Dokter Plant, kart distrik ek dashboard — pou ki zot marse lor nenport ki telefonn.",
      },
      {
        name: "Manav",
        role: "UX, test & fiabilite",
        body: "Finn trase parkour planter, teste sak etap depi koumansman ziska lafin, ek asire ki lexperyans tenir kan li konte.",
      },
      {
        name: "Inshiraah",
        role: "Langaz Kreol & evalyasion",
        body: "Finn evalye Kreol Dokter Plant avek vre fraz agrikol, pou ki bann repons sonn natirel, kler ek respektye.",
      },
    ],
    purposeTitle: "Sink rol. Enn promes pou planter.",
    purposeBody:
      "Sak parti — lavwa, backend, ekran, test, langaz — la pou ki enn planter kapav dimann led dan so prop mo ek gagn enn repons onet.",
    roleLabels: [
      ["AI Kreol & Oracle", Sparkles],
      ["Backend & sanser", Server],
      ["Linterfas", Monitor],
      ["UX & test", CheckCircle2],
      ["Langaz Kreol", Languages],
    ],
    techEyebrow: "Lor ki li marse",
    techTitle: "Bati lor Oracle Cloud, fer pou dan karo.",
    techBody:
      "Backend-la marse lor Oracle Cloud: OCI Compute ebers servis AI, Autonomous Database ek ORDS gard bann mezir later, ek API Gateway donn sit-la enn koneksion stab. Cloudflare servi sit web-la limem.",
    technologies: [
      "OCI Compute",
      "Autonomous Database",
      "ORDS",
      "OCI API Gateway",
      "Oracle APEX",
      "FastAPI",
      "React + TypeScript",
      "Cloudflare Workers",
      "Lavwa Kreol my.t",
      "DeepSeek",
    ],
    techLabel: "Teknolozi ki nou servi",
    responsible:
      "Rekolt Alert donn bann premie gid avek led AI. Li pa ranplas inspeksion ouswa konsey enn profesionel agrikol kalifie.",
    ctaTitle: "Get Rekolt Alert an aksion.",
    ctaBody:
      "Koumans avek enn kestyon lor rekolt, azout seki ou pe trouve, ek dekouver konteks lokal deryer sak repons.",
    start: "Dimann Dokter Plant",
    dashboard: "Get risk par distrik",
  },
} as const;

export function AboutPageExperience() {
  const { language, setLanguage } = useLanguage();
  const content = pageCopy[language];

  return (
    <main className={styles.page}>
      <div className={styles.header}>
        <Header
          language={language}
          onLanguageChange={setLanguage}
          activePath="/lor-nou"
        />
      </div>

      <section className={styles.hero}>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <Link className={styles.backLink} href="/">
              <ArrowLeft size={17} aria-hidden="true" />
              {content.back}
            </Link>
            <h1>{content.heroTitle}</h1>
            <p>{content.heroBody}</p>
            <div className={styles.heroActions}>
              <a className={styles.primaryAction} href="#team">
                {content.meetTeam}
                <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a className={styles.secondaryAction} href="#process">
                {content.seeHow}
              </a>
            </div>
          </div>

          <figure className={styles.conversation}>
            <figcaption className={styles.conversationHeader}>
              <Leaf size={18} aria-hidden="true" />
              {content.conversationLabel}
            </figcaption>
            <p className={styles.farmerBubble} lang="mfe">
              {FARMER_QUESTION}
              {content.questionMeaning && (
                <span className={styles.bubbleTranslation} lang="en">
                  {content.questionMeaning}
                </span>
              )}
            </p>
            <div className={styles.replyBubble}>
              <strong>Dokter Plant</strong>
              <p>{content.reply}</p>
              <p className={styles.replyQuestion}>{content.followUp}</p>
            </div>
            <p className={styles.conversationNote}>
              <ShieldCheck size={16} aria-hidden="true" />
              {content.conversationNote}
            </p>
          </figure>
        </div>
      </section>

      <section className={styles.story}>
        <div className={styles.sectionHeading}>
          <span>{content.storyEyebrow}</span>
          <h2>{content.storyTitle}</h2>
        </div>
        <div className={styles.storyGrid}>
          <div className={styles.storyText}>
            {content.storyParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <blockquote>
            <Sparkles size={25} aria-hidden="true" />
            <p>“{content.quote}”</p>
          </blockquote>
        </div>
      </section>

      <section className={styles.pillars}>
        <div className={styles.sectionHeading}>
          <span>{content.pillarsEyebrow}</span>
          <h2>{content.pillarsTitle}</h2>
        </div>
        <div className={styles.pillarGrid}>
          {content.pillars.map(({ title, body, icon: Icon }) => (
            <article key={title}>
              <div>
                <Icon size={23} aria-hidden="true" />
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.process} id="process">
        <div className={styles.sectionHeading}>
          <span>{content.processEyebrow}</span>
          <h2>{content.processTitle}</h2>
        </div>
        <ol className={styles.processFlow}>
          {content.process.map(([label, Icon], index) => (
            <li key={label}>
              <span>0{index + 1}</span>
              <div>
                <Icon size={22} aria-hidden="true" />
              </div>
              <p>{label}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.team} id="team">
        <div className={styles.teamIntro}>
          <div className={styles.sectionHeading}>
            <span>{content.teamEyebrow}</span>
            <h2>{content.teamTitle}</h2>
          </div>
          <p>{content.teamIntro}</p>
        </div>

        <p className={styles.teamName}>{content.teamName}</p>

        <div className={styles.roleGrid}>
          {content.roles.map((member) => (
            <article key={member.name}>
              <span className={styles.monogram} aria-hidden="true">
                {member.name.charAt(0)}
              </span>
              <h3>{member.name}</h3>
              <strong>{member.role}</strong>
              <p>{member.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.sharedPurpose}>
        <div>
          <h2>{content.purposeTitle}</h2>
          <p>{content.purposeBody}</p>
        </div>
        <div className={styles.roleIndicators}>
          {content.roleLabels.map(([label, Icon]) => (
            <span key={label}>
              <Icon size={18} aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>
      </section>

      <section className={styles.technology}>
        <div className={styles.techCopy}>
          <span>{content.techEyebrow}</span>
          <h2>{content.techTitle}</h2>
          <p>{content.techBody}</p>
          <aside>
            <ShieldCheck size={22} aria-hidden="true" />
            {content.responsible}
          </aside>
        </div>
        <div className={styles.techBadges} aria-label={content.techLabel}>
          {content.technologies.map((technology) => (
            <span key={technology}>
              <Code2 size={16} aria-hidden="true" />
              {technology}
            </span>
          ))}
        </div>
      </section>

      <section className={styles.cta}>
        <div>
          <span>
            <Sparkles size={17} aria-hidden="true" />
            Rekolt Alert
          </span>
          <h2>{content.ctaTitle}</h2>
          <p>{content.ctaBody}</p>
        </div>
        <div>
          <Link href="/check-plant">
            {content.start}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/banne-done">
            <LayoutDashboard size={18} aria-hidden="true" />
            {content.dashboard}
          </Link>
        </div>
      </section>

      <Footer language={language as Language} />
    </main>
  );
}
