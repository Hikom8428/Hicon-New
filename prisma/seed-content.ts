import type { PrismaClient } from "@prisma/client";

const INDUSTRIES = [
  {
    slug: "pharma-clean-rooms", name: "Pharma & Clean Rooms", image: "/images/site/clean-room-doors.jpg",
    summary: "Flush panels and interlocked doors for classified areas in pharmaceutical and biotech plants.",
    description: "## What clean areas demand\n\nSurfaces must be smooth, joints sealed and pressure cascades held. Doors are the part of the envelope that moves, so their seals and interlocks decide how stable the room is.\n\n- Flush wall, ceiling and door faces\n- Drop seals and interlocks for airlocks\n- Fire-rated Rockwool partitions where required\n- Cold rooms for raw material and finished goods",
  },
  {
    slug: "hospitals-ot", name: "Hospitals & OT", image: "/images/site/healthcare-doors.jpg",
    summary: "Hermetic theatre doors, lead lined radiology doors and hygienic partitions for healthcare.",
    description: "## Built for infection control\n\nHands-free operation, airtight closing and surfaces that tolerate disinfectants are the basics of a theatre doorway.\n\n- Automatic hermetic sliding doors for operation theatres\n- Lead lined doors for X-ray and CT rooms\n- Flush hinged doors for ICUs and sterile corridors",
  },
  {
    slug: "cold-chain-food", name: "Cold Chain & Food Processing", image: "/images/products/sliding-manual-chiller.jpg",
    summary: "Complete cold room envelopes and doors from +25°C chill areas to -40°C blast freezers.",
    description: "## Protecting every degree\n\nFrom ripening chambers to blast freezers, panel thickness and door specification determine running cost as much as the refrigeration plant does.\n\n- PUF/PIR panels, 50 to 150 mm\n- Chiller, freezer and blast freezer doors\n- Controlled atmosphere stores for fruit\n- Display doors for retail walk-ins",
  },
  {
    slug: "warehousing-docking", name: "Warehousing & Docking", image: "/images/products/dock-leveller.jpg",
    summary: "Dock levellers, shelters and sectional doors that speed up loading and keep bays sealed.",
    description: "## A faster, sealed loading bay\n\nTurnaround time and energy loss are both decided at the dock.\n\n- Hydraulic dock levellers\n- Dock shelters that seal against the vehicle\n- Insulated overhead sectional doors\n- High speed doors between temperature zones",
  },
  {
    slug: "transport-reefer", name: "Transport / Reefer", image: "/images/products/reefer-truck.svg",
    summary: "Insulated truck bodies that carry the cold chain from your store to the customer.",
    description: "## Temperature control on the move\n\nBody insulation, door sealing and floor design decide how well a vehicle holds temperature across a multi-drop route.\n\n- PUF insulated bodies sized to your chassis\n- Hygienic, drainable interiors\n- Matched to the refrigeration unit you choose",
  },
];

const SERVICES = [
  ["design-engineering", "Design & Engineering Support", "Help choosing thickness, door type and hardware before you order.", "- Review of layouts and opening sizes\n- Panel and door schedules\n- Shop drawings for approval"],
  ["installation-commissioning", "Installation & Commissioning", "Site teams that erect panels, hang doors and test seals, anywhere in India.", "- Cold room and clean room erection\n- Automation setup and safety checks\n- Handover with operating guidance"],
  ["maintenance-amc", "Maintenance & AMC", "Scheduled upkeep that keeps doors sealing and automation running.", "- Gasket, roller and heater inspection\n- Alignment and drive adjustment\n- Annual maintenance contracts"],
  ["spares-retrofit", "Spares & Retrofits", "Replacement hardware and upgrades for existing rooms.", "- Gaskets, hinges, handles and heaters\n- Manual to automatic sliding conversions\n- Damaged panel replacement"],
] as const;

