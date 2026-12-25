export interface SeedProduct {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  badge: string;
  tempRange?: string;
  thickness?: string;
  insulationCore?: string;
  operation?: string;
  finish?: string;
  specs: [string, string][];
  images: string[];
  industries: string[];
  featured?: boolean;
}

export const CATEGORIES = [
  { slug: "insulated-panels", name: "Insulated Panels", description: "PUF/PIR and Rockwool sandwich panels for cold rooms, clean rooms and fire-rated partitions." },
  { slug: "cold-room-doors", name: "Cold Room Doors", description: "Hinged, sliding, display and controlled-atmosphere doors for chiller, freezer and blast-freezer rooms." },
  { slug: "clean-room-ot-doors", name: "Clean Room & OT", description: "Flush, hygienic doors for pharmaceutical clean areas, operation theatres and radiology rooms." },
  { slug: "industrial-high-speed", name: "Industrial & High-Speed", description: "Traffic doors that keep material moving while holding the environment." },
  { slug: "docking", name: "Docking Solutions", description: "Dock levellers, dock shelters and overhead sectional doors for efficient, sealed loading bays." },
  { slug: "reefer-trucks", name: "Reefer Trucks", description: "Insulated, refrigerated truck bodies for temperature-controlled distribution." },
];

const FINISH = "PPGI, SS 304 or polyester (GRP) sheet";
const md = (intro: string, points: string[], note: string) =>
  `## Overview\n\n${intro}\n\n## Construction highlights\n\n${points.map((p) => `- ${p}`).join("\n")}\n\n## Specifying this product\n\n${note}`;

const DOOR_NOTE = "Share the clear opening (width × height), room temperature, the product stored and how traffic moves through the door. We confirm leaf thickness, heaters, track and hardware against those inputs.";

interface Duty {
  key: "chiller" | "freezer" | "blast";
  label: string;
  temp: string;
  badge: string;
  thickness: string;
  heater: string;
  use: string;
}
const DUTY: Duty[] = [
  { key: "chiller", label: "Chiller", temp: "+25°C to 0°C", badge: "+25°C to 0°C", thickness: "60 / 80 mm", heater: "Not required", use: "fruit, vegetable, dairy and pharma chill rooms" },
  { key: "freezer", label: "Freezer", temp: "0°C to -25°C", badge: "Down to -25°C", thickness: "100 / 120 mm", heater: "Frame and sill heater", use: "frozen food, ice cream, meat and seafood stores" },
  { key: "blast", label: "Blast Freezer", temp: "-25°C to -40°C", badge: "Down to -40°C", thickness: "120 / 150 mm", heater: "Frame, sill and leaf-perimeter heaters", use: "blast freezers and individual quick freezing rooms" },
];

const hinged: SeedProduct[] = DUTY.map((d, i) => ({
  slug: `hinged-door-${d.key === "blast" ? "blast-freezer" : d.key}`,
  name: `${d.label} Hinged Door`,
  category: "cold-room-doors",
  summary: `Insulated hinged door for ${d.use}, with EPDM gaskets and safety release from inside.`,
  description: md(
    `A flush insulated leaf in an anodised aluminium frame, built for ${d.use}. Rising hinges and a compression latch keep the gasket seated through repeated daily cycles.`,
    ["PIR foam core with flame-retardant formulation", "Heavy-duty EPDM perimeter gaskets", "Emergency release operable from inside the room", "Optional view window, kick plate and strip curtain"],
    DOOR_NOTE,
  ),
  badge: d.badge,
  tempRange: d.temp,
  thickness: d.thickness,
  insulationCore: "PIR",
  operation: "Manual",
  finish: FINISH,
  specs: [["Frame", "Insulated anodised aluminium profile"], ["Heating", d.heater], ["Leaf options", "Single or double leaf"]],
  images: [["hinged-chiller"], ["hinged-freezer", "hinged-freezer-2"], ["hinged-blast"]][i]!,
  industries: d.key === "chiller" ? ["cold-chain-food", "pharma-clean-rooms"] : ["cold-chain-food"],
  featured: d.key === "chiller",
}));

