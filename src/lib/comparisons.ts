// Technical comparison pages. The content is general engineering knowledge
// about the two options, not performance claims about any Hicon product.
export interface Comparison {
  slug: string;
  title: string;
  metaDescription: string;
  /** Product category the comparison belongs to (Category.slug). */
  categorySlug: string;
  categoryName: string;
  intro: string;
  options: [string, string];
  rows: [aspect: string, first: string, second: string][];
  guidance: string[];
}

export const COMPARISONS: Comparison[] = [
  {
    slug: "pu-vs-pir-panels",
    title: "PU vs PIR Insulated Panels",
    metaDescription: "How polyurethane (PU) and polyisocyanurate (PIR) sandwich panel cores differ in insulation, fire behaviour and typical use.",
    categorySlug: "insulated-panels",
    categoryName: "Insulated Panels",
    intro: "PU and PIR are closely related rigid, closed-cell foams used as the core of sandwich panels. PIR is made with a higher proportion of isocyanate, which forms a more heat-stable structure. That is the root of most practical differences.",
    options: ["PU (polyurethane)", "PIR (polyisocyanurate)"],
    rows: [
      ["Thermal insulation", "Very good; low thermal conductivity", "Very good; broadly comparable to PU"],
      ["Behaviour in fire", "Combustible; fire-retardant grades are available", "Combustible, but chars and generally resists flame spread better than standard PU"],
      ["Heat stability", "Good within normal cold room service", "Better at elevated temperatures"],
      ["Mechanical character", "Tough, with good adhesion to facings", "Can be slightly more brittle, depending on formulation"],
      ["Typical use", "Chillers, freezers and general insulated envelopes", "Envelopes where a better reaction to fire is wanted along with low conductivity"],
    ],
    guidance: [
      "Choose PU where the priority is efficient, economical insulation and the project has no stricter fire requirement. Choose PIR where the insurer, consultant or end user asks for improved fire behaviour without giving up thermal performance.",
      "Neither foam is non-combustible. If the design calls for a non-combustible wall, compare foam panels with mineral wool instead, and in every case ask for test reports on the actual panel being offered.",
    ],
  },
  {
    slug: "puf-vs-rockwool-panels",
    title: "PUF vs Rockwool Panels",
    metaDescription: "PUF and Rockwool sandwich panels compared on fire performance, thermal insulation, weight, moisture behaviour and acoustics.",
    categorySlug: "insulated-panels",
    categoryName: "Insulated Panels",
    intro: "PUF panels have a rigid polyurethane foam core; Rockwool panels have a core of mineral fibre spun from rock. The choice usually comes down to whether fire performance or thermal efficiency leads the specification.",
    options: ["PUF", "Rockwool"],
    rows: [
      ["Fire behaviour", "Combustible organic foam, available in fire-retardant grades", "Non-combustible core that withstands very high temperatures"],
      ["Thermal insulation", "Better; needs less thickness for the same result", "Lower; needs more thickness for the same result"],
      ["Weight", "Light", "Noticeably heavier, which affects supports and handling"],
      ["Moisture", "Closed cells absorb very little water", "Fibres can take up moisture if joints and cut edges are not sealed"],
      ["Sound control", "Limited", "Good sound absorption and damping"],
      ["Typical use", "Cold rooms, freezer stores and temperature-controlled areas", "Fire-rated partitions and ceilings, clean rooms and acoustic walls"],
    ],
    guidance: [
      "Choose PUF for cold storage, where holding temperature with a thinner, lighter panel matters most. Choose Rockwool where a fire-rated or non-combustible wall or ceiling is required, or where noise is a concern.",
      "A fire rating belongs to a tested assembly, including facings, joints, supports and openings, and not to the core material alone. Confirm the required rating and ask for the matching test certificate.",
    ],
  },
  {
    slug: "sliding-vs-hinged-cold-room-doors",
    title: "Sliding vs Hinged Cold Room Doors",
    metaDescription: "Choosing between sliding and hinged cold room doors: space, opening width, traffic, sealing and maintenance.",
    categorySlug: "cold-room-doors",
    categoryName: "Cold Room Doors",
    intro: "Both types can seal a chiller or freezer well when correctly specified. The difference lies mainly in the space around the opening and the traffic passing through it.",
    options: ["Sliding", "Hinged"],
    rows: [
      ["Space needed", "No swing area, but clear wall beside the opening for the leaf", "Clear floor area in front for the leaf to swing"],
      ["Opening width", "Suits wide openings", "Suits personnel and narrower trolley openings"],
      ["Traffic", "Convenient for pallet trucks and forklifts", "Convenient for occasional or foot traffic"],
      ["Sealing", "Gaskets close against the frame and floor as the leaf reaches the closed position", "Gasket compressed directly by hinges and latch"],
      ["Maintenance", "Track, rollers and guides need periodic cleaning and adjustment", "Fewer parts; mainly hinges, latch and gasket"],
    ],
    guidance: [
      "Choose a sliding door for wide openings, frequent material movement or a narrow aisle. Choose a hinged door for smaller openings with lighter use where there is room to swing and simplicity is valued.",
      "For freezer duty, specify frame heating on either type so the gasket does not freeze to the frame.",
    ],
  },
  {
    slug: "manual-vs-automatic-sliding-doors",
    title: "Manual vs Automatic Sliding Doors",
    metaDescription: "Manual and automatic cold room sliding doors compared on traffic, temperature loss, power, safety and upkeep.",
    categorySlug: "cold-room-doors",
    categoryName: "Cold Room Doors",
    intro: "The leaf and seals can be much the same; what changes is how the door is moved. That affects how long it stays open and how much there is to maintain.",
    options: ["Manual", "Automatic"],
    rows: [
      ["Operation", "Opened and closed by hand", "Motor driven, triggered by push button, pull cord or sensor"],
      ["Open time", "Depends on staff closing it each time", "Can close automatically, limiting warm air entry"],
      ["Heavy traffic", "Stopping to operate the door slows movement", "Drivers can pass without leaving the vehicle when suitable activation is fitted"],
      ["Power", "Not needed to move the door", "Needs a power supply and a way to open it manually during a failure"],
      ["Safety", "User controls the movement", "Needs obstruction detection and periodic checking of it"],
      ["Cost and upkeep", "Lower purchase cost and simpler maintenance", "Higher purchase cost; motor and controls add maintenance"],
    ],
    guidance: [
      "Choose manual where the door is used a limited number of times a day and staff reliably close it. Choose automatic where forklifts or trolleys pass often, the opening is large, or doors left open are causing frost and temperature swings.",
    ],
  },
];

export const comparePath = (slug: string) => `/compare/${slug}`;

/** Links for a category's comparisons, or all of them when no category is given. */
export const compareLinks = (categorySlug?: string) =>
  COMPARISONS.filter((c) => !categorySlug || c.categorySlug === categorySlug).map((c) => ({ href: comparePath(c.slug), label: c.title }));
