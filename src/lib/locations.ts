// Category-specific copy and URL helpers for the city landing pages. Only the
// categories listed here get city pages, so a category added in the admin does
// not publish thin pages until copy is written for it.
import { CITIES, type City, type Climate } from "./cities";

interface CategoryCopy {
  /** Search-friendly name for the page title/H1 (category.name alone can read oddly, e.g. "Clean Room & OT"). */
  searchName: string;
  intro: (city: City) => string;
  /** Meta description lead; the city name and focus are appended. */
  meta: string;
  climate: Record<Climate, string>;
  enquiry: string;
}

export const CATEGORY_COPY: Record<string, CategoryCopy> = {
  "insulated-panels": {
    searchName: "Insulated Panels",
    intro: (c) => `Cold rooms, clean rooms and fire-rated partitions start with the envelope. Hicon manufactures PUF/PIR and Rockwool sandwich panels and installs them for projects in ${c.name} and elsewhere in ${c.state}.`,
    meta: "PUF/PIR and Rockwool sandwich panels for cold rooms, clean rooms and fire-rated walls, supplied by Hicon",
    climate: {
      humid: "In this kind of humidity the joints matter as much as the core: a poorly sealed panel joint lets moisture in, which shows up as condensation or ice.",
      hot: "A high summer ambient raises the heat load, so panel thickness should be chosen against peak outdoor conditions and not the yearly average.",
      moderate: "A milder ambient lowers the heat load, but core thickness still has to follow the room temperature you need to hold, especially for freezer duty.",
    },
    enquiry: "Send the room dimensions, the temperature to be held, the product stored and whether the walls need a fire rating.",
  },
  "cold-room-doors": {
    searchName: "Cold Room Doors",
    intro: (c) => `A cold room loses most of its advantage at the door. For chiller, freezer and blast-freezer rooms in ${c.name}, Hicon builds hinged, sliding, display and controlled-atmosphere doors to the opening size on your drawing.`,
    meta: "Hinged, sliding and CA cold room doors for chiller, freezer and blast-freezer rooms, made to size by Hicon",
    climate: {
      humid: "Humid air entering a freezer turns to frost on the floor, gasket and track, so sealing and frame heaters deserve close attention.",
      hot: "The hotter the corridor outside, the more each door opening costs, so consider how often the door cycles and whether a strip curtain or automatic sliding door is justified.",
      moderate: "Even in mild weather a freezer door sees a large temperature difference, so gaskets and heaters should follow the room duty rather than the outdoor climate.",
    },
    enquiry: "Send the clear opening (width × height), room temperature, the product stored and how traffic moves through the door.",
  },
  "clean-room-ot-doors": {
    searchName: "Clean Room & OT Doors",
    intro: (c) => `Pharmaceutical areas, operation theatres and radiology rooms each ask something different of a door. Hicon supplies flush clean room doors, sealing OT doors and lead-lined X-ray doors to facilities in ${c.name}.`,
    meta: "Flush clean room doors, OT doors and lead-lined X-ray doors for pharma and hospital projects from Hicon",
    climate: {
      humid: "Where outdoor air is this moist, a well-sealed door helps the air handling system keep humidity and room pressure within limits.",
      hot: "In hot and often dusty conditions, a tight perimeter seal helps protect room pressure and keeps unfiltered air out of clean areas.",
      moderate: "A comfortable outdoor climate does not relax clean area requirements: room pressure class and cleaning regime still decide the seal and finish.",
    },
    enquiry: "Send the opening size, the room classification or pressure requirement, and for radiology rooms the lead equivalence specified by your radiation safety advisor.",
  },
  "industrial-high-speed": {
    searchName: "Industrial & High-Speed Doors",
    intro: (c) => `Where forklifts and trolleys pass all day, a door has to open quickly and close behind them. Hicon offers high speed roll-up doors and insulated flip-flap doors for plants and warehouses around ${c.name}.`,
    meta: "High speed roll-up doors and insulated flip-flap doors for busy factory and warehouse openings by Hicon",
    climate: {
      humid: "Faster closing limits how much damp air reaches the conditioned side, which helps against slippery floors and condensation.",
      hot: "A door that stays open lets in heat and dust, so closing speed and side sealing are worth specifying for external openings.",
      moderate: "When temperature difference is modest, dust, insects and traffic volume are often what decide between a roll-up door and a flip-flap door.",
    },
    enquiry: "Send the opening size, the type of traffic, openings per hour and whether the door faces outdoors.",
  },
  docking: {
    searchName: "Dock Levellers & Docking Solutions",
    intro: (c) => `The loading bay is where the building meets the truck. For warehouses and factories in ${c.name}, Hicon provides hydraulic dock levellers, dock shelters and insulated overhead sectional doors.`,
    meta: "Hydraulic dock levellers, dock shelters and overhead sectional doors for sealed loading bays, from Hicon",
    climate: {
      humid: "With frequent rain and humid air, a dock shelter helps keep water off the dock and moist air out of temperature-controlled stores.",
      hot: "Under strong summer sun, sealing the gap between truck and building cuts heat gain during long loading cycles.",
      moderate: "In milder conditions a shelter still earns its place during the monsoon and where dust or pests are a concern.",
    },
    enquiry: "Send the dock height, the range of truck bed heights, the door opening size and the heaviest load including the forklift.",
  },
  "reefer-trucks": {
    searchName: "Reefer Trucks",
    intro: (c) => `Temperature control does not end at the dispatch bay. Hicon builds insulated reefer truck bodies, matched with refrigeration units, for chilled and frozen distribution from ${c.name}.`,
    meta: "Insulated reefer truck bodies matched with refrigeration units for chilled and frozen delivery, by Hicon",
    climate: {
      humid: "Repeated door openings on a delivery round draw in moist air, so rear door seals and drainage need the same care as the insulation.",
      hot: "A body parked in summer sun carries a heavy heat load, so wall thickness and refrigeration capacity should be sized for the hottest part of the route.",
      moderate: "Route length and the number of drop points usually drive the specification more than the local weather does.",
    },
    enquiry: "Send the chassis model, body dimensions, product temperature, route duration and number of door openings per trip.",
  },
};

export const locationPath = (categorySlug: string, citySlug: string) => `/${categorySlug}-in-${citySlug}`;

/** Splits "cold-room-doors-in-pune" into its category slug and city; null if either is unknown. */
export function parseLocationSlug(slug: string): { categorySlug: string; city: City } | null {
  for (const city of CITIES) {
    const categorySlug = slug.slice(0, -`-in-${city.slug}`.length);
    if (slug.endsWith(`-in-${city.slug}`) && Object.hasOwn(CATEGORY_COPY, categorySlug)) return { categorySlug, city };
  }
  return null;
}
