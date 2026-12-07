/* Case study: shoetime. Redrawn in v54 as an illustrated store: every shoe on the page and in the
   fourteen screens is drawn from one set (STSHOE in app.js). The screens live in one sprite sheet,
   assets/img/projects/shoetime/screens.webp (7 × 2 screens of 720 × 1560).
   Blocks used here: stvenn, stlace, stmarket, stsurvey, stpersona, sttrio, stinsight, streq, stds,
   story, stannot, stflows, stwall, sttrace, words, causes. */
SITE.caseStudies["shoetime"] = (() => {
  const SHEET = "assets/img/projects/shoetime/screens.webp";
  const order = ["welcome", "fit", "home", "explore", "monsoon", "results", "filter", "product", "material", "proof", "bag", "saved", "learn", "track"];
  const names = { welcome: "Welcome", fit: "My fit", home: "Home", explore: "Explore", monsoon: "Monsoon collection", results: "Office results", filter: "Filters", product: "Product", material: "Up close", proof: "Proof of authenticity", bag: "Bag and combo", saved: "Saved", learn: "Shoe school", track: "Delivery" };
  const scr = (k) => { const i = order.indexOf(k); return `${SHEET}#s=${(i % 7) * 720},${Math.floor(i / 7) * 1560},720,1560,5040,3120`; };
  const S = (k) => ({ img: scr(k), l: names[k] });
  const screens = Object.fromEntries(order.map((k) => [k, S(k)]));

  return {
    style: "steps",
    phases: ["Research", "Define", "Design", "Validate"],
    headline: "Shoes you can trust from a screen.",
    subhead: "A new-age footwear store: every brand in one place, collections that follow the year, your size worked out once, and proof on every pair.",
    tldr: [
      { label: "Problem", text: "There's no single store with every brand, so finding genuine options, variety and offers is hard. Without touching or trying the shoe, people doubt the fit and the quality, and it spoils the purchase." },
      { label: "Approach", text: "Secondary research on India's footwear market, a survey of 220+ people, 15+ interviews, a stakeholder study, a morphological matrix and stakeholder validation, reviewed by faculty from IISc Bengaluru." },
      { label: "Outcome", text: "Eight requirements, four that mattered most, and a store of fourteen screens built around one idea: trust, before range." }
    ],
    numbers: [ { n: "220", l: "people surveyed" }, { n: "15", l: "interviews" }, { n: "8", l: "requirements" }, { n: "14", l: "screens" } ],
    highlights: [
      "Only 40% trusted that product photos matched the shoe.",
      "77% buy shoes just once a year, so each purchase has to be right.",
      "Your size is worked out once, then matched to every brand.",
      "Every listing shows what was checked to prove it's genuine."
    ],
    sections: [
      { key: "overview-s", phase: 0, kicker: "Overview", title: "Between what people want, what works and what pays.", paras: [
        "ShoeTime is a concept for an online shoe store that sits where three things meet: what shoppers want, what can be built, and what keeps a store in business. Every brand in one place, collections that change with the seasons and the culture, sizing you can trust, and proof that every pair is genuine."
      ], quote: "",
        blocks: [
          { type: "stvenn", title: "Where ShoeTime sits", core: "ShoeTime", items: [
            { k: "Desirable", t: "What shoppers want", d: "Every brand in one place, a size that fits the first time, and proof that the pair is real." },
            { k: "Feasible", t: "What can be built", d: "Brand catalogues, size charts and seller checks already exist. The store joins them up." },
            { k: "Viable", t: "What pays", d: "Collections that move with the year, and combo offers that turn one pair into two." } ] },
          { type: "stlace", title: "How the project ran", items: [
            { title: "Primary research", notes: ["Survey", "Interviews"] },
            { title: "Secondary research", notes: ["Market study", "Competitors"] },
            { title: "Stakeholder study", notes: ["Mapping and journeys"] },
            { title: "Problem statement", notes: ["Two revisions"] },
            { title: "Morphological matrix", notes: ["Concept options"] },
            { title: "Concept", notes: ["Four requirements chosen"] },
            { title: "Validation", notes: ["Stakeholder review"] } ] }
        ] },

      { key: "secondary-s", phase: 0, act: { n: "01", kind: "research", word: "Who buys shoes, and how.", line: "A crowded market, 220 shoppers and 15 conversations." }, kicker: "Secondary research", title: "A fast-growing market, and a crowded one.", paras: [
        "India's footwear market is growing quickly, and online is a big part of it. It's also crowded: marketplaces compete on range and price, and the big shoe brands sell from their own shops. Demand moves with culture, seasons and fashion, so it's hard to forecast."
      ], quote: "",
        blocks: [
          { type: "stmarket", title: "The market, and who sells in it",
            big: [ { n: "$45.5B", l: "Indian footwear market, projected by 2032" }, { n: "12.4%", l: "growth a year, 2023 to 2032" }, { n: "26.1%", l: "of India's fashion e-commerce is footwear" } ],
            shelf: "Who shoppers buy from today",
            players: [
              { n: "Ajio", k: "Online", d: "Leads online footwear, with a wide range of brands.", c: "#121216" },
              { n: "Flipkart", k: "Marketplace", d: "Huge range and fast delivery.", c: "#2B59C3" },
              { n: "Amazon", k: "Marketplace", d: "Competitive prices, any brand.", c: "#FFC53D" },
              { n: "Bata", k: "Own stores", d: "Affordable and durable, online and offline.", c: "#C8102E" },
              { n: "Liberty", k: "Own stores", d: "Traditional craft with modern designs.", c: "#1E7A4C" },
              { n: "Metro", k: "Own stores", d: "Several brands, growing online.", c: "#FF5A1F" } ],
            trendsLabel: "Trends shaping the market",
            trends: [
              { k: "athleisure", t: "The athleisure boom", d: "Sneakers became everyday wear: one pair for college, the gym and going out.", shoe: "runner", cw: "sky", bg: "#E9EEF8" },
              { k: "custom", t: "Made to your taste", d: "Shoppers want to choose colours and details, and brands are starting to offer it.", shoe: "court", cw: "chalk", bg: "#FFE6DA" },
              { k: "social", t: "Seen on a screen", d: "Instagram, films and celebrities decide what's in demand this month.", shoe: "high", cw: "festive", bg: "#F5E6C8" } ] }
        ] },

      { key: "survey", phase: 0, kicker: "Primary research", title: "What 220 shoppers told us.", paras: [
        "To understand how people really shop for shoes online, we surveyed more than 220 people across age groups and shopping habits, and interviewed more than 15. The survey showed what people buy, how often, what they spend, where they shop, and where online shopping lets them down."
      ], quote: "",
        blocks: [
          { type: "stsurvey", title: "The survey, drawn", caption: "ShoeTime survey, 220 responses (215 for the photo question). More than one answer allowed for the type of shoe.", cards: [
            { k: "buy", t: "What they buy most", note: "Share of people who buy each type often.", rows: [ ["Sport shoes", 41.8, "runner", "blaze"], ["Sandals", 37.7, "slide", "lilac"], ["Sneakers", 36.8, "court", "chalk"], ["Slippers", 31.8, "slide", "sand"], ["Boots", 15.5, "boot", "tan"] ] },
            { k: "often", t: "How often they buy", n: "77.3%", l: "buy shoes once a year. Every purchase has to be right." },
            { k: "spend", t: "What they spend on a pair", rows: [ ["₹500 – 1,000", 50.5], ["₹1,000 – 2,000", 27.3], ["₹2,000 – 5,000", 15.9] ] },
            { k: "where", t: "Where they shop", l: "Nearly half use both, so trust has to work online the way it does in a shop.", rows: [ ["Both", 49.5, "layers"], ["In stores", 35.5, "store"], ["Online", 15, "phone"] ] },
            { k: "photos", t: "Do photos match the shoe that arrives?", rows: [ ["Yes", 40], ["Not sure", 45.6], ["No", 14.4] ] },
            { k: "bulk", t: "Buying more than one pair", n: "86.4%", l: "have never bought in bulk. Design for one buyer; offer combos as a bonus." } ] },
          { type: "words", text: "Most people buy shoes once a year, so *every purchase has to be right*." }
        ] },

      { key: "persona", phase: 0, kicker: "Persona", title: "Stand out, and survive hostel life.", paras: [
        "Shashank brings the survey to life. Shoes are part of how he dresses, not just something to wear, and the trust problems in the survey are his problems: sizes that change between brands, photos that don't match, and no one place that has everything."
      ], quote: "",
        blocks: [
          { type: "stpersona", p: {
            name: "Shashank", where: "22 · Bengaluru", img: "assets/img/projects/shoetime/persona-photo.webp", alt: "Shashank, the ShoeTime persona: a young man with a beard in a dark jacket and printed T-shirt",
            stickers: ["Engineering student", "₹1,000 – 2,000 a pair"],
            meta: "Persona · fashion enthusiast, regular online shopper",
            quote: "I want my shoes to stand out, but they also need to survive hostel life and bike rides.",
            bio: "A second-year engineering student who balances classes with an active social life. He follows Instagram trends and what his friends wear, and he hunts for new drops without wanting to spend hours searching.",
            weekLabel: "A week in his shoes",
            week: [ { t: "Classes", d: "Clean, easy to wear", shoe: "court", cw: "chalk" }, { t: "Bike rides", d: "Grip and a toe cap", shoe: "high", cw: "ink" }, { t: "Hostel", d: "Slides, always", shoe: "slide", cw: "lilac" }, { t: "Weekends", d: "The pair that stands out", shoe: "runner", cw: "blaze" } ],
            groups: [
              { title: "Goals and needs", points: ["Trendy, durable shoes for college and casual looks", "Good deals within a student budget", "New brands and drops without hours of searching"] },
              { title: "Frustrations", points: ["Sizing that changes between brands", "Photos that don't match, unclear materials", "No single place with every style and brand", "Little idea which shoes suit college life, or how to care for them"] } ] } }
        ] },

      { key: "stakeholders", phase: 1, kicker: "Stakeholder study", title: "Everyone with a stake in the shoe.", paras: [
        "We mapped the roles and relationships of everyone in online footwear, so that the design would serve the market as well as the shopper."
      ], quote: "",
        blocks: [
          { type: "sttrio", items: [
            { k: "Primary", scene: "shop", title: "Shoppers", who: ["Students", "Athletes", "Professionals", "Enthusiasts"], text: "They drive the trends, and they suffer most from poor sizing, unclear photos and the lack of one store with every brand." },
            { k: "Secondary", scene: "store", title: "Retailers and staff", who: ["Retailers", "Wholesalers", "Warehouse", "Delivery", "Support"], text: "Clear listings and tidy catalogues mean fewer confused customers, more accurate orders and fewer returns." },
            { k: "Tertiary", scene: "gov", title: "Government and economy", who: ["Regulators", "Small businesses", "Local jobs"], text: "A growing online footwear market brings tax revenue and more work, for small makers in cities and villages alike." } ] }
        ] },

      { key: "requirements", phase: 1, act: { n: "02", kind: "problem", word: "Trust is missing.", line: "People doubt the fit, the photos and whether the pair is genuine, and they buy only once a year.", from: "Survey, persona, stakeholders" }, kicker: "Requirements", title: "Eight requirements, four that mattered most.", paras: [
        "Survey, interviews, persona and stakeholder map turned into eight requirements. Four of them carried the most weight, and every screen traces back to at least one of them."
      ], quote: "",
        blocks: [
          { type: "stinsight", title: "From insight to requirement", rows: [
            ["People trust variety and value", "Every brand in one place, with clear prices and combo deals", "tag"],
            ["Size mismatches spoil the purchase", "Size guides in every format, matched to your own foot", "ruler"],
            ["Trends decide what people buy", "Collections by season, film, sport and festival", "film"],
            ["Brand listings online aren't trusted", "Proof of authenticity and close-ups of the material", "shield"] ] },
          { type: "streq", title: "The eight, and the four we chose", stamp: "Chosen", caption: "The four chosen requirements shaped the main screens. The other four fill in around them.", items: [
            { r: "1", t: "Trend-based discovery", d: "Shoes by climate, season and trend: films, sport, festivals.", ic: "film", chosen: 1 },
            { r: "2", t: "Size and fit clarity", d: "Size guides in several formats, with visual cues and measurements.", ic: "ruler" },
            { r: "3", t: "Material up close", d: "Close-ups, 360° views and material details, in place of touch.", ic: "cam", chosen: 1 },
            { r: "4", t: "Value offers", d: "Combo deals, value-based sorting and clear categories.", ic: "tag", chosen: 1 },
            { r: "5", t: "Every brand", d: "Every brand's models in one place, with accurate data.", ic: "grid" },
            { r: "6", t: "Proof it's genuine", d: "A proof check and badge on every product.", ic: "shield", chosen: 1 },
            { r: "7", t: "Shoe school", d: "Short guides on shoe types, uses and care.", ic: "book" },
            { r: "8", t: "Personal filters", d: "Sort by occasion, trend or use to cut search fatigue.", ic: "sliders" } ] }
        ] },

      { key: "system", phase: 2, act: { n: "03", kind: "solution", word: "A store you can trust.", line: "Collections that follow the year, your size worked out once, and proof on every pair.", from: "Four requirements" }, kicker: "Design system", title: "A store that looks like a sneaker drop.", paras: [
        "The 2023 prototype used product photos from real brands. For the portfolio I rebuilt every screen around a set of illustrated shoes instead: the same drawings appear as products, collection covers, stickers and empty states, so the store has one voice and no borrowed imagery.",
        "Bold condensed titles for the moments that should feel like a drop; Poppins for everything you read and tap; one hot orange that only ever means an action or a deal."
      ], quote: "",
        blocks: [
          { type: "stds", title: "The ShoeTime system",
            wm: "Two weights of one word, with the time in orange.",
            colours: [ ["#121216", "Ink", "Text, primary buttons"], ["#F4F2EC", "Paper", "Background"], ["#FF5A1F", "Blaze", "Actions and deals"], ["#1E9E5A", "Verified", "Proof, only"], ["#2F3A48", "Monsoon", "Collection colour"] ],
            shoesLabel: "The shoe set", shoes: "Seven shapes, drawn once in code, in any colourway. They stand in for brand photos everywhere.",
            set: [ ["runner", "blaze", "Runner"], ["high", "ink", "High-top"], ["court", "chalk", "Court"], ["trail", "olive", "Trail"], ["boot", "rain", "Boot"], ["derby", "tan", "Derby"], ["slide", "lilac", "Slide"] ],
            tab: "A plain tab bar, labels always on. My fit sits in the middle, because size is the reason people come back." }
        ] },

      { key: "design-s", phase: 2, kicker: "Designing the solution", title: "What a shoe store people trust looks like.", paras: [
        "Each of the four requirements became something you can see on screen: collections that follow the year, your size worked out once and matched to every brand, close-ups that describe how a shoe feels, and a proof page behind every verified badge. Scroll through the main screens below."
      ], quote: "",
        blocks: [
          { type: "story", layout: "center", device: "phone", title: "The app, screen by screen", steps: [
            { label: "Home", title: "The season comes first.", points: ["The collection that matters now", "Shop by occasion", "Trending, in your size only"], text: "Home opens on what's relevant this month, like a monsoon drop that's waterproof and grippy, then the occasions people shop for, then what's trending in the shopper's own size.", img: scr("home") },
            { label: "Explore", title: "Shop by season, film and festival.", points: ["Collections that change through the year", "Cinema, cricket, Diwali, hostel life"], text: "Requirement one. A shopper who buys once a year finds something new each time, and the store can push the lines it wants to sell.", img: scr("explore") },
            { label: "Product", title: "Everything you'd check in a shop.", points: ["Drag to turn the shoe", "Size in UK, EU or cm", "How this model runs for you"], text: "Requirement three. The size row already knows your fit, and a note says how this model runs: most people with your foot picked half a size up.", img: scr("product") },
            { label: "Up close", title: "How it feels, in words.", points: ["Zoom into the material", "Cushion, breathability, grip"], text: "Touch can't travel through a screen, so the close-up names each part and rates how the shoe feels, in plain words and simple bars.", img: scr("material") },
            { label: "Proof", title: "A badge with a page behind it.", points: ["Where it was bought", "Batch code, photos of this pair", "Refund if it isn't genuine"], text: "Requirement six. Tapping Verified shows exactly what was checked, so the badge means something.", img: scr("proof") },
            { label: "My fit", title: "Your size, once.", points: ["Measure heel to toe", "Matched to every brand", "Free exchange if it's wrong"], text: "The biggest reason people distrust online shoe shopping is size. Measure once, and every brand's size row starts from your fit.", img: scr("fit") },
            { label: "Bag", title: "Two pairs, a better deal.", points: ["Combo applied automatically", "Sizes checked against your fit"], text: "Requirement four. Combos appear where they make sense, and the bag checks both sizes before you pay.", img: scr("bag") },
            { label: "Saved", title: "Wait for the right price.", points: ["Price drops in your size", "Back in stock alerts"], text: "Saved pairs watch their own price and stock in your size, so the once-a-year purchase feels like a good deal.", img: scr("saved") } ] },
          { type: "stannot", title: "One screen, four requirements", img: scr("product"), alt: "The ShoeTime product page for the Volt Runner 2", notes: [
            { side: "l", x: 18, y: 14, r: "R3", t: "Turn it, then zoom in", d: "A 360° view and a material close-up stand in for holding the shoe." },
            { side: "l", x: 30, y: 62, r: "R2", t: "Sizes in every format", d: "UK, EU or centimetres, with sold-out sizes shown, not hidden." },
            { side: "l", x: 10, y: 94, r: "R4", t: "Deals one tap away", d: "The tag opens the combos this pair belongs to." },
            { side: "r", x: 84, y: 14, r: "R6", t: "Verified, with proof", d: "The badge opens the checks behind it." },
            { side: "r", x: 40, y: 49, r: "R5", t: "Every colourway together", d: "All of a model's colours in one place, as the brand lists them." },
            { side: "r", x: 22, y: 70, r: "R2", t: "How this model runs", d: "Compared with the shoes you already own." } ] }
        ] },

      { key: "flows", phase: 2, kicker: "Journeys", title: "Find it, trust it, get it right.", paras: [
        "The screens group into three journeys. The first is about discovery; the second answers the doubts the survey found; the third makes sure the pair that arrives is the right one."
      ], quote: "",
        blocks: [
          { type: "stflows", flows: [
            { t: "Find it", d: "From a season to a shortlist in three taps.", c: "#E9EEF8", screens: [S("explore"), S("monsoon"), S("results"), S("filter")] },
            { t: "Trust it", d: "Every doubt from the survey, answered on the page.", c: "#FFE6DA", screens: [S("product"), S("material"), S("proof")] },
            { t: "Get it right", d: "Your size, a better deal, and a door-step try-on.", c: "#E2F4EA", screens: [S("fit"), S("bag"), S("track")] } ] },
          { type: "stwall", title: "All fourteen screens", caption: "Welcome, fit profile, home, explore, a collection, results, filters, product, close-up, proof, bag, saved, shoe school and delivery.", items: order.map(S) }
        ] },

      { key: "conclusion", phase: 3, kicker: "Conclusion", title: "Trust is the product.", paras: [
        "Why it was done: online shoe shopping in India was split across brand sites and marketplaces, and people didn't trust what they saw. They doubted the fit, the photos and whether the pair was genuine, and because most people buy shoes once a year, a bad purchase stings.",
        "How it was solved: by designing around confidence rather than catalogue size. Collections that change with the year, a size worked out once and matched to every brand, close-ups that describe how a shoe feels, a proof page behind every badge, and offers that reward buying more than one.",
        "How it ended: as a prototype of a multi-brand store, reviewed by faculty from IISc Bengaluru and validated with stakeholders, now redrawn as fourteen screens around one illustrated shoe set."
      ], quote: "",
        blocks: [
          { type: "sttrace", title: "Every requirement, on a screen", screens, caption: "Each requirement and the screens that answer it. The four chosen ones are highlighted.", rows: [
            { r: "1", t: "Trend-based discovery", chosen: 1, screens: ["home", "explore", "monsoon"] },
            { r: "2", t: "Size and fit clarity", screens: ["fit", "product", "filter", "bag"] },
            { r: "3", t: "Material up close", chosen: 1, screens: ["product", "material"] },
            { r: "4", t: "Value offers", chosen: 1, screens: ["results", "bag", "saved"] },
            { r: "5", t: "Every brand", screens: ["welcome", "home", "results"] },
            { r: "6", t: "Proof it's genuine", chosen: 1, screens: ["proof", "filter", "track"] },
            { r: "7", t: "Shoe school", screens: ["learn"] },
            { r: "8", t: "Personal filters", screens: ["filter", "results"] } ] },
          { type: "causes", title: "What made it hard", items: [
            { title: "Sizes don't agree", text: "Every brand sizes differently, so a single size chart isn't enough. The answer had to start from the shopper's own foot." },
            { title: "A screen can't be touched", text: "Material and comfort are felt, not seen. Close-ups, plain words and simple ratings had to do that job." },
            { title: "Proof is hard to show", text: "A badge only means something if it's earned. That's why every badge opens the checks behind it." }
          ] }
        ] }
    ]
  };
})();
