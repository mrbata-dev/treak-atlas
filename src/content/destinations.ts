import type { Destination } from "@/types/destination";
import { photos } from "./photos";

/**
 * Sourced destination facts. Coordinates and elevations come from the Wikidata
 * item or Wikipedia article cited in `sources`, retrieved 22 December 2026.
 * Where sources disagree or a place spans a range, `elevationNote` says so.
 * Phase 2 loads this module as the database seed.
 */
const wikipedia = (title: string) => ({
  label: `Wikipedia: ${title.replaceAll("_", " ")}`,
  url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
});
const wikidata = (id: string) => ({
  label: `Wikidata: ${id}`,
  url: `https://www.wikidata.org/wiki/${id}`,
});

export const destinations: Destination[] = [
  {
    slug: "kathmandu",
    name: "Kathmandu",
    nameNe: "काठमाडौँ",
    category: "cities",
    province: "bagmati",
    districts: ["Kathmandu"],
    coordinates: { latitude: 27.71, longitude: 85.32 },
    elevation: 1324,
    elevationNote: "Wikidata records a rounded 1,300 m.",
    shortDescription:
      "The capital and largest city, with palaces, temples and gardens from its centuries as a royal seat.",
    description: [
      "Kathmandu sits in the Kathmandu Valley in central Nepal. It is the capital, the largest city, and the country's main governmental, financial and cultural centre.",
      "The city was once known as Kantipur, and its recorded history reaches back to the 2nd century. The valley has long been the cultural heart of the Newar people, and the city served as the royal capital of the Kingdom of Nepal.",
    ],
    highlights: [
      "Palaces and temples of the former royal capital",
      "Newar culture of the Kathmandu Valley",
    ],
    sources: [wikipedia("Kathmandu"), wikidata("Q3037")],
    photo: photos.kathmandu,
  },
  {
    slug: "pokhara",
    name: "Pokhara",
    nameNe: "पोखरा",
    category: "cities",
    province: "gandaki",
    districts: ["Kaski"],
    coordinates: { latitude: 28.209722, longitude: 83.985278 },
    elevation: 822,
    elevationNote: "City average. Wikidata records a rounded 900 m.",
    shortDescription:
      "A lakeside city on Phewa Lake, with the Annapurna Range close by to the north.",
    description: [
      "Pokhara lies on the shore of Phewa Lake, about 200 km west of Kathmandu. It is the capital of Gandaki Province and Nepal's second-largest city.",
      "The Annapurna Range stands within 24 to 56 km of the valley in a straight line, which is why the city is a base for treks in the Annapurna Conservation Area. In 2024 it was declared the tourism capital of Nepal.",
    ],
    highlights: [
      "Phewa Lake",
      "Views towards the Annapurna Range",
      "Base for treks in the Annapurna region",
    ],
    sources: [wikipedia("Pokhara"), wikidata("Q6640")],
    photo: photos.pokhara,
  },
  {
    slug: "chitwan-national-park",
    name: "Chitwan National Park",
    nameNe: "चितवन राष्ट्रिय निकुञ्ज",
    category: "wildlife",
    province: "bagmati",
    districts: ["Chitwan"],
    coordinates: { latitude: 27.5, longitude: 84.333333 },
    elevationNote:
      "The park ranges from about 100 m in the river valleys to 815 m in the Sivalik Hills.",
    shortDescription:
      "Nepal's first national park: river valleys and Sivalik foothills in the southern lowlands.",
    description: [
      "Chitwan was established in 1973 as Nepal's first national park and became a World Heritage Site in 1984. It covers 952.63 square kilometres of the Terai, the lowland belt along the south of the country.",
      "The land rises from river valleys at about 100 m to 815 m in the Sivalik Hills.",
    ],
    highlights: [
      "Nepal's first national park",
      "World Heritage Site since 1984",
    ],
    sources: [wikipedia("Chitwan_National_Park"), wikidata("Q1075023")],
    photo: photos["chitwan-national-park"],
  },
  {
    slug: "lumbini",
    name: "Lumbini",
    nameNe: "लुम्बिनी",
    category: "cultural",
    province: "lumbini",
    districts: ["Rupandehi"],
    coordinates: { latitude: 27.4814, longitude: 83.275829 },
    elevation: 150,
    shortDescription:
      "The birthplace of the Buddha by Buddhist tradition, and one of the faith's great pilgrimage sites.",
    description: [
      "According to Buddhist tradition, Queen Maya gave birth to Siddhartha Gautama, the Buddha, at Lumbini. It is one of the four most sacred pilgrimage sites connected with his life.",
      "The Maya Devi Temple stands among older temples, monasteries and stupas, along with newer temples funded by Buddhist organisations from several countries. UNESCO listed Lumbini as a World Heritage Site in 1997.",
    ],
    highlights: [
      "Maya Devi Temple",
      "The sacred pond, or puskarini",
      "Monasteries built by Buddhist communities from abroad",
    ],
    sources: [wikipedia("Lumbini"), wikidata("Q9213")],
    photo: photos.lumbini,
  },
  {
    slug: "lo-manthang",
    name: "Lo Manthang",
    nameNe: "लोमान्थाङ",
    category: "cultural",
    province: "gandaki",
    districts: ["Mustang"],
    coordinates: { latitude: 29.183056, longitude: 83.956111 },
    elevation: 3840,
    elevationNote: "Recorded for Lomanthang Rural Municipality.",
    shortDescription:
      "A walled settlement in northern Mustang, shaped by Tibetan language and culture.",
    description: [
      "Lo Manthang is at the northern end of Mustang District, close to the border with Tibet. Lo, the northern two-thirds of the district, is culturally and linguistically influenced by Tibet.",
      "In 2007, explorers reported a series of at least twelve caves near the village, decorated with ancient Buddhist paintings and set in sheer cliffs.",
    ],
    highlights: ["The walled settlement", "Buddhist art of Upper Mustang"],
    sources: [
      wikipedia("Lomanthang_Rural_Municipality"),
      wikidata("Q2603964"),
      wikidata("Q31172652"),
    ],
    photo: photos["lo-manthang"],
  },
  {
    slug: "rara-lake",
    name: "Rara Lake",
    nameNe: "राराताल",
    category: "lakes",
    province: "karnali",
    districts: ["Mugu", "Jumla"],
    coordinates: { latitude: 29.525722, longitude: 82.090211 },
    elevation: 2990,
    shortDescription:
      "The largest freshwater lake in the Nepalese Himalayas, inside its own national park in the far northwest.",
    description: [
      "Rara is the largest freshwater lake in the Nepalese Himalayas. It lies in Karnali Province and is part of Rara National Park, which covers 106 square kilometres.",
    ],
    highlights: ["Rara National Park", "The largest lake in Nepal's Himalayas"],
    sources: [wikipedia("Rara_Lake"), wikidata("Q2120180")],
    photo: photos["rara-lake"],
  },
  {
    slug: "gosaikunda",
    name: "Gosaikunda",
    nameNe: "गोसाइँकुण्ड",
    category: "lakes",
    province: "bagmati",
    districts: ["Rasuwa"],
    coordinates: { latitude: 28.08275, longitude: 85.413611 },
    elevation: 4380,
    shortDescription:
      "A high lake in Langtang National Park, frozen through winter and ringed by many smaller ones.",
    description: [
      "Gosaikunda lies in Langtang National Park and has a surface area of 13.8 hectares. The wider lake complex was designated a Ramsar wetland site in 2007.",
      "The lake feeds the Trishuli River and is frozen for the winter months. The Lauribina La pass, at 4,610 m, is nearby.",
    ],
    highlights: ["Ramsar wetland site", "Lauribina La pass, 4,610 m"],
    sources: [wikipedia("Gosaikunda"), wikidata("Q2565308")],
    photo: photos.gosaikunda,
  },
  {
    slug: "everest-base-camp",
    name: "Everest Base Camp",
    nameNe: "सगरमाथा आधार शिविर",
    category: "trekking",
    province: "koshi",
    districts: ["Solukhumbu"],
    coordinates: { latitude: 28.007222, longitude: 86.859444 },
    elevation: 5364,
    elevationNote: "South Base Camp, on the Nepal side.",
    shortDescription:
      "The camp on the Nepal side of the world's highest mountain, used by climbers and visited by trekkers.",
    description: [
      "Everest has two base camps on opposite sides of the mountain. South Base Camp is the one in Nepal, and climbers use it for the southeast ridge. Trekkers visit it too.",
      "The camps are rudimentary. Supplies reach South Base Camp with porters and pack animals, usually yaks, and climbers typically rest there for several days to acclimatise.",
    ],
    highlights: [
      "South Base Camp, 5,364 m",
      "Starting point for the southeast ridge",
    ],
    sources: [wikipedia("Everest_base_camps"), wikidata("Q1785940")],
    photo: photos["everest-base-camp"],
  },
  {
    slug: "annapurna-base-camp",
    name: "Annapurna Base Camp",
    category: "trekking",
    province: "gandaki",
    districts: ["Kaski"],
    coordinates: { latitude: 28.53, longitude: 83.878 },
    elevation: 4130,
    elevationNote:
      "Position and elevation are those recorded for the Annapurna Sanctuary.",
    shortDescription:
      "A glacial basin ringed by peaks, entered through one narrow valley beneath Machapuchare.",
    description: [
      "The base camp lies in the Annapurna Sanctuary, a high glacial basin about 40 km north of Pokhara. The Annapurna range surrounds it, with most of its peaks above 7,000 m.",
      "The only way in is a narrow valley between Hiunchuli and Machapuchare. The Gurung people held the whole sanctuary as sacred.",
    ],
    highlights: [
      "The Annapurna Sanctuary basin",
      "The narrow approach beneath Machapuchare",
    ],
    sources: [wikipedia("Annapurna_Sanctuary"), wikidata("Q4768003")],
    photo: photos["annapurna-base-camp"],
  },
  {
    slug: "poon-hill",
    name: "Poon Hill",
    nameNe: "पुन हिल",
    category: "viewpoints",
    province: "gandaki",
    districts: ["Myagdi", "Kaski"],
    coordinates: { latitude: 28.400043, longitude: 83.68954 },
    elevation: 3210,
    elevationNote: "Wikidata lists both 3,210 m and 3,190 m.",
    shortDescription:
      "The best-known viewpoint on the Ghorepani trek, facing Dhaulagiri and the Annapurna peaks.",
    description: [
      "Poon Hill is the key viewpoint on the Ghorepani Poon Hill trek, on the border of Myagdi and Kaski districts.",
      "Dhaulagiri, Annapurna, Annapurna South and Machapuchare are among the peaks in view.",
    ],
    highlights: ["Views of Dhaulagiri and the Annapurna peaks"],
    sources: [wikipedia("Poon_Hill"), wikidata("Q29015634")],
    photo: photos["poon-hill"],
  },
  {
    slug: "langtang-valley",
    name: "Langtang Valley",
    nameNe: "लाङटाङ",
    category: "trekking",
    province: "bagmati",
    districts: ["Rasuwa"],
    coordinates: { latitude: 28.25, longitude: 85.5 },
    elevationNote: "A valley spans a range, so no single figure is given.",
    shortDescription:
      "A Himalayan valley in north-central Nepal, known for its trekking routes and natural setting.",
    description: [
      "Langtang, also written Lamtang, is a Himalayan valley in the mountains of north-central Nepal. It is known for its trekking routes and natural environment.",
    ],
    highlights: ["Trekking routes through the valley"],
    sources: [wikipedia("Langtang"), wikidata("Q1631256")],
    photo: photos["langtang-valley"],
  },
  {
    slug: "manang",
    name: "Manang",
    nameNe: "मनाङ",
    category: "trekking",
    province: "gandaki",
    districts: ["Manang"],
    coordinates: { latitude: 28.666667, longitude: 84.016667 },
    elevation: 3519,
    shortDescription:
      "A village in the Marshyangdi valley where Annapurna trekkers pause to acclimatise before Thorong La.",
    description: [
      "Manang lies in the broad valley of the Marshyangdi River, north of the Annapurna range. It stands on the northern slope, which gets the most sun and the least winter snow.",
      "Most groups trekking around the Annapurna range rest here to acclimatise before crossing Thorong La, the 5,416 m pass to the west.",
    ],
    highlights: [
      "Acclimatisation stop before Thorong La",
      "Terraced fields above the Marshyangdi",
    ],
    sources: [wikipedia("Manang")],
    photo: photos.manang,
  },
  {
    slug: "janakpur",
    name: "Janakpur",
    nameNe: "जनकपुर",
    category: "cultural",
    province: "madhesh",
    districts: ["Dhanusha"],
    coordinates: { latitude: 26.728611, longitude: 85.925 },
    elevation: 74,
    shortDescription:
      "The capital of Madhesh Province, revered as the birthplace of the Hindu deity Sita.",
    description: [
      "Janakpur, or Janakpurdham, is the capital of Madhesh Province and a centre of the Maithili language and of religious tourism.",
      "Tradition holds it to be the capital of the Videha kingdom and the birthplace of Sita. The present city was founded in the early 18th century.",
    ],
    highlights: ["Janaki Mandir", "Maithili language and culture"],
    sources: [wikipedia("Janakpur"), wikidata("Q378649")],
    photo: photos.janakpur,
  },
  {
    slug: "bardiya-national-park",
    name: "Bardiya National Park",
    nameNe: "बर्दिया राष्ट्रिय निकुञ्ज",
    category: "wildlife",
    province: "lumbini",
    districts: ["Bardiya"],
    coordinates: { latitude: 28.383333, longitude: 81.5 },
    shortDescription:
      "The largest national park in Nepal's Terai, on the eastern bank of the Karnali River.",
    description: [
      "Bardiya covers 968 square kilometres, which makes it the largest and most undisturbed national park in Nepal's Terai. It adjoins the eastern bank of the Karnali River and is crossed by the Babai.",
      "Together with neighbouring Banke National Park it forms a protected area that belongs to a wider tiger conservation unit of grassland and moist deciduous forest.",
    ],
    highlights: ["Karnali and Babai rivers", "Tiger conservation landscape"],
    sources: [wikipedia("Bardiya_National_Park"), wikidata("Q808021")],
    photo: photos["bardiya-national-park"],
  },
  {
    slug: "phoksundo-lake",
    name: "Phoksundo Lake",
    nameNe: "फोक्सुण्डो ताल",
    category: "lakes",
    province: "karnali",
    districts: ["Dolpa"],
    coordinates: { latitude: 29.2, longitude: 82.952222 },
    elevation: 3612,
    elevationNote: "Wikipedia gives 3,611.5 m.",
    shortDescription:
      "A deep alpine lake in Dolpa, held back by an ancient landslide with the village of Ringmo on top.",
    description: [
      "Phoksundo is an alpine freshwater lake of 494 hectares in Shey Phoksundo National Park. A 2019 survey measured a maximum depth of 136.2 m.",
      "The village of Ringmo sits at its southern end, on the landslide dam that formed the lake 30,000 to 40,000 years ago. Beyond the dam the water drops over a waterfall 167 m high.",
    ],
    highlights: [
      "Ringmo village",
      "A 167 m waterfall below the lake",
      "Ramsar wetland site",
    ],
    sources: [wikipedia("Phoksundo_Lake"), wikidata("Q3215132")],
    photo: photos["phoksundo-lake"],
  },
  {
    slug: "khaptad-national-park",
    name: "Khaptad National Park",
    nameNe: "खप्तड राष्ट्रिय निकुञ्ज",
    category: "wildlife",
    province: "sudurpashchim",
    districts: ["Doti", "Bajhang", "Bajura", "Achham"],
    coordinates: { latitude: 29.27, longitude: 80.99 },
    elevationNote: "The park ranges from 1,400 m to 3,300 m.",
    shortDescription:
      "A mid-mountain park of forest and grassland in the far west of Nepal, reaching across four districts.",
    description: [
      "Khaptad National Park was established in 1984 in the far west of Nepal. It covers 225 square kilometres across Bajhang, Bajura, Achham and Doti districts, and rises from 1,400 m to 3,300 m.",
    ],
    highlights: ["Four districts in one park", "Nepal's far west"],
    sources: [wikipedia("Khaptad_National_Park"), wikidata("Q2625399")],
    photo: photos["khaptad-national-park"],
  },
];
