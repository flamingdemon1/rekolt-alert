import { copy } from "../../data/site-content";
import type { Language } from "../../types";
import type { LocalisedPageContent, PageCard, SegmentPageData } from "./types";

const guides: {
  id: string;
  image: string;
  content: Record<Language, { title: string; body: string; alt: string; checklist: string[] }>;
}[] = [
  {
    id: "leaf-problems",
    image: "/resources/leaf-problems.webp",
    content: {
      en: {
        title: "Spotting leaf problems",
        body: "Look closely at the leaves before deciding what to do. The pattern can help you describe the problem and track whether it is spreading.",
        alt: "Green tomato leaf with small brown spots and yellow patches",
        checklist: [
          "Check both sides of the leaf for spots, holes, or insects. Compare older leaves with new growth.",
          "See whether the problem affects one plant, one row, or several parts of the plot.",
          "Take a clear photo of the whole plant and a close-up. Note the date and which leaves you noticed first.",
          "Check the same plants again in a few days. If the damage spreads, share the photos and notes with Dokter Plant or a local agricultural adviser.",
        ],
      },
      mfe: {
        title: "Repere bann problem lor fey",
        body: "Get bien fey avan ou deside ki pou fer. Landrwa kot bann sign paret kapav ed ou dekrir problem-la ek gete si li pe propaze.",
        alt: "Enn fey tomat ver avek bann ti tas maron ek bann parti zonn",
        checklist: [
          "Get toulede kote fey pou rod tas, trou ouswa insekt. Konpar bann vie fey ar bann nouvo fey.",
          "Get si problem-la lor enn sel plant, enn ranze, ouswa dan plizir parti karo.",
          "Pran enn foto kler plant an antye ek enn foto fey depi pre. Not dat-la ek ki fey ou finn remarke an premie.",
          "Reget mem bann plant-la dan detrwa zour. Si domaz pe propaze, partaz foto ek not ar Dokter Plant ouswa enn konseye agrikol lokal.",
        ],
      },
    },
  },
  {
    id: "after-heavy-rain",
    image: "/resources/after-heavy-rain.webp",
    content: {
      en: {
        title: "What to check after heavy rain",
        body: "Once it is safe to go back outside, walk around your plot and look for standing water, washed-away soil, and damaged plants.",
        alt: "Puddles between raised vegetable rows after heavy rain",
        checklist: [
          "Look for puddles around the roots and leaves sitting in water. Note where water collects.",
          "Check whether leaves or debris are blocking drainage paths, and clear them where you can do so safely.",
          "Check for exposed roots, leaning plants, and broken stems. Put loose soil back over any exposed roots.",
          "Check the soil just below the surface before watering again. Give it time to drain if it is still wet.",
        ],
      },
      mfe: {
        title: "Ki pou gete apre gro lapli",
        body: "Kan li an sekirite pou retourn deor, fer enn tour dan ou karo. Get kot delo finn akimile, kot later finn ale, ek ki plant finn gagn domaz.",
        alt: "Bann flak delo ant ranze legim ki plis ot apre gro lapli",
        checklist: [
          "Get si ena delo otour rasinn ouswa bann fey ki pe tranpe. Not kot delo pe akimile.",
          "Get si fey ouswa salte pe bous pasaz delo. Debous zot kot ou kapav fer li an sekirite.",
          "Get si rasinn pe sorti, plant pe panche ouswa tiz finn kase. Remet later lor bann rasinn ki pe sorti.",
          "Tous later zis anba sirfas avan ou aroz ankor. Si li ankor mouye, les delo desann.",
        ],
      },
    },
  },
  {
    id: "growing-season",
    image: "/resources/growing-season.webp",
    content: {
      en: {
        title: "Planning your growing season",
        body: "Make a simple planting plan around your plot, water supply, and the weather your crops are likely to face.",
        alt: "Green crop rows beneath the mountains in Mauritius",
        checklist: [
          "List what you want to grow, how much space you have, and where you can get water.",
          "Check local growing guidance and weather forecasts before choosing planting dates. Leave room to adjust if heavy rain is expected.",
          "If you have the space, plant in small batches a little apart so the harvest does not all come at once.",
          "Keep a short record of planting dates, problems, and harvests. Use it to plan the next season.",
        ],
      },
      mfe: {
        title: "Prepar ou sezon plantasion",
        body: "Fer enn plan sinp pou plante dapre ou karo, delo ki ou ena, ek meteo ki ou bann plant kapav gagne.",
        alt: "Bann ranze plant ver anba montagn dan Moris",
        checklist: [
          "Fer enn lalis seki ou anvi plante, ki kantite plas ou ena, ek kotsa ou kapav gagn delo.",
          "Get konsey lokal pou plante ek previzion meteo avan ou swazir bann dat. Gard posibilite pou sanz dat si ena gro lapli pe vini.",
          "Si ou ena plas, plant par ti group lor diferan dat pou ou pa bizin rekolte tou anmemtan.",
          "Not kan ou finn plante, bann problem ki ou finn gagne ek seki ou finn rekolte. Servi sa pou prepar prosin sezon.",
        ],
      },
    },
  },
];

function localise(language: Language): LocalisedPageContent {
  const content = copy[language];
  const cards: PageCard[] = guides.map(({ id, image, content }) => {
    const { title, body, alt, checklist } = content[language];
    return { kicker: id, title, body, guide: { image, alt, checklist } };
  });

  return {
    eyebrow: content.resourceEyebrow,
    title: content.resourceTitle,
    body: content.resourceBody,
    cards,
  };
}

export async function getResourcesPage(): Promise<SegmentPageData> {
  return {
    activePath: "/resours",
    variant: "resources",
    content: {
      mfe: localise("mfe"),
      en: localise("en"),
    },
  };
}