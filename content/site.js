/* ==========================================================================
   content/site.js — who you are, and how the home page is put together.
   Edit freely: names, links, the three UX picks, the orbit, the résumé.
   Projects live in content/projects.js, long write-ups in content/case-studies/.
   ========================================================================== */
window.SITE = {
  owner: {
    name: "Srijith D Raj",
    role: "Interaction Designer",
    base: "",
    email: "srijithkarur@gmail.com",
    links: [
      { label: "YouTube", href: "https://www.youtube.com/@srijithdraj" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/srijithdraj/" },
      { label: "Behance", href: "https://www.behance.net/srijithdhanday" },
      { label: "Instagram", href: "" },           // TO ADD
      { label: "X / Twitter", href: "" }          // TO ADD
    ],
    // Headline and bio are kept word for word from the old site.
    headline: "A multidisciplinary designer working across UX, XR, Games, and Visual Media",
    intro: "I'm Srijith, an interaction designer. I design apps people rely on, mixed-reality spaces you can step into, games, and the films and graphics around them.",
    bio: "A multidisciplinary designer working across UX, XR, Games, and Visual media. Focused on research-driven, niche, and large-scale problems, with a strong interest in experimentation and storytelling. Enjoys building uncommon ideas, exploring new tools, and creating meaningful experiences beyond conventional design boundaries.",
    facts: [
      { label: ".currently at", value: "i3 Digital Health", sub: "Interaction designer" },
      { label: ".studied at", value: "IIT Jodhpur", sub: "M.Des, XR Design" },
      { label: ".before that", value: "PES University", sub: "B.Des, Interaction Design" }
    ],
    freelance: "Write to me and we'll see how we can work together.",
    freelanceSub: "Or find me on my socials.",
    resumePdf: "assets/files/srijith-d-raj-resume.pdf",
    portrait: "assets/img/people/srijith.webp",
    orbitPhoto: "assets/img/people/srijith-orbit.webp",   // the cut-out in the home hero; "" brings back the pictogram
    workSetup: "assets/img/people/work-setup.webp",
    workSetupVideo: "assets/video/work-setup.mp4",
    updated: "November 2026",
    since: 2020
  },

  /* ---- How the archive is organised: four independent ways to slice it ---- */
  facets: {
    discipline: {
      label: "Discipline",
      values: ["UX", "XR", "Game", "Film", "Visual", "Physical"],
      notes: {
        UX: "Screens people use to get something done",
        XR: "Mixed and virtual reality",
        Game: "Things you play",
        Film: "Moving image, flat and 360°",
        Visual: "Images and worldbuilding",
        Physical: "Board, chalk and paper"
      }
    },
    chapter: {
      label: "Chapter",
      values: ["Practice", "IIT Jodhpur", "PES University"],
      notes: {
        "Practice": "Paid work: industry, internship and freelance",
        "IIT Jodhpur": "M.Des in XR Design, 2024–2026",
        "PES University": "B.Des in Interaction Design, 2020–2024"
      }
    },
    theme: {
      label: "Theme",
      values: ["Systems and Commerce", "Care and Access", "Moving Image and Space", "Play and Worlds", "Everyday Interfaces"]
    },
    depth: {
      label: "Depth",
      values: ["Case Study", "Entry", "Glimpse"],
      notes: {
        "Case Study": "The full story: research, decisions, outcome",
        "Entry": "A short page: what, how, what I learned",
        "Glimpse": "One image and a caption"
      }
    }
  },

  /* ---- Home page curation ---- */
  // Home page: the UX projects shown first, two to a row.
  homeUx: ["texgenie", "shoetime", "dignity", "gpay-wrist"],
  // The Work page's UX shelf. (The home page shows the UX Design projects listed under `areas` below.)
  uxFeatured: ["texgenie", "shoetime", "dignity"],

  // Current role, shown under the UX case studies. When Oncopilot can go public,
  // set `project: "oncopilot"` and un-hide it; this slot becomes its case study row.
  current: { org: "i3 Digital Health", role: "Interaction Designer", line: "Designing AI-supported tools for oncologists. The work is under wraps for now.", project: "" },

  // One project from every flavour, shown in the home accordion.
  flavours: [
    { label: "XR", name: "Extended Reality", id: "immerse-editor-pro" },
    { label: "Games", name: "Games", id: "reven-vr" },
    { label: "Film", name: "360° Film", id: "who-vr" },
    { label: "Visual", name: "Visual Media", id: "akai-tsuki" },
    { label: "Physical", name: "Physical Play", id: "rasta-la-vista" }
  ],

  // Home page tabs, and the three discipline pages. `projects` are the ones shown, in this order; `more` are named in one small line under them.
  // homeVideo plays behind the area on the home page; video (optional) would also play on the area page.
  areas: [
    { key: "ux", slug: "ux-design", label: "UX Design", short: "UX", disciplines: ["UX"], projects: ["texgenie", "shoetime", "dignity", "internshala"], work: ["texgenie", "shoetime", "dignity", "gpay-wrist"], leadWide: true, more: ["green-grocer", "jiosaavn", "gpay-wrist"],
      // The UX page's ledger: each project's domain (the filter) and, where it has no bento line, the problem in one line
      masters: ["texgenie", "shoetime", "dignity", "internshala"], subs: ["green-grocer", "jiosaavn", "gpay-wrist"],
      domains: { texgenie: ["Enterprise"], shoetime: ["Commerce"], dignity: ["Healthcare"], "gpay-wrist": ["Fintech"], internshala: ["Careers"], "kego-care": ["Healthcare"], jiosaavn: ["Media", "I used it every day, and the way it worked kept getting in my way."], cookr: ["Commerce"], "green-grocer": ["Commerce"] },
      line: "UX projects addressing uncommon, real-world problems through research-driven design.",
      // The board in the UX page's header: each step, one line, and where it happened in my projects
      how: [
        { step: "Research", line: "Go where the work happens, and listen.", ev: [
          { p: "texgenie", t: "Interviewed owners of large home-textile firms" }, { p: "dignity", t: "A field visit and interviews at AIIMS Jodhpur" }, { p: "shoetime", t: "A survey of 220+ people and 15+ interviews" } ] },
        { step: "Define", line: "Name the one problem worth solving.", ev: [
          { p: "dignity", t: "Six insights, an action priority matrix and a persona" }, { p: "shoetime", t: "Eight requirements, four that mattered most" }, { p: "internshala", t: "Paid internships first, then fraud protection" } ] },
        { step: "Ideate", line: "Go wide before going deep.", ev: [
          { p: "dignity", t: "Brain dumping, then SCAMPER" }, { p: "shoetime", t: "A morphological matrix to weigh concepts" }, { p: "internshala", t: "A new information architecture, with a branch for fraud" } ] },
        { step: "Prototype", line: "Make it real enough to argue with.", ev: [
          { p: "dignity", t: "Five iterations, tested and refined" }, { p: "gpay-wrist", t: "A watch prototype you can tap through" }, { p: "texgenie", t: "A desktop for the office, a phone app for the floor" } ] },
        { step: "Test", line: "Put it in front of people, then go round again.", ev: [
          { p: "shoetime", t: "Validated with stakeholders, reviewed by faculty from IISc Bengaluru" }, { p: "internshala", t: "Benchmarked against LinkedIn and Glassdoor" }, { p: "texgenie", t: "Think-aloud tests with business owners" } ] }
      ],
      video: "", poster: "assets/img/projects/gpay-wrist/cover.webp", pagePoster: "assets/img/projects/internshala/hero-new.webp",
 },
    { key: "xr", slug: "xr-design", label: "XR Design", short: "XR", disciplines: ["XR"], tone: "deep", projects: ["atelier-xr", "immerse-editor-pro", "reven-vr", "who-vr", "uxplore"], work: ["immerse-editor-pro", "who-vr", "atelier-xr", "uxplore"], more: ["vannavision"],
      line: "Immersive experiences exploring interaction, narrative, and presence through XR design.",
      video: "", poster: "assets/img/projects/immerse-editor-pro/cover.webp",
 },
    { key: "gg", slug: "graphics-and-games", label: "Graphics and Games", short: "Graphics & Games", disciplines: ["Game", "Visual", "Physical"], tone: "night", projects: ["reven-vr", "akai-tsuki", "rasta-la-vista", "fredrick-runs", "native-packaging", "graphic-design-days", "geometrica"], work: ["reven-vr", "akai-tsuki", "rasta-la-vista", "graphic-design-days"], more: ["green-grocer", "evoke", "classhour"],
      line: "Games, worlds and graphics: things to play, explore and look at.",
      video: "", poster: "assets/img/projects/akai-tsuki/render-wall.webp",
 }
  ],


  // The orbit around the figure in the home hero. `ring` 0 is the outer ring.
  // The hero's hand of cards, left to right
  heroDeck: [
    { label: "Research", short: "Research", icon: "Research", href: "#p-dignity", p: "dignity" },
    { label: "UX Design", short: "UX", icon: "UX", href: "#ux-design", p: "texgenie" },
    { label: "Extended Reality", short: "XR", icon: "XR", href: "#xr-design", p: "immerse-editor-pro" },
    { label: "Games", icon: "Game", href: "#graphics-and-games", p: "reven-vr" },
    { label: "Film", icon: "Film", href: "#films", img: "assets/img/films/road/amer.webp" },
    { label: "Visual Media", short: "Visual", icon: "Visual", href: "#graphics-and-games", p: "native-packaging" }
  ],
  orbit: [
    { label: "UX Design", icon: "UX", ring: 0, href: "#ux-design" },
    { label: "Extended Reality", icon: "XR", ring: 0, href: "#xr-design" },
    { label: "Games", icon: "Game", ring: 0, href: "#graphics-and-games" },
    { label: "Film", icon: "Film", ring: 1, href: "#films" },
    { label: "Visual Media", icon: "Visual", ring: 1, href: "#graphics-and-games" },
    { label: "Research", short: "Research", icon: "Research", ring: 1, href: "#writing" },
    { label: "Figma", ring: 2 }, { label: "Unity", ring: 2 }, { label: "Blender", ring: 2 }, { label: "React", ring: 2 }
  ],

  marquee: ["UX Design", "Extended Reality", "Games", "Film", "Visual Media", "Research", "Figma", "Unity", "Blender", "React", "Premiere Pro", "After Effects"],

  writing: [
    { title: "From 2D Timelines to Immersive Spaces", venue: "ICoRD 2027", year: "2027", status: "Conditionally accepted",
      basedOn: "immerse-editor-pro", abstract: "", href: "" }
  ],

  // The keycaps in the "say hello" section, left to right. A key shows only when it has somewhere to go:
  // Mail uses owner.email, Résumé uses owner.resumePdf (or the résumé page), the rest use the matching owner.links.
  // letter = the key on a real keyboard that presses it. tone: "blue", "light", "dark", "rec" or "marker".
  // note = the handwritten line beside it; rewrite these in your own voice.
  contactKeys: [
    { label: "Mail", kind: "mail", letter: "M", tone: "blue", note: "projects, ideas, or just a hello" },
    { label: "LinkedIn", letter: "L", tone: "light", note: "the work side of me" },
    { label: "YouTube", letter: "Y", tone: "rec", note: "where the films live" },
    { label: "Behance", letter: "B", tone: "light", note: "older boards and visuals" },
    { label: "Instagram", letter: "I", tone: "light", note: "the everyday side" },
    { label: "X / Twitter", letter: "X", tone: "dark", note: "thinking out loud" },
    { label: "Résumé", kind: "resume", letter: "R", tone: "marker", note: "the whole story, on one page" }
  ],

  /* ---- About and résumé ---- */
  journey: [
    { place: "PES University", years: "2020–2024", line: "B.Des in Interaction Design. Thesis: TexGenie." },
    { place: "Cookr", years: "2022–23", line: "Design intern: UX across five products, plus content and campaign design." },
    { place: "IIT Jodhpur", years: "2024–2026", line: "M.Des in XR Design (extended reality). Thesis: Immerse Editor Pro." },
    { place: "i3 Digital Health", years: "2026–", line: "Interaction designer, working on AI tools for oncologists." }
  ],

  // The résumé page recreates the PDF in owner.resumePdf, section for section. Keep the two in step.
  resume: {
    headline: "Interaction Designer | Product & UX Design",
    phone: "+91-6382781208",
    summary: "A multidisciplinary Interaction Designer working across UX, XR, games, and visual media. I enjoy taking on research-driven and unconventional problems, especially in unfamiliar domains, and turning complex ideas and workflows into clear, meaningful experiences. My work spans research, information architecture, interface design, prototyping, and visual storytelling.",
    education: [
      { degree: "M.Des — UX / XR Design", inst: "Indian Institute of Technology, Jodhpur", cgpa: "7.6", years: "2024–2026" },
      { degree: "B.Des", inst: "PES University, Bengaluru", cgpa: "8.6", years: "2020–2024" }
    ],
    experience: [
      { org: "i3 Digital Health", role: "Interaction Designer", years: "Jul. 2026 – Present", area: "AI-supported Oncology Products for Doctors", place: "Bengaluru", points: [
        "Designing AI-supported oncology applications used by doctors for academic and community care settings.",
        "Working closely with oncologists to understand their workflows and translate their needs into clear digital experiences.",
        "Owning both the experience and the visual design — user flows, interface design, high-fidelity prototypes, and specs for development." ] },
      { org: "Cookr", role: "Design Intern", years: "Jul. 2022 – Jul. 2023", area: "Consumer & Internal product suite", place: "Hosur, Tamil Nadu", points: [
        "Contributed to the UX and interface design of 5+ digital products, focusing on usability, accessibility, and clear user flows.",
        "Worked with product, development, and marketing teams to translate business requirements into functional digital experiences.",
        "Created interface designs, prototypes, videos and visual assets, iterating on feedback and evolving product requirements." ] }
    ],
    projects: [
      { id: "texgenie", title: "TexGenie", sub: "A Modern ERP System for Home Textiles Manufacturing", date: "Jan. 2024", line: "Designed a framework and application prototype for digital assistance in textile manufacturing.",
        challenge: "The Indian textile sector suffers from fragmented production and communication gaps, leading to critical infrastructure bottlenecks and operational inefficiencies.",
        solution: "Designed a centralized B2B ERP application framework that unifies vendor communications and streamlines multi-tool operations into a single, intuitive platform, replacing fragmented workarounds with clean workflow tracking and consolidated document and inventory management.",
        outcome: "Delivered a stakeholder-approved comprehensive prototype demonstrating how digital intervention can solve “process-driven” industrial problems." },
      { id: "dignity", title: "Dignity First Healthcare", sub: "AIIMS Healthcare Innovation", date: "Nov. 2024", line: "Designed a physical prototype for dignified patient sanitation in collaboration with AIIMS.",
        challenge: "Current “one-size-fits-all” sanitation tools compromise patient dignity and cause severe psychological distress and food refusal. These inefficient methods also expose caregivers and hospital staff to high infection risks.",
        solution: "Conducted user research to understand problems in existing medical sanitation products. Turned these insights into key design goals and iterated on solutions to address patient discomfort, caregiver fatigue, and safety concerns.",
        outcome: "Designed an ergonomically inclusive physical prototype combining key clinical features while removing existing design flaws — a validated healthcare concept focused on patient dignity and strong infection control." }
    ],
    skills: [
      { group: "Design & Research", items: ["User Research", "User Interviews", "Information Architecture", "User Flows", "Journey Mapping", "Wireframing", "Interaction Design", "Prototyping", "Usability Testing"] },
      { group: "Product & Systems", items: ["Complex Workflows", "Enterprise UX", "Workflow Design", "Information Systems", "Design Systems", "Responsive Interfaces"] },
      { group: "Tools", items: ["Figma", "Adobe Suite", "DaVinci Resolve", "HTML", "CSS", "JavaScript"] },
      { group: "Additional", items: ["Unity", "Unreal Engine", "ShapesXR", "AI-assisted Research & Prototyping"] }
    ]
  },

  // Filled in by the other content files
  projects: [],
  caseStudies: {},
  entries: {},
  films: {}
};

/* Bento cards on the UX and XR pages: what the problem was, how I went about it, and two pictures from the work.
   Words come from each project's own page. pics: two images from the project folder. */
SITE.bento = {
  texgenie: { problem: "In large home-textile firms, plans and updates travel by phone call, paper and chat. Orders slow down and mistakes are found late.", how: "Interviews with owners of large home-textile firms, then a desktop for the office, a phone app for the floor, and Genie to write reports and flag delays.", pics: ["floor-looms.webp", "p-home.webp"] },
  dignity: { problem: "Bedridden patients defecate into a bedpan: unergonomic for them, unhygienic for caregivers, with only a curtain for privacy.", how: "A double-diamond process: a field visit and interviews at AIIMS Jodhpur, affinity mapping, a persona, SCAMPER and five prototype iterations.", pics: ["aiims.webp", "affinity-wall.webp"] },
  shoetime: { problem: "No single platform has every brand, and without trying the shoe on, people doubt the fit and the quality.", how: "A survey of 220+ people, 15+ interviews, a stakeholder study and a morphological matrix, ending in a high-fidelity multi-brand store.", pics: ["hero.webp", "persona-photo.webp"] },
  "gpay-wrist": { problem: "Paying by UPI still means taking out your phone.", how: "A watch app that pays through your UPI ID over NFC, pays contacts and switches bank accounts, using the hardware the watch already has.", pics: ["watch.webp", "w-01.webp"] },
  internshala: { problem: "Finding an internship that fits is hard: buggy filters, unpaid listings crowd the feed, and fraudulent companies slip through.", how: "A SWOT, competitor analysis, a student survey and two personas, then a new information architecture, a design system and a prototype.", pics: ["ia.webp", "n-browse.webp"] },
  "atelier-xr": { problem: "Home textiles are chosen from swatches and photos, but colour, drape and scale only make sense in the room they're for.", how: "A mixed-reality studio that places curtains and linens in your own space, at true scale and in your own light.", pics: [] },
  "immerse-editor-pro": { problem: "Immersive films are made with flat tools. Decisions happen on a distorted frame, across five or six apps.", how: "Interviews with 16 people across 7 teams, an evaluation of 7 tools, six design principles, then one system across desktop and VR.", pics: ["edit.webp", "vr-grade.webp"] },
  "reven-vr": { problem: "Most VR games are slow puzzles or casual play. Raw, adrenaline-fuelled action is still rare.", how: "A story-led level in an eerie amusement park, hand-tracked melee weapons, enemies that surround you, and haptics on every hit.", pics: ["storyboard.webp", "gate.webp"] },
  "who-vr": { problem: "Most VR films use a single shot. Does montage, one of cinema's basic tools, survive in 360°?", how: "Effects first, then a story around them: a script, a 360° wireframe for every scene, test shoots and a 12-day production.", pics: ["bts-rig.webp", "post-match.webp"] },
  uxplore: { problem: "Beginners read about the laws of UX instead of experiencing them, so they struggle to apply them.", how: "A tablet course with a spatial mode that puts each lesson in your room and a 2D mode for the analytical laws, built with SAM.", pics: ["hick.webp", "ipad.webp"] }
};

/* The small squares of each project's thumbnail, in order: top right, middle right, then the bottom row left to right.
   File names from the project's image folder. Fewer than five? The rest are close-ups cropped from the cover. */
// Thumbnail tiles per project: [a screen, a telling detail, the process], '*' means fill the tile
SITE.thumbPics = {
  "texgenie": ["p-money.webp", "floor-looms.webp*", "d-money.webp"],
  "immerse-editor-pro": ["graphics-panels.webp", "console.webp", "colour.webp"],
  "who-vr": ["poster.webp", "bts-rig.webp*", "timeline-board.webp"],
  "reven-vr": ["ui.webp", "gate.webp*", "storyboard.webp"],
  "reading-room": ["switch.webp", "desk.webp*", "env-lake.webp"],
  "3d-visualization": ["acrylic-1.webp", "render-bend.webp", "studio-wall.webp"],
  "shoetime": ["persona-photo.webp", "thumb-card.webp*", "hero.webp"],
  "internshala": ["n-home.webp", "thumb-card.webp*", "ss-icons.webp"],
  "jiosaavn": ["phones.webp", null, "section.webp"],
  "dignity": ["brain-dump.webp", "final.webp", "departments.webp"],
  "savoury-skies": ["board.webp", null, null],
  "native-packaging": ["box-side.webp", "sticker-kids.webp", "wrap-1-h.webp"],
  "gpay-wrist": ["w-01.webp", "watch.webp", "w-02.webp"],
  "akai-tsuki": ["concept-torii.webp*", "wordmark.webp", "board-storm.webp"],
  "rasta-la-vista": ["render.webp*", "t-ferry.webp", "map-final.webp"],
  "shape-chase": ["illo.webp", "ideas.webp", "sketches.webp"],
  "fredrick-runs": ["level-1.webp*", "sprite-run.png", "wire-city.webp"],
  "namma-metro": ["map-mid.webp", null, "map-before.webp"],
  "uxplore": ["ipad.webp", "fitts.webp", "journey.webp"],
  "graphic-design-days": ["poster-krrish.webp", "typophile-11.webp", "road-signs.webp"],
  "geometrica": ["card-front.webp", "answers-shapes.webp", "board-3d.webp"],
  "green-grocer": ["s-home.webp", "logo.webp", "rickshaw-road.webp"],
  "evoke": ["concept-sheet.webp", "model.webp*", "moodboard.webp"],
  "classhour": ["magnetic.webp", "eye.webp", "refraction.webp"],
  "youtube-redesign": ["playlist.webp", "wellbeing.webp", "new-feature.webp"],
  "conversational-ux": ["replika.webp", null, "journey.webp"],
  "smart-device": ["renders.webp", null, null],
  "kalviexpert": ["mobile.webp", null, null]
};
// Projects whose first tile is an upright screen get a tall slot for it
SITE.thumbTall = ["texgenie", "who-vr", "3d-visualization", "shoetime", "internshala", "dignity", "savoury-skies", "native-packaging", "gpay-wrist", "graphic-design-days", "green-grocer", "kalviexpert"];
// Colours taken from each cover, shown as a swatch tile where a project has no picture for that slot
SITE.thumbPal = {
  "texgenie": ["#05468D", "#F1F3F4", "#3169A6", "#AEBECB", "#738293"],
  "immerse-editor-pro": ["#2D2E32", "#1A1516", "#421B0C", "#707175", "#ABCCDB"],
  "atelier-xr": ["#ED690E", "#2B44C8", "#F1D2D2", "#E5CDDF", "#E9B150"],
  "who-vr": ["#96B9D9", "#888277", "#AF9B78", "#628FB6", "#61605D"],
  "reven-vr": ["#090808", "#151312", "#1F2323", "#483836", "#AB311B"],
  "reading-room": ["#3E3A35", "#141210", "#695F52", "#AD834D", "#E0DACE"],
  "3d-visualization": ["#C9B32C", "#EAD342", "#A58D1C", "#7C6518", "#31260D"],
  "shoetime": ["#120E0B", "#EDEAE6", "#29241F", "#635851", "#A1A2A4"],
  "internshala": ["#587BA9", "#6B93CA", "#435874", "#171F29", "#DFE0E0"],
  "jiosaavn": ["#010101", "#EDEEED", "#22282A", "#455F5C", "#97ABA4"],
  "dignity": ["#FEFEFC", "#BAC8C8", "#94918D", "#E9ECE4", "#363133"],
  "cookr": ["#FEFEFD", "#E6E2D4", "#F3C50C", "#BBB092", "#565851"],
  "savoury-skies": ["#259FA7", "#BCC5C4", "#2B281F", "#937B5C", "#24676A"],
  "kalviexpert": ["#ECF3F5", "#FAFCFE", "#F3F8FD", "#AEC0C5", "#399588"],
  "native-packaging": ["#E8E1D8", "#B4956B", "#7E5B4A", "#CBC0B4", "#EBE4DC"],
  "gpay-wrist": ["#FDFEFE", "#EFF2F5", "#D3D8E1", "#494C5A", "#92A1BF"],
  "akai-tsuki": ["#2F0916", "#BB1908", "#990F06", "#5F0A08", "#F51507"],
  "rasta-la-vista": ["#010101", "#95927B", "#C1C5CB", "#282727", "#625F52"],
  "shape-chase": ["#BDB6A3", "#191B1B", "#59626A", "#3B434B", "#908E84"],
  "fredrick-runs": ["#1B1A24", "#372E3A", "#63395D", "#A15A81", "#D1A0B6"],
  "namma-metro": ["#FDFDFE", "#F1F1F2", "#DFDBD2", "#B7BCB6", "#7B851F"],
  "space-plan": ["#DCF0F1", "#B4D2BF", "#FAF5EB", "#8A8D80", "#F3E57A"],
  "smart-device": ["#66554A", "#BA895D", "#B2BBBF", "#F0F3F2", "#397BBD"],
  "uxplore": ["#C5A692", "#AB886E", "#E1D8CF", "#95673E", "#56463B"],
  "graphic-design-days": ["#DFC9B2", "#8C4B10", "#CD9C63", "#B37B41", "#6E350B"],
  "geometrica": ["#F0D8A9", "#D7CC91", "#CFAB6A", "#B3CAAF", "#FDFCFA"],
  "green-grocer": ["#020303", "#444742", "#1B241F", "#BDC0BF", "#787D76"],
  "youtube-redesign": ["#1D1D1F", "#060606", "#383236", "#9D9D9D", "#595359"],
  "conversational-ux": ["#7D8BEF", "#0B0E10", "#28292A", "#112B3A", "#46474E"],
  "evoke": ["#FEFEFE", "#443F3B", "#7E7973", "#ABABA7", "#CAD0D4"],
  "classhour": ["#C59FFB", "#D6BCFA", "#FBF9FC", "#AB78F8", "#ADAE7D"]
};
