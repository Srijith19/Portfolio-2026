/* Case study: texgenie. The narrative follows the thesis: context, research,
   problem, concept, design, AI, testing. Desktop and phone screens are built in
   code (render source kept outside the site) and rendered to images; the
   research figures, design system and the live prototype are built in code
   (block types tgchain, tgrings, tgmap, tgswot, tgmatrix, tgmind, tgeval, tgds,
   tgai, tgroles and tgsuite in app.js). DesignStyle and Sangeetha in the
   screens are deliberate. */
SITE.caseStudies["texgenie"] = {
  style: "rail",
  headline: "Faster people, not fewer.",
  subhead: "A production manager for India's home-textile factories. The office works on a desktop, the floor works on a phone, Genie (the AI layer) keeps both in step, and every order has one live record.",
  tldr: [
    { label: "Problem", text: "In large home-textile firms, plans and updates travel by phone call, paper and chat. Orders slow down, records go missing and mistakes are found late." },
    { label: "Solution", text: "TexGenie gives each person the part of the order they need: a desktop for the office, a phone app for the floor, and Genie to write reports, flag delays and turn voice notes into updates." },
    { label: "Benefit", text: "Nobody's job is cut. The same people lose less time between each other, the owner stops chasing updates, and problems surface while they can still be fixed." }
  ],
  heroCut: "assets/img/projects/texgenie/hero-cut.webp",
  hlFlow: [
    { k: "Research", ic: "research", t: "Started with the industry, then the people in it." },
    { k: "Interviews", ic: "talk", t: "Owners kept naming the same pain: updates that never arrive." },
    { k: "Idea", ic: "bulb", t: "Make people faster, not fewer." },
    { k: "Design", ic: "devices", t: "A desktop for the office, a phone for the floor." },
    { k: "AI", ic: "spark", t: "Genie writes reports, hears voice notes and warns about delays." },
    { k: "Principle", ic: "people", t: "Genie suggests. People decide." }
  ],
  highlights: [
    "I started with the industry, then the people in it.",
    "Owners kept naming the same pain: updates that never arrive.",
    "Make people faster, not fewer.",
    "A desktop for the office, a phone for the floor.",
    "Genie, the AI layer, writes reports, hears voice notes and warns about delays.",
    "Genie suggests. People decide."
  ],
  sections: [
    { key: "context", act: { n: "01", kind: "research", word: "First, the floor.", line: "How a home textile is made, who an order touches, and what software already exists." }, kicker: "Context", title: "India furnishes the world's homes.", paras: [
      "India is the sixth largest textile and apparel exporter in the world. Home textiles and garments made up 9.79% of the country's exports in 2020–21, around $41.3 billion, shipped mostly to the United States, Europe and the Middle East.",
      "Bed linen, towels, curtains and rugs come from a mix of handwoven craft and capital-heavy mills. Yet with so much manual work and so many units involved, efficiency has lagged behind competitors like China, Bangladesh and Vietnam.",
      "I began the thesis with a literature review: how the industry is growing, how a product is made, and what holds the sector back."
    ], quote: "",
      show: [
        { type: "chart", title: "An industry still growing fast", charts: [
          { kind: "bar", title: "Textile and apparel industry in India", unit: "", source: "Ministry of Textiles, via the thesis · USD billions · 2023 estimated", data: [
            { l: "2009", v: 70 }, { l: "2010", v: 78 }, { l: "2011", v: 89 }, { l: "2014", v: 99 }, { l: "2015", v: 109 }, { l: "2016", v: 137 }, { l: "2017", v: 150 }, { l: "2023*", v: 226, hl: true } ] }
        ] },
        { type: "tgprocess", title: "How a home textile is made", caption: "Each step is a hand-off, often to a different unit, and each one needs an update.", items: [
          { ic: "cotton", t: "Raw material", d: "Cotton, linen, silk or polyester, chosen for feel, durability and price." },
          { ic: "spin", t: "Spinning", d: "Fibre becomes yarn. Its thickness and strength are set here." },
          { ic: "loom", t: "Weaving or knitting", d: "Warp and weft interlace on the loom to make fabric." },
          { ic: "dye", t: "Dyeing and printing", d: "Colour and pattern, on the yarn or on the fabric." },
          { ic: "sew", t: "Cutting and sewing", d: "Fabric is cut and stitched into sheets, covers and towels." },
          { ic: "iron", t: "Finishing", d: "Softening, anti-wrinkle treatments, labels and trims." },
          { ic: "qc", t: "Quality control", d: "Inspections at raw material, mid-way and finished stages." },
          { ic: "ship", t: "Packing and dispatch", d: "Folded, labelled and shipped to buyers." }
        ], photos: [
          { step: 3, src: "assets/img/projects/texgenie/floor-looms.webp", caption: "Power looms on a factory floor" },
          { step: 5, src: "assets/img/projects/texgenie/floor-cutting.webp", caption: "Checked fabric measured and cut by hand" },
          { step: 5, src: "assets/img/projects/texgenie/floor-stitching.webp", caption: "A stitching unit, with cut panels piled by each machine" }
        ] },
        { type: "tgpress", title: "What holds the sector back", core: "A home-textile factory", groups: [
          { k: "01", t: "The market", items: [
            { ic: "globe", t: "Global competition", d: "Low-cost producers abroad compete for the same buyers." },
            { ic: "wave", t: "Market volatility", d: "Demand and prices swing with the global economy." },
            { ic: "up", t: "Rising input costs", d: "Yarn, dyes and power cost more each season." } ] },
          { k: "02", t: "Resources", items: [
            { ic: "bale", t: "Raw material availability", d: "Fibre supply is uneven, and some of it is imported." },
            { ic: "worker", t: "Lack of skilled labour", d: "Skilled hands are hard to find and keep." },
            { ic: "coin", t: "Access to finance", d: "Credit is hard to get, especially for smaller units." } ] },
          { k: "03", t: "Rules and roads", items: [
            { ic: "road", t: "Infrastructure bottlenecks", d: "Power, transport and processing capacity hold work up." },
            { ic: "badge", t: "Standards and compliance", d: "Every export market sets its own checks." },
            { ic: "tax", t: "Complex tax rules", d: "Filings take time that should go to production." } ] }
        ] }
      ] },
    { key: "stakeholders", kicker: "Stakeholders", title: "Everyone an order touches.", paras: [
      "I mapped who has a stake in a home-textile factory, from the people inside it to the bodies that regulate and fund it.",
      "The inner ring is where the daily friction lives: owners, managers, workers, suppliers and buyers passing the same order between them. That ring became TexGenie's users."
    ], quote: "",
      show: [
        { type: "tgsys", title: "Stakeholder map", users: "TexGenie is built for this ring",
          flow: [
            { ic: "bale", t: "Suppliers", d: "Yarn, dyes and trims" },
            { ic: "loom", t: "Manufacturers and producers", d: "Owners and managers who run each order", hub: true },
            { ic: "road", t: "Logistics providers", d: "Move goods between units and to port" },
            { ic: "ship", t: "Retailers and distributors", d: "Sell the finished goods on" },
            { ic: "globe", t: "Customers", d: "Buyers, mostly abroad" } ],
          floor: { ic: "worker", t: "Employees and labour unions", d: "Weavers, dyers and stitchers on the floor" },
          outer: [
            { k: "Set the rules", items: ["Government and regulators", "Industry associations"], d: "Export checks, tax filings and labour law." },
            { k: "Fund and equip", items: ["Financial institutions", "Technology providers", "Research and development"], d: "Credit, machines, software and new fibres." },
            { k: "Shape demand", items: ["Media and marketing"], d: "The trends that decide what buyers order next." } ],
          caption: "Primary stakeholders pass the order between them. Secondary and tertiary stakeholders sit outside and set the conditions." }
      ] },
    { key: "market", kicker: "Market", title: "Plenty of software. None of it for the floor.", paras: [
      "I studied the desktop software and mobile apps textile businesses already use: Marg, MRPeasy, Bigdbiz, ERPNext and Vastra on the desktop; AlignBooks, myBillBook, Vyapar and Wrike on the phone.",
      "Most handle one job well, billing or stock or projects. The textile-specific ones look like programs from a decade ago. None was built for the people who actually move an order through the factory."
    ], quote: "",
      show: [
        { type: "tgmarket", title: "Where existing tools sit", x: ["Generic", "Made for textiles"], y: ["One job", "The whole factory"],
          caption: "My reading of the 2023 market study, with each product's own interface. Squares are desktop software, circles are mobile apps.",
          items: [
            { n: "Marg", x: 76, y: 40, k: "desk", img: "assets/img/projects/texgenie/old-marg.webp" }, { n: "MRPeasy", x: 58, y: 70, k: "desk", img: "assets/img/projects/texgenie/old-mrpeasy.webp" }, { n: "Bigdbiz", x: 88, y: 60, k: "desk", img: "assets/img/projects/texgenie/old-bigdbiz.webp" },
            { n: "ERPNext", x: 20, y: 78, k: "desk", img: "assets/img/projects/texgenie/old-erpnext.webp" }, { n: "Vastra", x: 66, y: 16, k: "desk" },
            { n: "AlignBooks", x: 33, y: 44, k: "app", img: "assets/img/projects/texgenie/old-alignbooks.webp" }, { n: "myBillBook", x: 12, y: 30, k: "app" }, { n: "Vyapar", x: 16, y: 10, k: "app", img: "assets/img/projects/texgenie/old-vyapar.webp" }, { n: "Wrike", x: 40, y: 62, k: "app", img: "assets/img/projects/texgenie/old-wrike.webp" },
            { n: "TexGenie", x: 86, y: 90, k: "us" } ] },
        { type: "annot", title: "What was wrong with them", text: "Marg, one of the most used textile packages, shows all four problems on a single screen.", img: "assets/img/projects/texgenie/old-marg.webp", alt: "Marg Textile Software: a menu list, four small charts and a column of grey buttons",
          pins: [
            { x: 9, y: 38, t: "Interfaces from another decade", d: "Long text menus, grey panels and tiny type: closer to a word processor than a modern app." },
            { x: 84, y: 42, t: "Features bolted on", d: "Every function is another button in a column of twenty. Each one opens its own window." },
            { x: 37, y: 30, t: "Several apps for one factory", d: "Sales, purchases and stock live here. Production, the floor and its updates live somewhere else." },
            { x: 22, y: 94, t: "No room for how you work", d: "Fixed menus and fixed reports. Every factory runs its process differently, and the software can't follow." }
          ],
          strip: [ { src: "assets/img/projects/texgenie/old-mrpeasy.webp", caption: "MRPeasy: table after table of part numbers" }, { src: "assets/img/projects/texgenie/old-bigdbiz.webp", caption: "Bigdbiz: a production register with no sense of progress" }, { src: "assets/img/projects/texgenie/old-vyapar.webp", caption: "Vyapar: clean, but built for shop billing, not a factory" } ] }
      ] },
    { key: "swot", kicker: "SWOT", title: "Strong craft, weak links.", paras: [
      "A SWOT analysis of the industry showed the same shape again: real strengths in tradition, products and skilled people, held back by infrastructure, imports and competition."
    ], quote: "",
      show: [
        { type: "tgswot", title: "SWOT of the Indian home-textile industry", items: [
          { k: "S", n: "Strengths", l: ["Rich textile tradition", "Diverse range of products", "Skilled workforce", "Global export hub", "Technological advancement"] },
          { k: "W", n: "Weaknesses", l: ["Infrastructure challenges", "Environmental impact", "Dependence on raw material imports", "Competition from low-cost countries", "Regulatory compliance"] },
          { k: "O", n: "Opportunities", l: ["Sustainable practices", "E-commerce growth", "Innovation in design and technology", "Government initiatives", "Emerging markets"] },
          { k: "T", n: "Threats", l: ["Global economic swings", "Changing consumer trends", "Currency exchange rates", "Intense competition", "Geopolitical factors"] }
        ] }
      ] },
    { key: "interviews", kicker: "Interviews", title: "Owners told me where it hurts.", paras: [
      "I interviewed people in senior management at large home-textile firms. I wanted to understand the industry's strengths and weaknesses, the problems they face in managing a factory, and what goes wrong when they try digital tools.",
      "The questions moved from their experience and common problems to manpower, documentation, how far records were digitised, and the software they already used."
    ], quote: "Work planning and updates are not communicated properly, and it changes for every order and every new product.",
      show: [
        { type: "tgmatrix", title: "Pain points, by interviewee", cols: ["A", "B", "C", "D", "E"], note: "Interviewees are owners and senior managers. Names withheld.",
          rows: [
            { t: "Updates and work plans aren't communicated", d: [0, 1, 1, 1, 1], hl: true },
            { t: "Raw material prices keep fluctuating", d: [1, 1, 1, 1, 0] },
            { t: "No infrastructure support for their process", d: [1, 1, 1, 1, 0] },
            { t: "No one platform that does it all", d: [0, 1, 0, 1, 1], hl: true },
            { t: "Low government support lately", d: [1, 1, 0, 0, 1] },
            { t: "Work is hard to track with outsourcing", d: [1, 0, 0, 0, 0], hl: true },
            { t: "Human error on the floor", d: [0, 0, 0, 0, 1], hl: true } ],
          questions: ["Can you share your overall experience in the industry?", "What common problems have you faced over the years?", "How much of an advantage is automated infrastructure?", "How do you manage manpower? Is it easy or hard?", "How well is the manufacturing process documented?", "How far are records and communication digitised?", "Do you use any software to manage the business?", "How supportive is the government to the industry?"] }
      ] },
    { key: "problem", act: { n: "02", kind: "problem", word: "Where it hurts.", line: "The work on the floor is skilled. The information around it travels by phone call and paper.", from: "Market, SWOT and interviews" }, kicker: "Problem", emph: true, title: "The work was skilled. The information around it wasn't.", paras: [
      "Combining the SWOT and the interviews, two problem statements came out. The first, supply shortages and infrastructure, sits beyond what a designer can fix. The second I could do something about:",
      "Raw material prices and government support were outside anyone's control. The highlighted rows in the interviews weren't: they were all about information failing to move between people."
    ], quote: "The home-textile industry in India faces a lack of efficiency in manual work, due to poor communication.",
      show: [
        { type: "causes", title: "Key findings", items: [
          { title: "Updates get lost", text: "Plans and changes travel by word of mouth, and they change with every order and product." },
          { title: "Tracking breaks at hand-offs", text: "Outsourced steps and even the weather make work hard to follow from the office." },
          { title: "Mistakes surface late", text: "Human errors repeat because nobody sees them until the goods reach inspection." },
          { title: "Many apps, none for them", text: "Owners try tools for each task, but nothing is a one-stop solution made for their needs." }
        ] }
      ] },
    { key: "idea", act: { n: "03", kind: "solution", word: "Faster people, not fewer.", line: "One platform for the floor and the office, with an assistant that suggests and never decides.", from: "Four causes" }, kicker: "Idea", title: "Make people faster, not fewer.", paras: [
      "The usual answer to inefficiency is automation that replaces people. In this industry that would throw away the craft that makes the product worth buying, and one owner warned that digitisation can never be total here.",
      "So the design brief: a digital platform with a clean experience, specific and customisable for home-textile manufacturing, that organises the work people already do instead of replacing them.",
      "I mind-mapped the research into needs, turned the needs into functions, and scored each function against the stakeholders who would use it."
    ], quote: "Keep the people. Remove the waiting between them.",
      show: [
        { type: "tgmind", title: "From research to requirements", center: "Textile production", branches: [
          { n: "Financials", l: ["Budgeting", "Raw material rates", "Workforce and machinery payments"] },
          { n: "Metrics", l: ["Weaving and knitting calculations", "Unit conversions and standards", "Raw material requirements"] },
          { n: "Task management", l: ["Progress tracking", "Deliverables checking", "Accounts"] },
          { n: "Data management", l: ["Stocks", "Work done", "Resource transfer"] },
          { n: "Supplies and labour", l: ["Dealer and supplier relations", "Labour hiring", "Wage accounts"] } ],
          out: ["Orders and task manager", "Inventory manager", "Finance manager", "Reports and documents", "Metrics calculator", "Supply chain manager", "Daily report generator", "Quality control protocol"] },
        { type: "tgeval", title: "Concept evaluation", caption: "How much each stakeholder group needs each function. Filled dots are need, out of five.",
          cols: ["Manufacturers", "Employees", "Retailers", "Suppliers"],
          rows: [
            { t: "Orders and task management", v: [5, 5, 1, 3] },
            { t: "Inventory management", v: [4, 5, 5, 3] },
            { t: "Finance management", v: [5, 2, 2, 3] },
            { t: "Reports and documentation", v: [5, 2, 2, 3] },
            { t: "Metrics calculations", v: [3, 5, 2, 1] },
            { t: "Supply chain management", v: [5, 5, 4, 2] },
            { t: "Daily report generation", v: [5, 5, 4, 3] } ] },
        { type: "tgroles", title: "Who uses it, and where", groups: [
          { where: "In the office", device: "desk", label: "Desktop", roles: [
            { name: "Owner", need: "Sees every order and what needs a decision." },
            { name: "Production manager", need: "Plans work and moves orders between units." },
            { name: "Accounts", need: "Approves bills, payroll and buyer payments." } ] },
          { where: "On the floor", device: "phone", label: "Phone", roles: [
            { name: "Floor supervisor", need: "Marks steps done and raises problems." },
            { name: "Quality checker", need: "Records inspections against the order." },
            { name: "Floor worker", need: "Sees today's tasks, in plain words." } ] },
          { where: "Outside", device: "link", label: "Shared view", roles: [
            { name: "Buyer", need: "Sees how far their order has got, without calling." },
            { name: "Supplier", need: "Sees what to deliver, and when." } ] }
        ] }
      ] },
    { key: "structure", kicker: "Structure", title: "Four places, one home.", paras: [
      "The information architecture puts everything under four areas: Orders, Inventory, Documents and Finance, with a profile, a metrics calculator and notifications one step from home. Documents link back to the orders and payments they belong to. Genie, the assistant, sits across all four.",
      "I sketched the key screens as greyscale wireframes before any colour went in."
    ], quote: "",
      show: [
        { type: "iatree", title: "Information architecture", root: "Home", caption: "Redrawn from the thesis.", branches: [
          { name: "Orders", items: [{ name: "Running PO", items: ["Process tracking", "Raised issues"] }, { name: "Today's tasks", items: ["Add tasks", "Reminders"] }, "Daily report", "Progress dashboard"] },
          { name: "Inventory", items: [{ name: "Textile", items: ["Yarn", "Fabric", "Trims", "Finished goods", "Previous samples"] }, { name: "Other", items: ["Packaging", "Tools and repairs", "Office supplies"] }] },
          { name: "Documents", items: ["Purchase orders", "Styling specs", "Logistics records", "Inspection records", "Production reports", "Inventory reports", "Purchase bills", "Sales invoices", "Audit and tax records"] },
          { name: "Finance", items: [{ name: "Market statistics", items: ["Cotton price", "Currency"] }, { name: "Dashboard", items: ["Ledger", "Payroll", "Buyer payments", "Transactions"] }] },
          { name: "Genie", ai: true, items: ["Daily report", "Voice updates", "Delay warnings", "Reorder suggestions", "Ask a question"] }
        ] },
        { type: "collage", title: "Wireframes", bg: "sky", items: [
          { src: "assets/img/projects/texgenie/wf-login.webp", caption: "Login" },
          { src: "assets/img/projects/texgenie/wf-home.webp", caption: "Home" },
          { src: "assets/img/projects/texgenie/wf-track.webp", caption: "Order tracking" },
          { src: "assets/img/projects/texgenie/wf-stock.webp", caption: "Inventory" },
          { src: "assets/img/projects/texgenie/wf-docs.webp", caption: "Documents" },
          { src: "assets/img/projects/texgenie/wf-money.webp", caption: "Finance" }
        ] }
      ] },
    { key: "system", kicker: "Design system", nav: "Design system", title: "One visual language for busy hands.", paras: [
      "TexGenie blue, black and white. Plus Jakarta Sans for its open, legible shapes at small sizes. Light-blue tiles for anything you can tap, black cards for what's running right now, and status colours a supervisor can read from across the floor.",
      "The same components build the phone app and the desktop."
    ], quote: "",
      show: [ { type: "tgds", title: "The TexGenie design system" } ] },
    { key: "mobile", kicker: "Product", nav: "Product", title: "The factory, in your pocket and on your desk.", paras: [
      "The phone app is for people on the move: owners between units, supervisors on the floor. It opens on what matters today, every screen ends in one clear action, and Genie sits in the middle of the navigation, one tap from anywhere.",
      "The office needs the wide view: every order, every unit, every rupee. The desktop keeps the phone's visual language and adds room for planning, comparing and approving.",
      "Scroll: the device stays in the middle, each screen is named on the left, and what it does is listed on the right."
    ], quote: "Big type, big buttons, plain words.",
      show: [
        { type: "story", layout: "center", device: "phone", title: "The phone app", steps: [
          { label: "Login", title: "Your factory, in your language.", text: "Sign in with a phone number, not a password, in English, Tamil or Hindi.", fns: ["Phone number and a one-time code", "Face unlock for everyday use", "English, Tamil or Hindi from the first screen", "Each role sees only its part of the order"], img: "assets/img/projects/texgenie/p-login.webp" },
          { label: "Home", title: "Today, at a glance.", text: "Genie's morning report, the orders at risk, the running order and the day's tasks.", fns: ["Genie's daily report, to read or to listen to", "On time, at risk and open issues, in three numbers", "The running order's progress, step by step", "Live alerts from the floor, like a stopped loom", "Today's tasks, ticked off as they're done"], img: "assets/img/projects/texgenie/p-home.webp" },
          { label: "Order tracking", title: "Where is PO 6577?", text: "Every step of one order, with who to call at each unit.", fns: ["Each step with its time and status", "Call or message the unit in one tap", "The PO and bills attached where they belong", "Genie's real ship date, and the reason"], img: "assets/img/projects/texgenie/p-track.webp" },
          { label: "Issues", title: "Problems, sorted by urgency.", text: "Urgent, priority and review, readable at arm's length.", fns: ["Raise an issue in one tap", "Urgent, priority and review, colour-coded", "Genie groups issues that share a cause"], img: "assets/img/projects/texgenie/p-issues.webp" },
          { label: "Genie", title: "Talk, don't type.", text: "A supervisor says what happened, and Genie fills in the update.", fns: ["Speak in Tamil, Hindi or English", "Genie fills the order, step, issue and new date", "Edit anything before it's sent", "Nothing is saved until you confirm"], img: "assets/img/projects/texgenie/p-voice.webp" },
          { label: "Inventory", title: "Stock that warns you.", text: "Product and office stock, with a warning before anything runs out.", fns: ["Yarn, fabric, trims and finished goods in tiles", "Product and office stock, one switch apart", "Genie spots stock that will run short", "Reorder from the usual supplier in one tap"], img: "assets/img/projects/texgenie/p-stock.webp" },
          { label: "Documents", title: "Every record, one search away.", text: "Every document type the factory keeps, in one list.", fns: ["Purchase orders, specs, inspections, invoices", "Search, or ask Genie in plain words", "Each record linked to its order"], img: "assets/img/projects/texgenie/p-docs.webp" },
          { label: "Finance", title: "Money and markets.", text: "The month's money, today's market rates, and what's waiting for approval.", fns: ["Net, credit and debit for the week, month or year", "Cotton, yarn and dollar rates, updated daily", "Payroll and supplier bills, approved from the phone", "Genie flags a good week to buy yarn"], img: "assets/img/projects/texgenie/p-money.webp" }
        ] },
        { type: "story", layout: "center", device: "laptop", lid: true, title: "The desktop", steps: [
          { label: "Dashboard", title: "Good morning, Sangeetha.", text: "The owner's whole morning on one screen.", fns: ["Running orders, their progress and location", "Issues raised, and what's due for dispatch", "Cotton price and today's tasks", "Genie's morning report, already written"], img: "assets/img/projects/texgenie/d-dash.webp" },
          { label: "Order", title: "One order, end to end.", text: "PO 6522, from order to dispatch.", fns: ["The order's full journey, step by step", "Updates as they arrive from the floor", "Call the unit where the order is now", "Every document attached to the order"], img: "assets/img/projects/texgenie/d-order.webp" },
          { label: "Production", title: "Every order at its step.", text: "A board with one column per stage.", fns: ["One column per production stage", "Drag an order to its next step", "Genie flags the order that will miss its date, and suggests a fix"], img: "assets/img/projects/texgenie/d-prod.webp" },
          { label: "Issues", title: "Raised anywhere, resolved here.", text: "Issues from the floor, voice notes, the desktop and Genie, in one place.", fns: ["Every issue with an owner and a status", "Sources: floor app, voice, desktop, Genie", "Genie spots patterns, like a check that keeps running late"], img: "assets/img/projects/texgenie/d-issues.webp" },
          { label: "Inventory", title: "Know before you run out.", text: "Stock levels against the orders that need them.", fns: ["Yarn, fabric, trims and finished goods", "Levels checked against running orders", "Genie suggests what to reorder and what to hold"], img: "assets/img/projects/texgenie/d-stock.webp" },
          { label: "Documents", title: "Filed against the order.", text: "Every document type from the information architecture.", fns: ["A list for each document type", "Preview without opening another app", "Filed against the order it belongs to"], img: "assets/img/projects/texgenie/d-docs.webp" },
          { label: "Finance", title: "Markets, approvals, transactions.", text: "Every rupee, tied to its order.", fns: ["Cotton and currency trends", "Credit and debit at a glance", "A queue of approvals", "Every transaction tied to its order"], img: "assets/img/projects/texgenie/d-money.webp" },
          { label: "Genie", title: "Ask your factory a question.", text: "Answers from the factory's own records.", fns: ["Ask in plain words: “Will PO 6522 ship on time?”", "Answers show their sources", "Genie offers the next step; a person takes it"], img: "assets/img/projects/texgenie/d-genie.webp" }
        ] }
      ] },
    { key: "genie", kicker: "AI", nav: "Genie", title: "Genie suggests. People decide.", paras: [
      "The thesis named AI as the way forward for the industry: better productivity, quality control, resource use and decisions. Genie is that layer, designed into the product rather than added on top.",
      "Genie never replaces anyone's judgement. It reads what's already flowing through TexGenie, saves people time, and always asks before anything is saved, sent or paid."
    ], quote: "AI that saves people time, not AI that replaces them.",
      show: [
        { type: "tgai", title: "What Genie does", items: [
          { ic: "doc", t: "Writes the daily report", d: "Reads the day's updates and writes the owner's morning summary: what moved, what slipped, what needs a decision.", w: "Desktop and phone" },
          { ic: "mic", t: "Turns voice notes into updates", d: "Supervisors speak in their own language. Genie fills in the order, step and issue, and they confirm.", w: "Phone" },
          { ic: "clock", t: "Warns about delays", d: "Compares loom schedules, stitching plans and ship dates, flags the orders at risk, and suggests a fix.", w: "Desktop" },
          { ic: "cam", t: "Checks quality from a photo", d: "A quality checker photographs a piece. Genie flags a possible defect, and a person decides.", w: "Phone" },
          { ic: "box", t: "Suggests what to reorder", d: "Matches stock against running orders, so trims and yarn arrive before the step that needs them.", w: "Desktop and phone" },
          { ic: "chat", t: "Answers questions", d: "“Where is PO 6522?” Answers come from the factory's own records, with sources shown.", w: "Desktop" }
        ] }
      ] },
    { key: "together", kicker: "Together", title: "One tap on the floor, seen in the office.", paras: [
      "This is the whole idea, live. The supervisor marks a step done on the phone, and the owner's desktop updates at once. Raise an issue on the phone and it lands at the top of the owner's list.",
      "Try it."
    ], quote: "",
      show: [ { type: "tgpair", title: "Both screens, one order", link: "Same order, live",
        phone: { src: "assets/img/projects/texgenie/p-voice.webp", alt: "Phone: the floor supervisor's voice note, turned into a weaving delay for PO 6522", t: "The supervisor says it once, in Tamil: Loom 4 stopped, weaving is a day late." },
        desk: { src: "assets/img/projects/texgenie/d-order.webp", alt: "Desktop: order 6522 with weaving flagged as delayed, the voice note in the updates and Genie's suggestion to move to Loom 2", t: "The order page shows the delay, the voice note and Genie's fix: move to Loom 2 tonight." },
        caption: "The phone and the desktop are two views of one order. Nothing is retyped." } ] },
    { key: "conclusion", act: { n: "04", kind: "outcome", word: "Did it land?", line: "A supervisor tested it and checked how useful each part was." }, kicker: "Testing and conclusion", nav: "Conclusion", title: "They wished it already existed.", paras: [
      "I tested the prototype with the stakeholders using the think-aloud method. They cared less about how it looked than about what it did, singled out documents and order tracking as the parts that would help most, and wished something like it already existed. Their comments changed the design.",
      "Why it was done: the industry's skilled work was being slowed down by the information around it. Plans, updates and records moved by phone call and paper, and nobody had designed software for the people who actually move an order through a factory.",
      "How it was solved: by organising the work people already do instead of replacing them. A desktop for the office, a phone for the floor, one live record for every order, and Genie to write, warn and listen."
    ], quote: "",
      show: [
        { type: "table", title: "What testing changed", cols: ["What testers said", "What I changed"], rows: [
          ["The text was too small to read.", "Larger type and bigger tap targets, especially on the phone."],
          ["Some functions weren't clear at first glance.", "A word under every icon in the navigation."],
          ["The documents section would help their work.", "Documents open from the order they belong to."],
          ["Order tracking was good, but they wanted more detail.", "Each step shows where the order is, who updated it, and who to call."]
        ] },
        { type: "causes", title: "What changes for the factory", items: [
          { title: "The owner stops chasing", text: "Every order and where it is, on one screen, without a phone call." },
          { title: "The floor reports once", text: "One tap or one voice note updates everyone who needs to know." },
          { title: "Problems surface early", text: "Issues from the floor, and Genie's warnings, reach the office while they can still be fixed." },
          { title: "Records stay with the order", text: "Bills, specs and inspection reports attach to the order they belong to." }
        ] },
        { type: "causes", title: "What made it hard", items: [
          { title: "Every factory is different", text: "Owners asked to customise it to their own process. A product for the whole industry has to bend to each factory without breaking." },
          { title: "Skills on the floor vary", text: "The workforce's familiarity with apps varies a lot, so the floor app has to work with big type, plain words and voice." },
          { title: "Digitisation is never total", text: "Much of the work stays manual by nature. The software has to sit beside the craft, not replace it." },
          { title: "What it shows", text: "As a concept, it brought fresh thinking to the industry and addressed problems the industry itself hadn't looked at." }
        ] }
      ] }
  ],
  specs: [
    { group: "Screens", rows: [
      { label: "Desktop", detail: "Owner, production manager and accounts" },
      { label: "Phone", detail: "Owners on the move, floor supervisors, quality checkers and workers" },
      { label: "Shared view", detail: "Buyers and suppliers follow their own order" },
      { label: "Genie", detail: "Reports, voice updates, delay warnings, photo checks, reorders, questions" } ] },
    { group: "Design system", rows: [
      { label: "Type", detail: "Plus Jakarta Sans" },
      { label: "Colour", detail: "TexGenie blue #004796, black and white" } ] },
    { group: "Process", rows: [
      { label: "Secondary research", detail: "Literature review, stakeholder map, market study, SWOT" },
      { label: "Primary research", detail: "Interviews with owners and senior managers" },
      { label: "Concept", detail: "Mind map, requirements, concept evaluation, design brief" },
      { label: "Design", detail: "Information architecture, wireframes, design system, high-fidelity screens" },
      { label: "Testing", detail: "Think-aloud sessions with stakeholders" },
      { label: "Tools", detail: "Figma, Illustrator" } ] }
  ]
};
