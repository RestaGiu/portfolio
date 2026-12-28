export const contact = {
  email: "restagiuliano@hotmail.com",
  linkedin: "https://www.linkedin.com/in/resta-giuliano-6776a6214/",
  whatsapp: "5562981909769",
};

export const profile = {
  name: "Resta Giuliano",
  role: "Product Designer",
  positioning: "B2B SaaS · Data · AI",
  headline: "I listen to users and turn their needs into screens that work.",
  summary:
    "I turn user needs, friction and ideas into clear B2B SaaS experiences that move people forward.",
  location: "Marina di Ginosa, Italy",
};

export const capabilities = {
  groups: [
    { title: "Product", items: ["UX/UI", "Interaction Design", "Information Architecture", "Design Systems", "Prototyping"] },
    { title: "Research & data", items: ["Product Discovery", "UX Research", "Behavioral Analytics", "Journey Mapping"] },
    { title: "Tools & AI", items: ["Figma", "FigJam", "Miro", "Jira", "Mixpanel", "Microsoft Clarity", "ChatGPT", "Claude"] },
  ],
  languages: ["Portuguese — Native", "Italian — Intermediate", "English — Intermediate"],
};

export const workHistory = [
  { company: "CV CRM", role: "Product Designer", period: "Apr 2024 – Present", summary: "End-to-end design of a real-estate CRM used by more than 1,300 companies." },
  { company: "App Facilita", role: "From Design Intern to Lead Designer", period: "Jun 2021 – Nov 2023", summary: "Angular-to-Flutter migration, post-sale, commissions and the design system." },
];

export type ProjectImage = { src?: string; alt: string; caption?: string; fit?: "cover" | "contain"; aspectRatio?: number; /** One image per step, shown instead of this one on small screens. */ steps?: ProjectImage[] };
export type ProjectSection = { lead: string; points: string[] };
export const projectFilters = [
  { id: "business-impact", label: "Business impact" },
  { id: "product-creation", label: "0→1 product" },
  { id: "ai-innovation", label: "AI & innovation" },
  { id: "complex-systems", label: "Complex systems" },
  { id: "design-systems", label: "Design systems" },
  { id: "websites", label: "Websites" },
] as const;
export type ProjectCategory = (typeof projectFilters)[number]["id"];
export type Project = {
  id: string;
  shortTitle: string;
  company: string;
  brand: "app-facilita" | "cv-crm" | "independent";
  title: string;
  intro: string;
  tags: string[];
  categories: ProjectCategory[];
  metrics: { value: string; label: string }[];
  problem: ProjectSection;
  discovery: ProjectSection;
  solution: ProjectSection;
  results: ProjectSection;
  takeaway?: string;
  coverImage?: ProjectImage;
  images: ProjectImage[];
  prototypeUrl?: string;
  /** What `prototypeUrl` opens, which sets the button label. Defaults to a prototype. */
  liveKind?: "website";
  /** What to know before opening the prototype, shown next to its button. */
  prototypeNote?: string;
  /** Short facts shown under the case opening, such as role and stage. */
  facts?: { label: string; value: string }[];
  /** Product decisions, shown in Solution. */
  decisions?: { title: string; text: string }[];
  /** Homepage row text. Falls back to `results.lead`. */
  summary?: string;
};

export const projectPath = (id: string) => `/projects/${id}/`;