const PROJECTS = [
  {
    slug: "pharma-formulation-clean-block", title: "Clean block doors for a formulation unit", industry: "pharma-clean-rooms", location: "Himachal Pradesh",
    summary: "Flush interlocked doors and partitions for a tablet manufacturing block.", image: "/images/products/clean-room-door-2.jpg", isCaseStudy: true,
    problem: "Existing hinged doors had exposed frames that trapped dust, and pressure differentials collapsed whenever two doors in an airlock were opened together.",
    solution: "Flush clean room doors with drop seals and view panels, wired with a two-door electromagnetic interlock at each airlock.",
    outcome: "Cleanable flush surfaces, stable pressure cascade during material movement and a simpler sanitisation routine.",
  },
  {
    slug: "multi-chamber-cold-store", title: "Multi-chamber cold store upgrade", industry: "cold-chain-food", location: "Uttar Pradesh",
    summary: "PIR panels and sliding doors for a fruit and vegetable cold store.", image: "/images/site/warehouse-corridor.jpg", isCaseStudy: true,
    problem: "Swing doors blocked the corridor and were frequently left open, causing ice build-up and long compressor run hours.",
    solution: "PIR insulated panels with top-hung sliding doors, heated freezer frames and guard posts against forklift impact.",
    outcome: "Clear aisle for pallet movement, far less frosting at doorways and easier day-to-day operation.",
  },
  {
    slug: "distribution-hub-loading-bay", title: "Sealed loading bay for a distribution hub", industry: "warehousing-docking", location: "NCR",
    summary: "Levellers, shelters and sectional doors across a temperature-controlled dock.", image: "/images/products/dock-leveller-2.jpg", isCaseStudy: true,
    problem: "Height mismatch between dock and vehicles meant hand carrying, and open bays let warm air into the chilled staging area.",
    solution: "Hydraulic dock levellers paired with retractable shelters and insulated overhead sectional doors.",
    outcome: "Forklifts load directly into vehicles, bays stay sealed during loading and turnaround is noticeably quicker.",
  },
  { slug: "dairy-freezer-rooms", title: "Freezer rooms for a dairy processor", industry: "cold-chain-food", location: "Rajasthan", summary: "Panel envelope and freezer sliding doors for ice cream storage.", image: "/images/products/sliding-manual-freezer.jpg" },
  { slug: "hospital-ot-complex", title: "Operation theatre doorway package", industry: "hospitals-ot", location: "Delhi", summary: "Hermetic sliding and flush hinged doors for a theatre complex.", image: "/images/site/healthcare-doors.jpg" },
  { slug: "high-speed-door-line", title: "High speed doors on a processing line", industry: "warehousing-docking", location: "Haryana", summary: "Rapid roll-up doors separating process and packing zones.", image: "/images/products/high-speed.jpg" },
];

const POSTS = [
  {
    slug: "choosing-puf-panel-thickness", category: "cold-chain", title: "How to choose PUF panel thickness for a cold room",
    thumbnail: "/images/products/puf-panels.jpg",
    excerpt: "Temperature difference, humidity and running cost decide thickness. Here is a practical starting point.",
    content: "## Start with the temperature difference\n\nHeat leaks through a panel in proportion to the difference between the air on each side and the panel's U-value. A -20°C store beside a 40°C summer yard has a 60°C difference; a +4°C chiller has 36°C.\n\n## A working starting point\n\n| Room | Temperature | Typical thickness |\n| --- | --- | --- |\n| Chiller | 0 to +8°C | 60–80 mm |\n| Freezer | -18 to -25°C | 100–120 mm |\n| Blast freezer | -30 to -40°C | 120–150 mm |\n\n## Do not forget\n\n- **Floor insulation** in freezers, with heating or ventilation below to prevent frost heave.\n- **Joints**: a thick panel with a poor joint still sweats.\n- **Sun exposure** on external walls and roofs.\n\nThese are planning figures. A heat load calculation should confirm the final choice. [Ask us for a recommendation](/quote).",
  },
  {
    slug: "sliding-or-hinged-cold-room-door", category: "doors", title: "Sliding or hinged: which cold room door should you specify?",
    thumbnail: "/images/products/sliding-manual-chiller.jpg",
    excerpt: "Aisle space, opening width and traffic frequency usually settle the question.",
    content: "## Choose a hinged door when\n\n- The opening is up to about 1.2 m wide\n- Traffic is mostly people and hand trolleys\n- There is free space for the leaf to swing\n\n## Choose a sliding door when\n\n- Pallet trucks or forklifts use the opening\n- The corridor is narrow\n- The opening is wide or tall\n\n## Manual or automatic\n\nIf the door is used many times an hour, automation pays for itself by closing every time. See our [sliding door range](/products?category=cold-room-doors).",
  },
  {
    slug: "cold-room-door-maintenance-checklist", category: "maintenance", title: "A monthly maintenance checklist for cold room doors",
    thumbnail: "/images/products/hinged-chiller.jpg",
    excerpt: "Ten minutes a month prevents ice, leaks and stuck doors.",
    content: "## Check every month\n\n1. **Gaskets** — look for tears and gaps; run a torch along the closed door from inside a dark room.\n2. **Heaters** — the freezer frame should feel slightly warm. Ice on the frame means a fault.\n3. **Hinges and rollers** — tighten fasteners and listen for grinding.\n4. **Inside release** — confirm it opens the door even when latched from outside.\n5. **Sill and floor** — remove ice and debris.\n\nNeed help? Our [maintenance team](/services) offers annual contracts.",
  },
];

