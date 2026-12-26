// Cities covered by the /{category}-in-{city} pages. Copy describes the city's
// general industrial base and weather only; it makes no claim about Hicon
// offices, projects or customers there.
export type Climate = "humid" | "hot" | "moderate";

export interface City {
  slug: string;
  name: string;
  state: string;
  region: string;
  climate: Climate;
  weather: string;
  /** Short phrase for the meta description. */
  focus: string;
}

export const CITIES: City[] = [
  {
    slug: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    region: "The Mumbai region pairs the Jawaharlal Nehru Port at Nhava Sheva with the Vashi wholesale markets, Bhiwandi's warehousing cluster and the pharma and chemical units of the Thane–Belapur and Taloja industrial areas.",
    climate: "humid",
    weather: "Mumbai is humid for much of the year and takes a heavy monsoon on the coast.",
    focus: "pharma, food and port-side storage",
  },
  {
    slug: "delhi",
    name: "Delhi NCR",
    state: "Delhi",
    region: "Delhi NCR is a major consumption and distribution centre, with the Azadpur fruit and vegetable market, food processing around Sonipat and Kundli, and manufacturing and warehousing across Noida, Gurugram, Manesar and Faridabad.",
    climate: "hot",
    weather: "Summers in Delhi NCR regularly cross 40°C, followed by a humid monsoon and a cool winter.",
    focus: "fresh produce and food industry",
  },
  {
    slug: "bangalore",
    name: "Bangalore",
    state: "Karnataka",
    region: "Bangalore is known for biotechnology, pharmaceuticals, electronics and aerospace, with industry concentrated around Peenya, Bommasandra and Electronic City.",
    climate: "moderate",
    weather: "Bangalore's elevation keeps temperatures milder than most Indian metros, though the monsoon months are damp.",
    focus: "biotech, pharma and electronics",
  },
  {
    slug: "chennai",
    name: "Chennai",
    state: "Tamil Nadu",
    region: "Chennai combines port-led logistics and seafood exports with a large automotive and electronics belt around Sriperumbudur and Oragadam, and the Koyambedu wholesale market for fresh produce.",
    climate: "humid",
    weather: "Chennai stays hot and humid through most of the year, with salt-laden air near the coast.",
    focus: "seafood, auto and port logistics",
  },
  {
    slug: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    region: "Hyderabad is one of India's main pharmaceutical and vaccine centres, with the Genome Valley life-sciences cluster and bulk drug units around Jeedimetla and Pashamylaram, alongside a growing food industry.",
    climate: "hot",
    weather: "Hyderabad's Deccan summers are hot and dry before the monsoon arrives.",
    focus: "pharma, vaccine and food plants",
  },
  {
    slug: "pune",
    name: "Pune",
    state: "Maharashtra",
    region: "Pune is a manufacturing city, led by automotive and engineering plants around Chakan, Pimpri-Chinchwad, Talegaon and Ranjangaon, with vaccine, biotech and food processing units alongside.",
    climate: "moderate",
    weather: "Pune has a warm, fairly dry summer, a wet monsoon and comfortably cool winters.",
    focus: "automotive, vaccine and food plants",
  },
  {
    slug: "kolkata",
    name: "Kolkata",
    state: "West Bengal",
    region: "Kolkata is the trade gateway to eastern and north-eastern India, served by the Kolkata and Haldia docks, with fish and seafood handling and West Bengal's large potato cold-storage belt close by.",
    climate: "humid",
    weather: "Kolkata's long hot season is very humid and the monsoon is heavy.",
    focus: "fish, potato and produce storage",
  },
  {
    slug: "ahmedabad",
    name: "Ahmedabad",
    state: "Gujarat",
    region: "Ahmedabad anchors a strong pharmaceutical and chemical base around Changodar and Vatva, automotive manufacturing at Sanand, and access to Gujarat's cooperative dairy network.",
    climate: "hot",
    weather: "Ahmedabad has long, very hot and dry summers with a good deal of airborne dust.",
    focus: "pharma, dairy and chemical units",
  },
];
