export { heroPhoto } from "./photos";

/** Shown under "Places to start". An editorial pick, not a popularity ranking. */
export const startingPlaces = [
  "phoksundo-lake",
  "lumbini",
  "pokhara",
  "lo-manthang",
  "chitwan-national-park",
] as const;

export const featuredTreks = [
  "everest-base-camp",
  "annapurna-base-camp",
  "langtang-valley",
  "manang",
] as const;

/**
 * Orders of places that read well together. These are not itineraries: they
 * carry no durations, transport or conditions, and the page says so.
 */
export const routeIdeas = [
  {
    title: "Lakeside to glacier basin",
    summary:
      "Start by the water in Pokhara, climb to a sunrise viewpoint, then walk in beneath Machapuchare.",
    stops: ["pokhara", "poon-hill", "annapurna-base-camp"],
  },
  {
    title: "Pilgrim towns and the capital",
    summary:
      "Two of the plains’ great pilgrimage towns, with the capital’s temples in between.",
    stops: ["lumbini", "kathmandu", "janakpur"],
  },
  {
    title: "The quiet west",
    summary:
      "Tiger country on the Karnali, a mid-mountain park, and the largest lake in Nepal’s Himalayas.",
    stops: ["bardiya-national-park", "khaptad-national-park", "rara-lake"],
  },
] as const;

/** Official and long-established bodies. Each link was checked on 22 Dec 2026. */
export const planningResources = [
  {
    question: "What does Nepal’s tourism authority advise?",
    name: "Nepal Tourism Board",
    url: "https://ntb.gov.np/en",
  },
  {
    question: "How do I recognise and avoid altitude sickness?",
    name: "Himalayan Rescue Association",
    url: "https://www.himalayanrescue.org/",
  },
  {
    question: "Who represents registered trekking agencies?",
    name: "Trekking Agencies’ Association of Nepal",
    url: "https://www.taan.org.np/",
  },
  {
    question: "Who manages the Annapurna Conservation Area?",
    name: "National Trust for Nature Conservation",
    url: "https://ntnc.org.np/",
  },
  {
    question: "What is the weather doing?",
    name: "Department of Hydrology and Meteorology",
    url: "http://www.dhm.gov.np/",
  },
  {
    question: "Which peaks need a climbing permit?",
    name: "Nepal Mountaineering Association",
    url: "https://www.nma.org.np/",
  },
] as const;