export async function seedContent(db: PrismaClient): Promise<Map<string, string>> {
  await db.siteSettings.create({
    data: {
      companyName: "Hicon Engineering Company (P) Limited",
      tagline: "Door to the World – Pioneers in Insulated Doors and Panels",
      logoUrl: "/logo.svg",
      heroTitle: "Precision-Engineered Insulated Doors & Panels for Cold Chain, Clean Rooms & Healthcare",
      heroSubtitle: "Designed and manufactured in Greater Noida, installed across India. PUF and PIR panels, cold room, clean room and OT doors, and complete loading-bay equipment from one partner.",
      heroImage: "/images/site/hero-doors.jpg",
      heroCta1Label: "Request a Quote", heroCta1Href: "/quote",
      heroCta2Label: "Download Master Catalogue", heroCta2Href: "",
      phone: "+91 76699 54777",
      landline: "0120-2397397",
      whatsapp: "917669954777",
      email: "hicon@hicon.co.in",
      address: "152 & 153, Toy City, Udyog Kendra, Ecotech III, Greater Noida – 201306, Uttar Pradesh, India",
      mapEmbedUrl: "https://www.google.com/maps?q=Toy+City+Udyog+Kendra+Ecotech+III+Greater+Noida+201306&output=embed",
      linkedinUrl: "https://www.linkedin.com/company/hicon-engineering-co-pvt-ltd/",
      facebookUrl: "https://www.facebook.com/Hicon-Engineering-Co-Pvt-Ltd-103070975786008/",
      youtubeUrl: "https://www.youtube.com/channel/UCL87pWp2L-TC-E2dXBhOoMw",
      aboutOverview: "## Door to the World\n\nHicon Engineering Company (P) Limited is an **ISO 9001:2015 certified** manufacturer of cold rooms, clean rooms, operation theatre rooms, PUF panels and insulated doors, based in Greater Noida, Uttar Pradesh, with installation across India.\n\n### What we make\n\n- PUF panels from 50 mm to 150 mm, and Rockwool panels\n- Single and double leaf hinged and sliding doors, manual and automated\n- Flip-flap, controlled atmosphere, clean room, OT, X-ray and high speed doors\n- Overhead sectional doors, dock levellers and dock shelters\n\nWe work with cold-chain operators, food processors, pharmaceutical manufacturers, hospitals and warehouse owners who need an envelope that performs day after day.",
      vision: "To keep raising quality and reliability, pursuing excellence and complete customer satisfaction in everything we build.",
      mission: "To be a global leader and make **HICON** a synonym for dependability, quality and safety, by manufacturing cost-effective, hi-tech and user-friendly products.",
      companyValues: "## Customer Commitment\n\nWe stay with a project from enquiry through after-sales support.\n\n## Quality\n\nEvery door and panel is built to hold its specification in service, not only on the day it is installed.\n\n## Integrity\n\nWe say what a product can and cannot do.\n\n## Teamwork\n\nDesign, fabrication and site teams work from the same drawing.\n\n## Respect for People\n\nWe invest in our employees because our service is only as good as they are.\n\n## A Will to Win\n\nWe keep improving.",
      directorMessage: "## From the Director's desk\n\nSince the very beginning, professional expertise, commitment and entrepreneurship have characterised the people of Hicon.\n\nOur customers trust us with rooms where temperature and hygiene cannot be compromised: medicines, food and patients depend on them. That responsibility is why we keep investing in our people, our manufacturing and our service, so that every customer receives the best support we can give.\n\nThank you for considering Hicon. We look forward to building with you.\n\n**Director, Hicon Engineering Company (P) Limited**",
    },
  });

  // PLACEHOLDER FIGURES: verify and correct in Admin → Trust Stats before going live.
  await db.stat.createMany({
    data: [
      { label: "Years of Experience", value: 15, suffix: "+", order: 0 },
      { label: "Projects Delivered", value: 1200, suffix: "+", order: 1 },
      { label: "Cities Across India", value: 150, suffix: "+", order: 2 },
      { label: "On-Time Delivery", value: 95, suffix: "%", order: 3 },
    ],
  });

  const ids = new Map<string, string>();
  for (const [order, industry] of INDUSTRIES.entries()) ids.set(industry.slug, (await db.industry.create({ data: { ...industry, order } })).id);

  await db.service.createMany({ data: SERVICES.map(([slug, title, summary, description], order) => ({ slug, title, summary, description, order })) });

  for (const [order, { industry, ...project }] of PROJECTS.entries()) {
    await db.project.create({
      data: { ...project, industryId: ids.get(industry), illustrative: true, featured: !project.isCaseStudy, order },
    });
  }

  const photos = [
    ["Sliding doors along a cold store corridor", "/images/site/warehouse-corridor.jpg"], ["Automatic sliding door", "/images/products/sliding-auto-chiller.jpg"],
    ["High speed doors", "/images/products/high-speed.jpg"], ["Flip-flap doors", "/images/products/flip-flap.jpg"],
    ["Cold room hinged door", "/images/products/hinged-chiller.jpg"], ["Dock shelter", "/images/products/dock-shelter.jpg"],
    ["PUF panels ready for dispatch", "/images/products/puf-panels.jpg"], ["Manufacturing facility", "/images/site/factory.jpg"],
  ];
  await db.galleryItem.createMany({ data: photos.map(([title, url], order) => ({ title: title!, url: url!, order })) });

  await db.clientLogo.createMany({
    data: ["Preservation Solutions", "TRC Cold Chain Solutions", "Narang Cold Chain", "Om Sai Cold Storage"].map((name, order) => ({
      name, order, logoUrl: `/images/clients/${name.toLowerCase().replace(/ /g, "-")}.svg`,
    })),
  });

  // Excerpts from the testimonials published on hicon.co.in.
  await db.testimonial.createMany({
    data: [
      { author: "Amit Makkar", designation: "Director", company: "Preservation Solutions", quote: "Hicon Engineering is leading name in PUF Panels & Doors from last so many years now.", order: 0 },
      { author: "Manish Babbar", designation: "Director", company: "TRC Cold Chain Solutions Pvt Ltd, New Delhi", quote: "TRC COLD has been associated with HICON for the last 10 years now.", order: 1 },
      { author: "Abhimanyu Narang", designation: "C.O.O.", company: "Narang Cold Chain, Indore", quote: "The delivery was as committed and the quality of panels was impeccable.", order: 2 },
      { author: "Shiv Prakash Singh", company: "Om Sai Cold Storage", quote: "I have their products installed at my cold store unit in Khurja since 2017.", order: 3 },
      { author: "Arpit Tuteja", quote: "Best part of the company open to customisation.", order: 4 },
    ],
  });

  await db.download.createMany({
    data: [
      { title: "Hicon Master Catalogue", description: "Company brochure covering panels, doors and docking equipment.", kind: "CATALOGUE", fileUrl: "/files/hicon-master-catalogue.pdf", isMaster: true, order: 0 },
      { title: "ISO 9001:2015", description: "Quality management system certification. Certificate copy shared on request.", kind: "CERTIFICATE", order: 1 },
      { title: "PUF Panel Datasheet", description: "Thickness, density, strength and U-values.", kind: "TECHNICAL", fileUrl: "/files/datasheets/puf-panels.pdf", order: 2 },
      { title: "Chiller Hinged Door Datasheet", description: "Construction and finish options.", kind: "TECHNICAL", fileUrl: "/files/datasheets/hinged-door-chiller.pdf", order: 3 },
      { title: "Dock Leveller Datasheet", description: "Capacity and platform sizes.", kind: "TECHNICAL", fileUrl: "/files/datasheets/dock-levellers.pdf", order: 4 },
    ],
  });

  const categories = new Map<string, string>();
  for (const [order, [slug, name]] of ([["cold-chain", "Cold Chain"], ["doors", "Door Selection"], ["maintenance", "Maintenance"]] as const).entries()) {
    categories.set(slug, (await db.blogCategory.create({ data: { slug, name, order } })).id);
  }
  for (const [index, { category, ...post }] of POSTS.entries()) {
    await db.blogPost.create({
      data: { ...post, categoryId: categories.get(category), status: "PUBLISHED", publishedAt: new Date(Date.UTC(2026, 10 - index, 12)) },
    });
  }

  return ids;
}