export const projects: Project[] = [
  {
    id: "angular-flutter", shortTitle: "Sales journey", company: "App Facilita", brand: "app-facilita",
    title: "Redesigning the sales journey during an Angular-to-Flutter migration",
    intro: "We did not just migrate screens from Angular to Flutter. We redesigned how people move a property sale forward.",
    tags: ["Product Design", "Mobile", "PropTech", "UX Research", "Information Architecture"],
    categories: ["business-impact", "complex-systems"],
    metrics: [],
    problem: { lead: "Essential sales actions were scattered across the product and required long journeys, even though they belonged to the same business intent.", points: ["Creating a lead, reservation, proposal and contract required moving through different parts of the application.", "The issue was information architecture, flow efficiency and cognitive load — not simply visual design."] },
    discovery: { lead: "Before redesigning, I investigated what truly moved a real-estate negotiation forward.", points: ["I combined behavioral analysis, user research, Clarity data and internal discovery with teams close to customers.", "I mapped task frequency, importance, effort and friction to identify the actions with the greatest impact on a sale."] },
    solution: { lead: "The Sales Engine grouped critical actions around the user’s actual intent: moving a negotiation forward.", points: ["The Lead → Reservation → Proposal → Contract sequence informed the primary shortcuts and the app Home.", "The Home shifted from a gateway to modules into an operational, task-oriented starting point.", "The migration followed Behavior → Research → Journey Mapping → Prioritization → Flow Redesign → Flutter, rather than rebuilding screens one by one."] },
    results: { lead: "+65% increase in completion for selected high-drop-off tasks during the MVP’s first months.", points: ["The simplified flows were monitored to validate behavior and task completion.", "The largest gain was not the new technology itself, but using the migration to reduce experience complexity."] },
    coverImage: { src: "/projects/angular-flutter/covercard-01.png", alt: "App Facilita Sales Engine overview", fit: "contain", aspectRatio: 1394 / 1750 },
    images: [
      { src: "/projects/angular-flutter/imgcard1-1.png", alt: "App Facilita Sales Engine shortcuts", caption: "Sales actions reorganized around the negotiation flow.", fit: "cover", aspectRatio: 2227 / 1750 },
      { src: "/projects/angular-flutter/imgcard1-2.png", alt: "App Facilita Sales Engine task flow", caption: "A clearer path from lead to contract.", fit: "cover", aspectRatio: 2227 / 1750 },
    ],
  },
  {
    id: "revenue-expansion", shortTitle: "Revenue expansion", company: "App Facilita", brand: "app-facilita",
    title: "Turning product gaps into recurring revenue opportunity",
    intro: "Not every design problem starts in an interface. Some start in the business model.",
    tags: ["Product Strategy", "Monetization", "UX", "B2B SaaS", "Data"],
    categories: ["business-impact"],
    metrics: [],
    problem: { lead: "Contracted plan limits were not consistently reflected in the product, creating a gap between what customers paid for and what they could use.", points: ["Customers could exceed contracted capacity without clear product feedback or technical enforcement.", "The mismatch between contracted plan, payment and actual usage created revenue leakage."] },
    discovery: { lead: "I initiated an investigation with Data to compare commercial entitlements against real platform consumption.", points: ["The analysis identified customers using resources above their contracts and sized the eligible opportunity.", "An immediate block would have corrected the rule but punished customers who had already incorporated that capacity into their workflow."] },
    solution: { lead: "Progressive enforcement gave customers visibility, time and a decision before restrictions applied.", points: ["Contracted limit → limit reached → additional usage → grace period → customer decision.", "Contextual alerts made consumption, courtesy capacity and regularization options clear inside the product.", "Customers could upgrade to keep their capacity or adjust usage back to their contracted plan."] },
    results: { lead: "~40% potential additional revenue across the analyzed base if eligible gaps were captured.", points: ["The figure represents an identified opportunity, not revenue already recovered.", "The strategy restored control over the relationship between contracted plans and real usage without turning monetization into a punitive experience."] },
    coverImage: { src: "/projects/revenue-expansion/covercard-02.png", alt: "App Facilita revenue expansion overview", fit: "contain", aspectRatio: 1394 / 1750 },
    images: [
      { src: "/projects/revenue-expansion/imgcard2-1.png", alt: "App Facilita contracted plan limit alert", caption: "Usage feedback makes the plan limit visible in context.", fit: "cover", aspectRatio: 2227 / 1509 },
      { src: "/projects/revenue-expansion/imgcard2-2.png", alt: "App Facilita progressive enforcement journey", caption: "A gradual path from additional usage to a customer decision.", fit: "cover", aspectRatio: 2227 / 1509 },
    ],
  },
  {
    id: "crm-complexity", shortTitle: "CRM complexity", company: "CV CRM", brand: "cv-crm",
    title: "Simplifying the complexity of a market-leading CRM",
    intro: "A complex product does not need to offer a complex experience.",
    tags: ["Product Design", "UX Strategy", "B2B SaaS", "PropTech"],
    categories: ["business-impact", "complex-systems"],
    metrics: [],
    problem: { lead: "Years of decentralized growth had created a powerful but fragmented platform, where users often had to understand the software’s internal structure to complete a task.", points: ["Different customer profiles used different parts of the product, governed by different rules and contexts.", "The challenge was reducing perceived complexity without reducing functional capability."] },
    discovery: { lead: "I studied users and journeys rather than isolated screens to find where the product added unnecessary complexity.", points: ["The work mapped roles, tools, task frequency, context switching, friction and opportunities to connect related flows.", "Lead → Service → Reservation → Proposal → Sale became a shared model for a more connected commercial journey."] },
    solution: { lead: "The highest-impact journeys were progressively reorganized around user intent, not the software’s internal architecture.", points: ["The work followed Product Discovery → User Profiles → Journey Mapping → Information Architecture → Flow Redesign → Interaction Design.", "The Sales Engine concept scaled from a smaller product into a larger ecosystem of tools, rules and dependencies.", "The goal was to improve hierarchy, context, connection and predictability — not remove complexity the operation truly needed."] },
    results: { lead: "~30% of the customer journey was restructured in under a year.", points: ["Complaint tickets declined by approximately 53% year over year as clearer, more predictable flows reduced the need for support.", "The changes demonstrated that a large product can preserve depth without exposing all of its complexity to the user."] },
    coverImage: { src: "/projects/crm-complexity/covercard-03.png", alt: "CV CRM connected sales journey overview", fit: "contain", aspectRatio: 1394 / 1750 },
    images: [
      { src: "/projects/crm-complexity/imgcard3-1.png", alt: "CV CRM sales journey interface", caption: "A clearer interface for moving a sale forward.", fit: "cover", aspectRatio: 2227 / 1509 },
      { src: "/projects/crm-complexity/imgcard3-2.png", alt: "CV CRM connected workflow", caption: "Related steps connected around the user’s task.", fit: "cover", aspectRatio: 2227 / 1509 },
      { src: "/projects/crm-complexity/imgcard3-3.png", alt: "CV CRM information hierarchy", caption: "Complex information organized into a more predictable flow.", fit: "cover", aspectRatio: 2227 / 1509 },
    ],
  },
  {
    id: "ai-discovery", shortTitle: "AI discovery", company: "CV CRM", brand: "cv-crm",
    title: "Connecting context, behavior and AI to Product Discovery",
    intro: "AI creates more value when it helps teams make decisions with better context.",
    tags: ["AI", "Product Analytics", "Product Discovery", "MCP"],
    categories: ["ai-innovation", "complex-systems"],
    metrics: [],
    problem: { lead: "Demand context was fragmented across Jira, Miro, Mixpanel and Figma, forcing teams to rebuild it manually before design work could begin.", points: ["The quality of discovery depended on the time available to collect and interpret scattered information.", "Behavioral data often entered only after a hypothesis had already formed."] },
    discovery: { lead: "I explored how AI and MCP could bring qualitative and quantitative context to the beginning of each demand.", points: ["The system interpreted Jira and linked Miro material into knowns, assumptions, open questions and potential impact.", "It then connected Mixpanel data to reveal affected users, relevant pages, events and current navigation patterns."] },
    solution: { lead: "The context layer prepared a structured Discovery Brief instead of making decisions for the team.", points: ["Business context, assumptions, questions, behavioral evidence and affected users became one starting point for Designers and PMs.", "Analytics also helped identify relevant research participants, not only measure usage after release.", "The loop continued through Discover → Design → Release → Measure → Learn → Iterate."] },
    results: { lead: "The experiment became part of the daily workflow for Designers and Product Managers.", points: ["Four fragmented sources were synthesized into one evidence-based starting context.", "Teams could decide what to investigate, who to research and what to measure before committing to an interface."] },
    coverImage: { src: "/projects/ai-discovery/covercard-04.png", alt: "AI-assisted Product Discovery system", fit: "contain", aspectRatio: 1394 / 1750 },
    images: [],
  },
  {
    id: "design-system", shortTitle: "Design system", company: "CV CRM", brand: "cv-crm",
    title: "Building a shared design language for Design and Engineering",
    intro: "A Design System is product infrastructure, not just a component library.",
    tags: ["Design System", "DesignOps", "UI Architecture", "Design Engineering"],
    categories: ["design-systems", "complex-systems"],
    metrics: [],
    problem: { lead: "Similar interfaces had diverged in appearance, behavior, spacing and states, creating repeated decisions and inconsistency at scale.", points: ["Designers often solved comparable problems differently, while Figma components and front-end implementation drifted apart.", "The absence of a shared language affected product consistency, Design productivity and Design–Engineering communication."] },
    discovery: { lead: "I helped identify recurring patterns and inconsistencies, then define which decisions should become reusable system foundations.", points: ["The work organized the system as Foundations → Design Tokens → Components → Patterns → Product Interfaces.", "Tokens made visual decisions more traceable and created a bridge between Figma and production."] },
    solution: { lead: "Color, typography, spacing, states and behaviors became shared product decisions instead of one-off choices in each project.", points: ["The delivery path moved from screen interpretation toward Token → Component → Pattern → Interface → Implementation.", "A common vocabulary reduced ambiguity in handoff and made Design and Front-end collaboration more predictable.", "Reusable variants, states and interaction patterns gave designers more time to focus on the problem itself."] },
    results: { lead: "Design and Engineering gained a shared language for building and evolving product interfaces.", points: ["Consistency, reusability, traceability and Design–Engineering alignment improved across the workflow.", "The system reduced cognitive load for users by helping similar problems behave consistently across the platform."] },
    coverImage: { src: "/projects/design-system/covercard-05.png", alt: "CV CRM design system overview", fit: "contain", aspectRatio: 1394 / 1750 },
    images: [
      { src: "/projects/design-system/imgcard5-1.png", alt: "CV CRM design system foundations", caption: "Shared foundations turn recurring decisions into product infrastructure.", fit: "cover", aspectRatio: 2227 / 1509 },
      { src: "/projects/design-system/imgcard5-2.png", alt: "CV CRM design system components", caption: "Reusable components create a clearer handoff between Design and Engineering.", fit: "cover", aspectRatio: 2227 / 1509 },
    ],
  },
  {
    id: "wiselead", shortTitle: "WiseLead", company: "Independent product", brand: "independent",
    title: "Creating a product from an underserved real-estate opportunity",
    intro: "Not every opportunity lives inside an existing product. Some justify creating one.",
    tags: ["Product Creation", "0→1", "Product Discovery", "PropTech", "SaaS"],
    categories: ["product-creation", "business-impact"],
    metrics: [],
    problem: { lead: "Real-estate companies rely on large broker networks to distribute listings, but that distribution is often decentralized and difficult to trace.", points: ["Brokers can present the same development through different materials, links and information.", "CRMs handle the opportunity after it enters the operation, while the attribution gap happens before the lead reaches the CRM."] },
    discovery: { lead: "Years working with real-estate CRMs exposed an unserved space between the developer, the broker and the potential buyer.", points: ["The opportunity was to turn the broker network into a distributed digital acquisition channel without losing control of the portfolio or lead origin.", "The product proposition emerged around three elements: centralized portfolio, decentralized distribution and attributable leads."] },
    solution: { lead: "WiseLead sits between the company portfolio, broker network and CRM.", points: ["The company maintains one source of truth for listings, while each broker receives a personalized site with the official portfolio.", "When interest is generated, the opportunity returns to the CRM with customer, channel, development and responsible broker context.", "The product reduces broker upkeep without removing company control over the information being distributed."] },
    results: { lead: "WiseLead is a 0→1 product, so no market, conversion or revenue metrics are claimed yet.", points: ["The outcome so far is a validated product hypothesis: a real-estate distribution layer that complements, rather than replaces, the CRM.", "Future measurement will focus on broker-network adoption, minisite usage, qualified opportunity generation and CRM lead conversion."] },
    coverImage: { src: "/projects/wiselead/covercard-06.png", alt: "WiseLead real-estate distribution platform overview", fit: "contain", aspectRatio: 1394 / 1750 },
    images: [
      { src: "/projects/wiselead/imgcard6-1.png", alt: "WiseLead centralized property portfolio", caption: "One source of truth for the company portfolio.", fit: "cover", aspectRatio: 2227 / 1509 },
      { src: "/projects/wiselead/imgcard6-2.png", alt: "WiseLead broker minisite", caption: "A broker-facing experience connected to the official portfolio.", fit: "cover", aspectRatio: 2227 / 1509 },
      { src: "/projects/wiselead/imgcard6-3.png", alt: "WiseLead lead attribution flow", caption: "Opportunity context returns to the CRM with its source and responsible broker.", fit: "cover", aspectRatio: 2227 / 1509 },
    ],
  },
  {
    id: "construction-management", shortTitle: "Construction management", company: "Personal project", brand: "independent",
    title: "Bringing materials, shared tools and an AI assistant to the construction site",
    intro: "A personal project that started while I was studying how products could evolve within the Starian group, where I work at CV CRM. It is independent research and prototyping, not an official product.",
    tags: ["Product Discovery", "UX Research", "AI", "Mobile", "Prototyping"],
    categories: ["product-creation", "ai-innovation"],
    metrics: [],
    problem: { lead: "Small construction companies lose track of materials and tools because the information lives with whoever is on site.", points: ["Materials often run out before anyone notices, and it is hard to tell where a tool is and who is responsible for it.", "There is also no quick view of what is happening on each site."] },
    discovery: { lead: "Interviews with industry professionals confirmed these pains, and two themes kept coming back: controlling materials and controlling tools shared between sites.", points: ["I studied international construction management products, tool and equipment tracking solutions and common practices for controlling materials.", "For small and mid-sized companies, these controls matter as much as the schedule: a tool that is on the wrong site also stops work.", "The research pointed to an opportunity: an intelligent assistant of its own, inside the app, for people who need an answer without leaving the work in front of them."] },
    solution: { lead: "The research became a navigable prototype for the construction site, with the AI assistant built into the app.", points: [] },
    results: { lead: "The outcome is a defined scope and a navigable prototype that brings the research together in one experience.", points: ["The process went from interviews and market research to scope, the two experience levels and prototyping.", "The prototype uses fictional data and simulated AI: it tests the experience, not the accuracy of a model.", "There are no usage metrics yet. The next step is to put the prototype in front of site teams and learn from real use."] },
    coverImage: { src: "/projects/construction-management/covercard-07.png", alt: "Construction management prototype showing the Advanced home and the assistant confirming a transfer", fit: "contain", aspectRatio: 1394 / 1750 },
    images: [
      { src: "/projects/construction-management/imgcard7-2.png", alt: "Assistant answering where a tool is and confirming a material transfer", caption: "The assistant answers, prepares the action and waits for confirmation.", fit: "cover", aspectRatio: 2227 / 1509, steps: [{ src: "/projects/construction-management/step-1.png", alt: "Assistant answering where the jackhammer is", caption: "1. Ask: the answer says where the jackhammer is, who has it and that its return is late.", aspectRatio: 1200 / 1300 }, { src: "/projects/construction-management/step-2.png", alt: "Assistant asking to confirm a transfer of 20 bags of cement", caption: "2. Check: the assistant shows the transfer it understood, 20 bags of cement, and waits for confirmation.", aspectRatio: 1200 / 1680 }, { src: "/projects/construction-management/step-3.png", alt: "Cement transfer in transit, with buttons to cancel or mark as received", caption: "3. Receive: the cement stays in transit until someone on site confirms it arrived.", aspectRatio: 1200 / 1300 }] },
      { src: "/projects/construction-management/imgcard7-3.png", alt: "Materials, tools and transfers screens", caption: "Materials, tools and transfers share the same up-to-date information.", fit: "cover", aspectRatio: 2227 / 1509 },
      { src: "/projects/construction-management/imgcard7-1.png", alt: "Basic and Advanced home screens side by side", caption: "Two levels of experience, from daily routine to control across sites.", fit: "cover", aspectRatio: 2227 / 1509 },
    ],
    prototypeUrl: "/construction-management/index.html",
    facts: [{ label: "Role", value: "I led the research, defined the scope and made the product decisions." }, { label: "Research", value: "Interviews with industry professionals and market research." }, { label: "Prototype", value: "Built with AI support (Claude Code), from my CV Assistant concept." }, { label: "Stage", value: "Navigable prototype, with no usage data yet." }], decisions: [{ title: "Confirm changes, not questions", text: "Asking should be quick; changing data should be safe. If the assistant misreads a question, people just ask again. If it misreads a transfer, the stock of two sites is wrong. So questions, by voice or text, get a direct answer, and transfers show what was understood before anything happens. Confirming everything would slow down people at work; confirming nothing would let the mistake through." }, { title: "A transfer ends when the site receives it", text: "Material that has left the warehouse has not reached the site yet. If the balance changed on dispatch, the app would show cement nobody can use. I decided to show what is in transit and add it to the destination only when someone on site confirms. It takes one more step, but it is clear where the material is." }, { title: "Two levels, Basic and Advanced", text: "A company still organising its tasks and team does not need to start with stock control. Basic covers sites, tasks, team and incidents; Advanced adds materials, tools and transfers between sites. Companies start with the routine and move up when they need that control. A single version would show everything to everyone from day one." }],
    prototypeNote: "Fictional data and simulated AI.",
    summary: "A mobile prototype for small construction companies: ask where a tool is, request a transfer, and confirm before anything changes.",
  },
  {
    id: "onda-brilla",
    shortTitle: "Onda Brilla",
    company: "Website proposal",
    brand: "independent",
    title: "A restaurant website where the menu comes first",
    intro: "A website proposal for Onda Brilla, a seafood restaurant in Puglia, Italy. The home page is the menu, designed for a phone in one hand at the table.",
    tags: ["Web Design", "Mobile first", "UX/UI", "Accessibility", "Italian and English"],
    categories: ["websites"],
    metrics: [],
    problem: {lead: "People open a restaurant website to answer one question: what can I eat, and how much is it?", points: ["They usually arrive on a phone, from a QR code, Instagram or Google.", "Allergies turn a quick look into a safety question, so missing information cannot look like good news."]},
    discovery: {lead: "I reviewed my own first version before redesigning it.", points: ["The first screen mixed notices, address and buttons, and the menu had to compete for attention.", "Every dish showed its description, badges and allergens at once, which made the list long and hard to scan."]},
    solution: {lead: "The menu became the site: categories, photo, name and price first, with details one tap away.", points: []},
    results: {lead: "The result is a fast bilingual website that puts the menu within reach from the first screen.", points: ["In local mobile tests with Lighthouse, the home page scored 93 for performance and 100 for accessibility and best practices.", "The menu stays readable without JavaScript, and the page does not scroll sideways on a 320 px screen.", "There are no visit or sales figures to report."]},
    coverImage: {src: "/projects/onda-brilla/covercard-08.png", alt: "Onda Brilla on two phones: the home page with the menu and an open dish", fit: "contain", aspectRatio: 1394 / 1750},
    images: [{src: "/projects/onda-brilla/imgcard8-1.png", alt: "Onda Brilla home page on desktop and phone", caption: "The menu starts on the first screen, on desktop and on the phone.", fit: "cover", aspectRatio: 2227 / 1509}, {src: "/projects/onda-brilla/imgcard8-2.png", alt: "Phone menu by category and the details of a dish", caption: "Photo, name and price in the list. Description and allergens open with a tap.", fit: "cover", aspectRatio: 2227 / 1509}, {src: "/projects/onda-brilla/imgcard8-3.png", alt: "Search for octopus and the allergen filters", caption: "Search works in Italian and English, and filters can exclude allergens.", fit: "cover", aspectRatio: 2227 / 1509}],
    prototypeUrl: "/onda-brilla/en/",
    liveKind: "website",
    prototypeNote: "Opens in English. The name and contact details are fictional, and dish photos are illustrative.",
    facts: [{label: "Role", value: "Structure, visual direction and interface, through to the working website."}, {label: "Type", value: "Website proposal."}, {label: "Languages", value: "Italian and English."}, {label: "Main use", value: "Reading the menu on a phone."}],
    decisions: [{title: "Photo, name and price first", text: "That is what people compare when choosing. Everything else waits for a tap."}, {title: "A direct entrance from the QR code", text: "Whoever scans it at the table goes straight to the menu, without the opening image."}, {title: "When in doubt, hide the dish", text: "The allergen filter also removes dishes whose allergens are unknown, and says so. Not knowing is never shown as safe."}],
    summary: "A bilingual website proposal for a seafood restaurant, where the home page is the menu.",
  },
  {
    id: "terrabrada-mx-park",
    shortTitle: "Terrabrada MX Park",
    company: "Website proposal",
    brand: "independent",
    title: "Taking riders from curiosity to a booking message",
    intro: "A website proposal for Terrabrada MX Park, a motocross track in Puglia, Italy. It presents the track, answers the first questions and prepares the booking message on WhatsApp.",
    tags: ["Web Design", "UX/UI", "Mobile first", "Motion", "Italian and English"],
    categories: ["websites"],
    metrics: [],
    problem: {lead: "Someone who wants to ride needs a few answers before leaving home: what can I ride, do I need my own bike, and is the track open?", points: ["People who do not own a bike may give up before asking whether they can rent one.", "A booking depends on the team’s confirmation, so the site cannot promise a place by itself."]},
    discovery: {lead: "I organized the content around the rider’s questions, not around the club’s structure.", points: ["The track offers three disciplines: motocross, enduro and minicross.", "Bike rental, weather and location decide whether the trip happens."]},
    solution: {lead: "A bold visual identity gets attention, and every section leads to the same next step: talk to the team.", points: []},
    results: {lead: "The result is a bilingual website with one clear path from the first screen to the conversation with the track.", points: ["In a local mobile test with Lighthouse, it scored 95 for performance and 100 for accessibility, best practices and SEO.", "Automated tests covered the language switch, the form, the gallery and four screen widths.", "There are no visit or booking figures to report."]},
    coverImage: {src: "/projects/terrabrada-mx-park/covercard-09.png", alt: "Terrabrada MX Park on two phones: the opening screen and the booking form", fit: "contain", aspectRatio: 1394 / 1750},
    images: [{src: "/projects/terrabrada-mx-park/imgcard9-1.png", alt: "Terrabrada MX Park home page on desktop and phone", caption: "The opening says what it is, where it is and whether the track is open.", fit: "cover", aspectRatio: 2227 / 1509}, {src: "/projects/terrabrada-mx-park/imgcard9-2.png", alt: "Disciplines and bike rental on a phone", caption: "Three ways to ride, and an answer for people without a bike.", fit: "cover", aspectRatio: 2227 / 1509}, {src: "/projects/terrabrada-mx-park/imgcard9-3.png", alt: "Booking form on desktop and phone", caption: "The form prepares the message; the team confirms the booking.", fit: "cover", aspectRatio: 2227 / 1509}],
    prototypeUrl: "/terrabrada-mx-park/en/",
    liveKind: "website",
    prototypeNote: "Opens in English. The name and contact details are fictional, and images were generated with AI.",
    facts: [{label: "Role", value: "Structure, visual direction and interface, through to the working website."}, {label: "Type", value: "Website proposal."}, {label: "Languages", value: "Italian and English."}, {label: "Main use", value: "Asking for a day on the track or a rental bike."}],
    decisions: [{title: "Rental gets its own place", text: "“No bike?” has its own section and button, because it is the doubt that could end the visit."}, {title: "The form prepares, the team confirms", text: "It gathers date, discipline and number of people, then opens WhatsApp with the message ready. The site never says a booking is confirmed."}, {title: "Track status in plain sight", text: "The first screen shows whether the track is open, and the team can change the notice in bad weather."}, {title: "Motion that can be turned off", text: "Animations add energy, but visitors can pause them, and the site respects the reduced-motion setting."}],
    summary: "A bilingual website proposal for a motocross track, from the first look to a booking message on WhatsApp.",
  },
];