const sliding = (auto: boolean): SeedProduct[] =>
  DUTY.map((d, i) => ({
    slug: `${auto ? "automatic" : "manual"}-sliding-door-${d.key === "blast" ? "blast-freezer" : d.key}`,
    name: `${d.label} Sliding Door — ${auto ? "Automatic" : "Manual"}`,
    category: "cold-room-doors",
    summary: auto
      ? `Motorised horizontal sliding door with safety sensors for high-traffic ${d.use}.`
      : `Horizontal sliding door that saves aisle space in ${d.use}.`,
    description: md(
      `The leaf hangs from a top track and seals against the frame and floor as it closes, so no swing space is needed. ${auto ? "A geared drive with soft start and stop handles frequent forklift and trolley traffic." : "A large pull handle and smooth rollers make wide openings easy to work by hand."}`,
      [
        "Top-hung leaf with lateral and downward sealing",
        "Aluminium track with cover, nylon-tyred rollers",
        auto ? "Push-button, pull-cord or radar activation" : "Ergonomic handle with inside release",
        auto ? "Obstruction detection and manual override" : "Optional padlockable latch",
      ],
      DOOR_NOTE,
    ),
    badge: d.badge,
    tempRange: d.temp,
    thickness: d.thickness,
    insulationCore: "PIR",
    operation: auto ? "Automatic" : "Manual",
    finish: FINISH,
    specs: [["Opening style", "Single or bi-parting"], ["Heating", d.heater], ...(auto ? ([["Power supply", "230 V single phase"]] as [string, string][]) : [])],
    images: (auto
      ? [["sliding-auto-chiller"], ["sliding-auto-freezer"], ["sliding-auto-blast"]]
      : [["sliding-manual-chiller", "sliding-manual-chiller-2", "sliding-manual-chiller-3"], ["sliding-manual-freezer"], ["sliding-manual-blast"]])[i]!,
    industries: ["cold-chain-food", ...(d.key === "chiller" ? ["warehousing-docking"] : [])],
    featured: (auto && d.key === "freezer") || (!auto && d.key === "chiller"),
  }));

