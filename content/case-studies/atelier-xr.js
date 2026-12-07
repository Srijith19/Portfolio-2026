/* Case study: atelier-xr. Section blocks: text, images, screens, chips, causes, voices,
   insights, hmw, scamper, stats, table, split, credits, annot, gest, flowmap, timeline. See README.md.
   The hero is the prototype film (heroFilm). The gesture deck plays one file, cut into chapters by from/to. */
SITE.caseStudies["atelier-xr"] = {
  style: "rail",
  headline: "Imagine, visualise, transform.",
  subhead: "A mixed-reality studio for designing and visualising home textiles. Curtains, bedsheets and tablecloths go up in your own room, at true size, before you buy.",
  heroOff: { src: "assets/video/atelier/film.mp4", label: "Watch the prototype", caption: "The prototype, filmed through the headset: sign in, open the studio on your palm, then hang, recolour, copy and capture curtains on a real wall." },
  tldr: [
    { label: "Problem", text: "Home textiles are chosen from swatches and photos, but colour, drape and scale only make sense in the room they're for." },
    { label: "Approach", text: "Desk research, interviews and home visits, then a mixed-reality studio driven by hand gestures, prototyped and filmed in a real room." },
    { label: "Outcome", text: "A working flow from first sign-in to a captured room: palm-up menu, swipe to restyle, grab to copy, pinch to capture." }
  ],
  highlights: [],
  sections: [
    { key: "overview", kicker: "Overview", nav: "Overview", title: "A design studio that lives in your room.", show: [
        { type: "words", text: "Design your own living space in mixed reality: *colours, patterns and materials, tried in real time*, where they'll actually hang." }
], paras: [
      "Atelier XR blends immersive visualisation with design education. Instead of guessing from a swatch, you experiment with colour, pattern and material on your own walls, windows and beds, and learn what works as you go. Home-décor shopping becomes something you do, not something you imagine."
    ], quote: "",
      blocks: [
        { type: "bleed", tone: "rounded", src: "assets/img/projects/atelier-xr/sheet.webp#s=0,0,1920,1068,1920,4429", alt: "The Atelier XR studio panel floating in a living room, with notes on layer controls, the menu bar and undo and redo", label: "High-fidelity screen" }
      ] },

    { key: "landscape", kicker: "The existing scenario", nav: "Scenario", title: "The field already knew where it hurt.", paras: [
      "Home textiles have a stubborn returns problem, and most of it traces back to one moment: the shopper couldn't see how the fabric would look at home. Retail research kept arriving at the same wish, a way to preview textiles in your own space, and stores that added mixed-reality previews were seeing people buy with more confidence.",
      "Two research threads shaped the build. MIT's 3DKnITS work on how knitted fabric stretches and moves informed the logic for how a curtain should fall. Work on material realism showed that trust depends on texture, which led to physically based rendering so silk, linen and velvet read differently as the light changes."
    ], quote: "",
      blocks: [
        { type: "causes", title: "Three rules for mixed reality in a shop", items: [
          { title: "Spatial anchoring", text: "A virtual curtain has to sit on the real window and a bedsheet on the real bed, lined up with the room's own geometry." },
          { title: "Context-aware light", text: "The fabric is lit by the room it's in, sampled from the surroundings, so colour reads the way it will at home." },
          { title: "Minimal cognitive load", text: "Picking patterns from a grid beat dragging sliders in testing, so choices are laid out to tap rather than tuned." }
        ] }
      ] },

    { key: "problem", kicker: "The problem", nav: "Problem", title: "Picked from a swatch. Lived with in the room.", paras: [
      "Small samples, printed catalogues and guesswork are still how most textiles get chosen. Shops can't show their whole range without holding stock of it, and shoppers can't see how a fabric will look across a full window, in their own evening light, next to everything else in the room. Online photos make it worse: colour, texture and drape rarely survive the screen.",
      "So the question became: how might people explore, try and customise home textiles in the room they're for, before they spend?"
    ], quote: "",
      blocks: [
      ] },

    { key: "users", kicker: "Understanding real users", nav: "Users", title: "Colour that didn't match. Drape nobody could judge.", paras: [
      "I ran one-to-one interviews, in-home contextual inquiries and task-based tests with people who had all bought home textiles online, across a mix of ages and households. At home, they tried redecorating the usual way, with swatches and online catalogues, while I watched."
    ], quote: "",
      blocks: [
        { type: "insights", items: [
          "The colour that arrived wasn't the colour on the screen. It was the most common complaint, and the one people remembered longest.",
          "Nobody could judge drape or texture from a still photo, so a fabric that looked right flat often disappointed once it was hung.",
          "Carts were abandoned at the last step: people couldn't picture the piece in their own room, so they didn't commit.",
          "Too many options with too little context. Shoppers wanted fewer, better choices, shown where they would live."
        ] },
        { type: "personas", title: "Who it's for", items: [
          { name: "Nimisha", img: "assets/img/projects/atelier-xr/sheet.webp#s=1322,3604,490,816,1920,4429", role: "Homemaker and interior enthusiast", meta: "30 · Homemaker and interior enthusiast · Comfortable with phones and online shopping",
            bio: "Since moving into a new apartment she's wanted the right blend of colour and texture, but online textiles keep arriving in the wrong shade, and returns eat her time. She'd rather see a fabric in her own space before paying for it.",
            quote: "With two young kids at home, visiting multiple stores is very inconvenient.",
            groups: [
              { title: "Goals", points: ["Style her home without store visits", "Try patterns and colours before buying", "Match textiles to the furniture and walls she already has"] },
              { title: "Frustrations", points: ["Can't picture a fabric in her space", "Returns when it doesn't match", "Too many options online"] },
              { title: "What helps", points: ["Place textiles in her own room", "Fewer surprises, fewer returns", "Learn what works while she plays"] }
            ] }
        ] },
        { type: "table", title: "Who else has a stake", cols: ["Who", "What they do with it", "Interest", "Influence", "What they need"], rows: [
          ["Shoppers: homeowners and renters", "Preview textiles in their own space", "High", "High", "Accurate visuals, easy handling, a true feel for the material"],
          ["Retailers", "Sell textiles online and in stores", "High", "High", "Fewer returns, a better shopping experience, more sales"],
          ["Salespeople", "Recommend and demo products with it", "Medium", "Medium", "A quick demo, engaged customers, fewer manual errors"],
          ["Textile brands", "Own the product and the integration", "High", "High", "Return on investment, an edge in the market, fit with the brand"]
        ] }
      ] },

    { key: "concept", show: [
        { type: "words", text: "Vision: let anyone *design their own space in mixed reality*, and choose home textiles with confidence instead of hope." }
      ],
      kicker: "The concept", nav: "Concept", title: "Three moves: imagine, visualise, transform.", paras: [
      "The studio is built around the three verbs in its name. Each is a mode you can step back into at any time, and all of them happen in the room itself."
    ], quote: "",
      blocks: [
        { type: "causes", items: [
          { title: "Imagine", text: "Explore designs: browse fabrics, change colourways and patterns, or bring in a pattern of your own." },
          { title: "Visualise", text: "See it in place: textiles are hung, draped or spread at true size, resized to fit the window or bed, and lit for day, evening or lamplight." },
          { title: "Transform", text: "Decide with confidence: compare options side by side, save the room as you styled it and buy straight from the brand." }
        ] },
        { type: "caps", title: "What the studio can do", lede: "Five capabilities make up the platform. Together they turn a headset into a fitting room for the home.", items: [
          { title: "Real-time textile placement", src: "assets/img/projects/atelier-xr/sheet.webp#s=0,3604,1320,825,1920,4429", text: "Point the headset at the room and curtains, bedsheets or tablecloths appear in place, at true size.", points: ["Change texture, colour and pattern live", "See how sheer white curtains brighten a room", "Check a bold bedsheet against the real furniture"] },
          { title: "Dynamic adjustments", scene: "hang", text: "Fit each textile to the real window or bed, then try different ways of hanging it.", points: ["Resize to window and furniture dimensions", "Fold, layer or tie back curtains"] },
          { title: "Lighting and material", scene: "compare", text: "Judge a fabric in daylight, evening and lamplight, with cotton, silk and velvet each rendered as itself.", points: ["Physically based materials", "Light sampled from the room"] },
          { title: "Pattern customisation", scene: "pick", text: "A built-in design tool to tweak patterns and colours, or bring in a design of your own.", points: ["Colour, pattern and fabric layers", "Your own uploads"] },
          { title: "Purchase integration", scene: "save", text: "Buy straight from partner textile brands, with saved designs and bulk ordering.", points: ["Saved rooms to come back to", "Price, stock and checkout in one place"] }
        ] },
        { type: "table", title: "What each task needed", cols: ["When the user wants to…", "The studio gives them", "So it feels"], rows: [
          ["See textiles in their space", "Room scan, then drag, rotate and scale to place; a toggle for live lighting", "Like the fabric is really there"],
          ["Browse and pick fabrics", "Fabric tabs, search, filters by material, colour and pattern", "Quick and inviting"],
          ["Customise a design", "Colour palette, pattern gallery, texture previews and Apply", "In full control, without fiddling"],
          ["Compare options", "Side-by-side mode, a switch-fabric toggle, opacity for layering", "Sure, without second-guessing"],
          ["Come back later", "My Designs, a grid of saved rooms and one-tap Reapply", "Easy to pick up again"],
          ["Buy", "Price tags on the textiles, add to cart, retailer finder, Buy now", "Safe and simple"]
        ] }
      ] },

    { key: "film", kicker: "See it working", nav: "Film", title: "The concept, working in a real room.", paras: [
      "Filmed through the headset after the concept was settled: sign in, open the studio on your palm, then hang, recolour, copy and capture blinds on a real window. The second film walks through the four gestures."
    ], quote: "",
      blocks: [
        { type: "films2", title: "", items: [
          { src: "assets/video/atelier/film.mp4", poster: "assets/img/projects/atelier-xr/wide.webp", t: "The prototype film", d: "Filmed through the headset: sign in, open the studio on your palm, then hang, recolour, copy and capture curtains on a real wall.", len: "1:26" },
          { src: "assets/video/atelier/gestures.mp4", t: "The gestures", d: "Palm up, swipe, grab and pinch: every action is a movement you'd make anyway.", len: "" } ] }
      ] },

    { key: "flow", kicker: "Task flow", nav: "Flow", title: "From a bare room to a finished order.", paras: [
      "Three ways in, one spine through the middle. Whether you start from an idea, a past design or the catalogue, you end up placing fabric in your room and comparing before you buy. Tap a step to read it."
    ], quote: "",
      blocks: [
        { type: "flowmap", cols: [
          { title: "Start", nodes: [
            { t: "Home", kind: "start", d: "Pick up where you left off, or start a new room." },
            { t: "Inspirations", kind: "page", d: "Rooms and fabrics to start from when you don't know what you want yet." },
            { t: "Saved designs", kind: "page", d: "Past rooms, ready to reapply to a new setup and edit again." }
          ] },
          { title: "See it", nodes: [
            { t: "Scan your room", kind: "vr", d: "The headset maps walls, windows, beds and tables." },
            { t: "Place textiles", kind: "vr", d: "Hang a curtain or spread a sheet on the real surface, at true size." },
            { t: "Customise", kind: "vr", d: "Colour, pattern, fabric and texture, changed in place." }
          ] },
          { title: "Decide", nodes: [
            { t: "Compare", kind: "vr", d: "Two looks in one room, switched in place, in day or evening light." },
            { t: "Final choice", d: "Keep the look you like; capture it to share or come back to." },
            { t: "Browse collections", kind: "page", d: "From the catalogue to a product page, then wishlist or cart." }
          ] },
          { title: "Buy", nodes: [
            { t: "Cart and checkout", d: "Everything you placed, priced." },
            { t: "Review", d: "One last look at what's going into the room." },
            { t: "Retailer and price", d: "Where it's in stock and what it costs." },
            { t: "Secure purchase", d: "Pay and place the order with the brand." }
          ] }
        ] }
      ] },

    { key: "wireframes", kicker: "Storyboard, wireframes, visualisation", nav: "Wireframes", title: "One shopper's afternoon, two layouts, then the real thing.", paras: [
      "The wireframes settled two layouts: the main studio panel, with colours, patterns, fabrics and layer controls around a welcome area and inspirations, and a large preview panel for onboarding. A menu bar and undo and redo sit under both, always in the same place."
    ], quote: "",
      blocks: [
        { type: "strip", title: "User scenario: one shopper's afternoon", caption: "Pencil storyboard of the scenario, from the first search to the order.", items: [
          { src: "assets/img/projects/atelier-xr/sheet.webp#s=0,2439,500,508,1920,4429", cap: "She wants new home textiles to make the house look better." },
          { src: "assets/img/projects/atelier-xr/sheet.webp#s=502,2439,703,516,1920,4429", cap: "She scrolls the shopping sites and apps. Nothing matches what she has in mind." },
          { src: "assets/img/projects/atelier-xr/sheet.webp#s=1207,2439,552,524,1920,4429", cap: "So she tries a mixed-reality studio, to see if anything there is different." },
          { src: "assets/img/projects/atelier-xr/sheet.webp#s=0,2965,551,600,1920,4429", cap: "She tries her favourite colours and patterns, right on the window." },
          { src: "assets/img/projects/atelier-xr/sheet.webp#s=553,2965,762,637,1920,4429", cap: "Switching in place, she finds a colour that suits the room better than her favourite." },
          { src: "assets/img/projects/atelier-xr/sheet.webp#s=1317,2965,424,623,1920,4429", cap: "She places the order, having already seen it up." }
        ] },
        { type: "bleed", tone: "rounded", src: "assets/img/projects/atelier-xr/sheet.webp#s=0,1872,1550,565,1920,4429", alt: "Greyscale wireframes of the studio panel and the preview panel on a yellow background", label: "Wireframes" },
        { type: "bleed", tone: "rounded", src: "assets/img/projects/atelier-xr/sheet.webp#s=0,1070,1458,800,1920,4429", alt: "Three patterned roller blinds placed on a real classroom wall", label: "Pre-visualisation", tags: [ { x: 24, y: 14, t: "Play with colours and patterns" }, { x: 72, y: 14, t: "Real-time experiments, helped by AI" } ], caption: "Pre-visualisation: patterns tried on the real blinds of a classroom wall before the headset build." }
      ] },

    { key: "studio", kicker: "The studio", nav: "Studio", title: "Everything on one panel, held in your palm.", paras: [
      "The main panel opens on your left palm and follows your hand, so it's there when you want it and out of the way when you don't. The room behind it stays visible the whole time."
    ], quote: "",
      blocks: [
        { type: "annot", img: "assets/img/projects/atelier-xr/sheet.webp#s=0,3604,1320,825,1920,4429", alt: "The Atelier XR panel floating over a real room, held on the palm", pins: [
          { x: 14.4, y: 25, t: "Colours", d: "A tap-to-try grid, because grids beat sliders." },
          { x: 14.4, y: 50.3, t: "Patterns", d: "Prints and weaves, previewed as swatches." },
          { x: 31, y: 30.3, t: "Welcome back", d: "Previous rooms beside new collections, to continue or start fresh." },
          { x: 31, y: 53, t: "Inspirations", d: "Real curtains and fabrics to borrow from." },
          { x: 66.5, y: 25, t: "Fabrics", d: "The material itself: velvet, linen, silk and more." },
          { x: 66.5, y: 50.3, t: "Layer controls", d: "Base colour, pattern overlay and fabric texture, turned on and off separately." },
          { x: 66.5, y: 67.4, t: "Finish", d: "One clear way out once the room looks right." },
          { x: 70.5, y: 20, t: "Help and tips", d: "Always in the same corner, never in the way." }
        ], caption: "A still from the prototype film." }
      ] },

    { key: "gestures", kicker: "Interaction design", nav: "Gestures", title: "Hands, not controllers.", paras: [
      "Every action is a gesture you'd make anyway. A short hint appears the first time, then gets out of the way."
    ], quote: "",
      blocks: [
        { type: "gest", src: "assets/video/atelier/gestures.mp4", items: [
          { g: "palm", label: "Palm up", text: "Turn your left palm to face you and the studio opens on your hand.", from: 0, to: 3.7 },
          { g: "swipe", label: "Swipe", text: "Swipe left for the next colour, right for the next design. The curtain changes on the wall.", from: 3.7, to: 13.37 },
          { g: "grab", label: "Grab and drop", text: "Pinch a curtain, carry it across and drop it on another window to copy its fabric.", from: 13.37, to: 19.67 },
          { g: "frame", label: "Two-hand pinch", text: "Pinch with both hands at once to capture the room as it looks now.", from: 19.67, to: 25.73 }
        ] }
      ] },

    { key: "principles", kicker: "Design principles", nav: "Principles", title: "The room stays in charge.", paras: [
      "Mixed reality only helps if it keeps you anchored in the real space. These held for every screen and gesture."
    ], quote: "",
      blocks: [
        { type: "causes", items: [
          { title: "True scale", text: "A curtain is shown at the size it will be, on the window it's for, never as a floating thumbnail." },
          { title: "Your own light", text: "The fabric is judged in the room's own lighting, because that's where colour decisions go wrong." },
          { title: "Hands first", text: "Swipe, grab and pinch the fabric directly; the panel holds only what hands can't do." },
          { title: "Nothing hides the room", text: "The panel lives on your palm and steps aside, so the space you're designing is always the main view." }
        ] }
      ] },

    { key: "next", kicker: "What's next", nav: "Next", title: "From a wall in a studio to a home.", paras: [
      "The prototype runs on one wall of blinds. Next come tests in people's own homes, richer material simulation for drape and sheen under day and evening light, and bedsheets and tablecloths alongside curtains, with a direct path from a saved room to an order with textile brands."
    ], quote: "" }
  ]
};