export const PRODUCTS: SeedProduct[] = [
  {
    slug: "puf-panels", name: "PUF Panels (PU / PIR)", category: "insulated-panels", featured: true,
    summary: "Cam-lock sandwich panels with CFC and HCFC free rigid polyurethane or PIR core, 50 to 150 mm.",
    description: md(
      "Factory-foamed panels that form the insulated envelope of cold rooms, freezer stores and clean areas. Cam-lock joints pull panels tight for a continuous thermal barrier and allow rooms to be extended later.",
      ["High-density rigid PUF or PIR core to IS 12436", "Skins in pre-painted GI, aluminium, stainless steel, acrylic or FRP", "Eccentric cam-lock tongue-and-groove joint", "Fire-retardant grade available"],
      "Thickness is chosen from the temperature difference across the panel. Typical practice is 60–80 mm for chillers, 100–120 mm for freezers and 120–150 mm for blast freezers.",
    ),
    badge: "50–150 mm", tempRange: "+80°C to -50°C", thickness: "50 / 60 / 80 / 100 / 120 / 150 mm", insulationCore: "PUF / PIR", finish: "PPGI, aluminium, SS, acrylic or FRP skins",
    specs: [["Core density", "40 ± 2 kg/m³"], ["Thermal conductivity", "0.02 W/mK"], ["Compressive strength", "2.1 kg/cm²"], ["U-value at 60 mm", "0.36 W/m²K"], ["U-value at 100 mm", "0.21 W/m²K"], ["U-value at 150 mm", "0.14 W/m²K"]],
    images: ["puf-panels", "panel-interior"], industries: ["cold-chain-food", "pharma-clean-rooms", "warehousing-docking", "transport-reefer"],
  },
  {
    slug: "rockwool-panels", name: "Rockwool Panels", category: "insulated-panels",
    summary: "Non-combustible mineral wool core panels for fire-rated partitions, clean rooms and acoustic control.",
    description: md(
      "Where fire performance matters more than the last bit of thermal efficiency, a mineral wool core is the right choice for walls and ceilings.",
      ["Non-combustible Rockwool core", "Good sound attenuation", "Flush joints suited to clean area detailing", "Pre-painted or stainless skins"],
      "Tell us the required fire rating, span and whether the ceiling must be walkable for maintenance.",
    ),
    badge: "50–150 mm", thickness: "50 / 80 / 100 / 120 / 150 mm", insulationCore: "Rockwool", finish: "PPGI or SS skins",
    specs: [["Typical core density", "96–120 kg/m³"], ["Application", "Fire-rated walls, ceilings and partitions"]],
    images: ["rockwool-panel"], industries: ["pharma-clean-rooms", "warehousing-docking"],
  },
  ...hinged,
  ...sliding(false),
  ...sliding(true),
  {
    slug: "display-glass-doors", name: "Display Glass Doors", category: "cold-room-doors",
    summary: "Multi-pane heated glass doors that merchandise chilled and frozen products from walk-in rooms.",
    description: md(
      "Glass door banks fitted into a cold room wall let customers pick products while staff replenish from behind.",
      ["Double or triple glazed units", "Anti-condensation frame and glass heating for freezer duty", "Self-closing hinges with hold-open", "LED interior lighting"],
      "Share the number of doors, shelf depth and whether the room is a chiller or freezer.",
    ),
    badge: "Chiller & freezer", tempRange: "+10°C to -20°C", insulationCore: "Insulated glass unit", operation: "Manual, self-closing", finish: "Anodised or powder-coated aluminium",
    specs: [["Glazing", "Double (chiller) / triple (freezer)"], ["Lighting", "Vertical LED"]],
    images: ["display-glass"], industries: ["cold-chain-food"],
  },
  {
    slug: "ca-doors", name: "Controlled Atmosphere (CA) Doors", category: "cold-room-doors",
    summary: "Gas-tight doors for controlled atmosphere stores where oxygen and carbon dioxide levels must be held.",
    description: md(
      "CA storage extends the life of apples, pears and other produce, but only if the room holds its gas mix. These doors add continuous compression sealing to the usual insulation.",
      ["Continuous gas-tight gasket compressed by multiple clamps", "Insulated PUF leaf", "Matching inspection hatch", "Corrosion-resistant hardware"],
      "Tell us the fruit stored, room volume and the target oxygen level.",
    ),
    badge: "Gas tight", tempRange: "0°C to +5°C", thickness: "80 / 100 mm", insulationCore: "PUF / PIR", operation: "Manual sliding", finish: FINISH,
    specs: [["Sealing", "Clamp-compressed continuous gasket"]],
    images: ["ca-door"], industries: ["cold-chain-food"],
  },
  {
    slug: "inspection-windows", name: "CA Inspection Windows", category: "cold-room-doors",
    summary: "Sealed access hatches to sample produce and check fans without breaking the room atmosphere.",
    description: md(
      "An inspection window lets operators draw fruit samples and view evaporators while the CA room stays sealed.",
      ["Gas-tight perimeter seal", "Insulated hatch panel", "Fits PUF walls of standard thickness"],
      "Specify wall thickness and the clear opening required.",
    ),
    badge: "Gas tight", tempRange: "0°C to +5°C", insulationCore: "PUF", operation: "Manual", finish: FINISH,
    specs: [["Fitment", "Wall panel mounted"]],
    images: ["inspection-window"], industries: ["cold-chain-food"],
  },
  {
    slug: "clean-room-doors", name: "Clean Room Doors", category: "clean-room-ot-doors", featured: true,
    summary: "Flush, crevice-free doors with view panels for pharmaceutical and biotech clean areas.",
    description: md(
      "Doors that do not collect dust and stand up to repeated sanitisation, detailed to sit flush with clean room panels.",
      ["Flush leaf and frame faces", "Double-glazed flush view panel", "Drop seal to hold pressure differential", "Interlock ready for airlocks and pass areas"],
      "Share the area classification, pressure direction and interlock logic.",
    ),
    badge: "GMP areas", thickness: "46 / 50 mm", insulationCore: "PUF or Rockwool", operation: "Manual or automatic", finish: "Powder-coated GI or SS 304",
    specs: [["Sealing", "Perimeter gasket with automatic drop seal"], ["Options", "Electromagnetic interlock, access control"]],
    images: ["clean-room-door", "clean-room-door-2"], industries: ["pharma-clean-rooms", "hospitals-ot"],
  },
  {
    slug: "medical-ot-doors", name: "Medical / OT Doors", category: "clean-room-ot-doors", featured: true,
    summary: "Hermetically sealing hinged and sliding doors for operation theatres, ICUs and sterile corridors.",
    description: md(
      "Theatre doors must open without touch and close airtight. We configure hands-free automatic sliding doors and flush hinged doors for hospital use.",
      ["Hermetic seal on closing for pressure control", "Elbow or foot-switch and sensor activation", "Antibacterial surface finishes", "View window with integral blinds (optional)"],
      "Tell us the theatre layout, opening size and whether trolley traffic is one way or two way.",
    ),
    badge: "Hermetic seal", operation: "Automatic or manual", insulationCore: "PUF or honeycomb", finish: "SS 304, HPL or antibacterial powder coat",
    specs: [["Activation", "Elbow switch, foot switch or sensor"], ["Safety", "Obstruction sensing"]],
    images: ["ot-door"], industries: ["hospitals-ot"],
  },
  {
    slug: "x-ray-lead-lined-doors", name: "X-Ray / Lead Lined Doors", category: "clean-room-ot-doors",
    summary: "Radiation shielding doors with lead lining and lead glass for X-ray and CT rooms.",
    description: md(
      "Lead sheet is integrated into the leaf and frame so the doorway matches the shielding of the surrounding wall.",
      ["Continuous lead lining with frame overlap", "Lead glass view window", "Heavy-duty hinges or sliding gear sized for the added weight", "Radiation warning signage"],
      "Provide the lead equivalence specified by your radiation safety officer; installation must meet applicable AERB requirements.",
    ),
    badge: "Lead shielded", operation: "Manual or automatic", finish: "SS 304, HPL or powder coat",
    specs: [["Lead equivalence", "As specified, typically 1.5–2 mm Pb"], ["View panel", "Lead glass"]],
    images: ["xray-door"], industries: ["hospitals-ot"],
  },
  {
    slug: "insulated-flip-flap-doors", name: "Insulated Flip-Flap Doors", category: "industrial-high-speed",
    summary: "Double-acting impact doors that open with a push and swing shut behind trolleys and pallet trucks.",
    description: md(
      "A practical door for busy processing areas where hands are full and a latch would slow work down.",
      ["Double-action pivot hinges with self-closing", "Large view windows for collision avoidance", "Buffer strips and kick plates", "Flexible perimeter seals"],
      "Tell us the trolley width and how often the door is used.",
    ),
    badge: "Impact traffic", tempRange: "+25°C to 0°C", thickness: "40 / 60 mm", insulationCore: "PUF", operation: "Push to open, self-closing", finish: FINISH,
    specs: [["Swing", "Double action"], ["Leaf options", "Single or double"]],
    images: ["flip-flap"], industries: ["cold-chain-food", "warehousing-docking"],
  },
  {
    slug: "high-speed-doors", name: "High Speed Doors", category: "industrial-high-speed", featured: true,
    summary: "Fast roll-up fabric doors that cut air exchange at busy internal and external openings.",
    description: md(
      "Every second a doorway stays open, conditioned air escapes. High speed doors open and close in moments to protect temperature and hygiene.",
      ["PVC fabric curtain with vision strips", "Variable-frequency drive", "Photocells and safety edge", "Radar, loop or pull-cord activation"],
      "Share the opening size, pressure differential and vehicle type using the door.",
    ),
    badge: "Rapid cycle", operation: "Automatic", finish: "PVC curtain with steel or SS frame",
    specs: [["Opening speed", "Up to 1.2 m/s"], ["Drive", "Motor with VFD control"]],
    images: ["high-speed", "high-speed-2"], industries: ["warehousing-docking", "cold-chain-food", "pharma-clean-rooms"],
  },
  {
    slug: "dock-levellers", name: "Dock Levellers", category: "docking", featured: true,
    summary: "Hydraulic levellers that bridge the gap and height difference between the dock and the truck bed.",
    description: md(
      "A dock leveller lets forklifts drive straight into the vehicle, which shortens turnaround and reduces manual handling.",
      ["Hydraulic platform with hinged lip", "Chequered-plate deck", "Toe guards and maintenance prop", "Push-button control with emergency stop"],
      "Give us the dock height, the range of truck bed heights and the heaviest forklift plus load.",
    ),
    badge: "6–10 t", operation: "Electro-hydraulic", finish: "Painted structural steel",
    specs: [["Rated capacity", "6000 to 10000 kg"], ["Platform width", "1800 to 2200 mm"]],
    images: ["dock-leveller", "dock-leveller-2"], industries: ["warehousing-docking", "transport-reefer"],
  },
  {
    slug: "dock-shelters", name: "Dock Shelters", category: "docking",
    summary: "Compressible seals around the loading door that keep weather, pests and warm air out.",
    description: md(
      "The shelter closes the gap between the building and a parked vehicle, protecting goods during loading.",
      ["Retractable or inflatable and foam-cushion types", "Wear-resistant curtain fabric", "Guide stripes for drivers", "Accommodates varying truck sizes"],
      "Share the door opening and the vehicle sizes served.",
    ),
    badge: "Sealed loading", finish: "Coated fabric on aluminium or steel frame",
    specs: [["Types", "Retractable, cushion, inflatable"]],
    images: ["dock-shelter", "dock-shelter-2", "dock-shelter-3"], industries: ["warehousing-docking", "cold-chain-food"],
  },
  {
    slug: "overhead-sectional-doors", name: "Overhead Sectional Doors", category: "docking",
    summary: "Insulated sectional doors that travel up and under the roof, leaving the dock face clear.",
    description: md(
      "Foam-filled horizontal sections run on tracks overhead, so no floor or wall space is lost at the loading bay.",
      ["Insulated steel sections with joint seals", "Torsion spring counterbalance", "Manual chain or motor operation", "Vision panels optional"],
      "Send the clear opening and the headroom available above it.",
    ),
    badge: "40 mm insulated", thickness: "40 mm", insulationCore: "PUF", operation: "Manual or motorised", finish: "Pre-painted steel",
    specs: [["Track options", "Standard, high lift, vertical lift"]],
    images: ["sectional-door", "sectional-door-2", "sectional-hardware"], industries: ["warehousing-docking"],
  },
  {
    slug: "reefer-truck-bodies", name: "Reefer Truck Bodies", category: "reefer-trucks", featured: true,
    summary: "Insulated truck bodies matched with refrigeration units for chilled and frozen distribution.",
    description: md(
      "Seamless insulated bodies built for your chassis keep the cold chain unbroken from store to shelf.",
      ["PUF sandwich construction with GRP or stainless skins", "Sealed rear and side doors", "Drainable, anti-skid floor", "Sized for the chosen refrigeration unit"],
      "Tell us the chassis, payload, product temperature and number of daily door openings.",
    ),
    badge: "+10°C to -25°C", tempRange: "+10°C to -25°C", thickness: "60 / 80 / 100 mm", insulationCore: "PUF", operation: "Manual rear doors", finish: "GRP or SS 304",
    specs: [["Body length", "To suit chassis"]],
    images: ["reefer-truck.svg"], industries: ["transport-reefer", "cold-chain-food"],
  },
];
