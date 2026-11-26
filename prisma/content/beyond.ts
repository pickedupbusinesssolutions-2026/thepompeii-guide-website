import { SRC, a, info, table, tip, verify, warn, type SeedArticle } from "./helpers";

export const BEYOND: SeedArticle[] = [
  {
    category: "pompeii-and-beyond",
    slug: "pompeii-and-vesuvius",
    rootLevel: true,
    title: "Pompeii and Vesuvius in One Day: How to Plan It",
    excerpt: "How to combine Pompeii with a walk to the crater of Mount Vesuvius — transport between the two, crater-trail tickets, timings and what to expect at the top.",
    summary: "You can visit Pompeii and climb Vesuvius in one day by taking a bus from Pompeii to the car park below the crater and walking the summit trail, which takes roughly 30–45 minutes uphill. Crater-trail tickets must be booked online in advance with the Vesuvius National Park. Many visitors book a combined tour that includes transport.",
    featured: true,
    focusKeyword: "Pompeii and Vesuvius",
    secondaryKeywords: "Vesuvius from Pompeii, Pompeii Vesuvius tour, climb Vesuvius",
    tags: ["Vesuvius", "Day trip", "Eruption"],
    quickFacts: [
      { label: "Vesuvius height", value: "About 1,281 m" },
      { label: "Last eruption", value: "1944" },
      { label: "Summit walk", value: "Roughly 30–45 minutes uphill on a gravel path" },
      { label: "Crater tickets", value: "Booked online in advance via the Vesuvius National Park" },
    ],
    content: `<p>Standing on the rim of the volcano that destroyed Pompeii — and looking down on the bay where the town once stood — gives the ruins a whole new meaning. Combining the two in a day is popular and very doable with an early start.</p>
<h2>How the day works</h2>
<ol><li><strong>Morning: Pompeii</strong> — visit the ruins early, while it’s cool.</li><li><strong>Midday: transfer</strong> — buses run from near Pompeii (and from Ercolano) up to the car park below the summit.</li><li><strong>Afternoon: crater walk</strong> — a steady climb on a wide gravel path to the rim.</li></ol>
${verify("Crater access requires a ticket booked online in advance with a time slot, and the trail closes in bad weather or high winds. Check the " + a(SRC.vesuvius.url, "Vesuvius National Park website") + " and bus timetables before you go.")}
<h2>What to expect at the top</h2>
<p>The trail climbs the cone to the crater rim, where you look into a vast steaming hollow and out across the Bay of Naples. The path is steep in places and exposed, with no shade.</p>
${warn("Wear sturdy shoes and bring water and a layer — it is often windy and noticeably cooler at the top than in Pompeii.")}
<h2>Independent or tour?</h2>
${table(["", "Independent", "Combined tour"], [["Transport", "Public or private bus from Pompeii/Ercolano", "Included"], ["Crater ticket", "Book yourself online", "Often included"], ["Flexibility", "High", "Fixed schedule"], ["Effort", "More planning", "Minimal"]])}
${tip("If you only have one day and want to see both well, a combined tour removes the timing risk of matching buses with your crater time slot.")}
<h2>Why Vesuvius matters to Pompeii</h2>
<p>In AD 79, the eruption sent a column of ash and pumice high into the sky before collapsing into pyroclastic flows that buried Pompeii and Herculaneum. Read how the victims were preserved in <a href="/what-to-see/plaster-casts/">the plaster casts</a>.</p>`,
    faqs: [
      { q: "Can you do Pompeii and Vesuvius in one day?", a: "Yes. Visit Pompeii in the morning, take a bus up the volcano and walk the crater trail in the afternoon. Book the crater ticket online in advance." },
      { q: "How hard is the walk up Vesuvius?", a: "It is a steady uphill walk on a gravel path, roughly 30–45 minutes for most people. It is steep in places and exposed, so wear good shoes." },
    ],
    sources: [SRC.vesuvius, SRC.park, SRC.eav],
    cta: { key: "pompeii-vesuvius-tour", title: "Pompeii & Vesuvius tours", text: "Combined tours with transport between the ruins and the crater trail.", label: "See combined tours" },
    related: ["pompeii-and-herculaneum", "pompeii-day-trips", "what-to-see/plaster-casts"],
  },
  {
    category: "pompeii-and-beyond",
    slug: "pompeii-and-herculaneum",
    rootLevel: true,
    title: "Pompeii vs Herculaneum: Which to Visit (or How to See Both)",
    excerpt: "How Pompeii and Herculaneum differ, which one suits you, and how to see both in one day by train on the Circumvesuviana.",
    summary: "Pompeii is a large town showing the scale of Roman urban life; Herculaneum is much smaller but better preserved, with upper floors, wooden beams and vivid interiors. Both are on the Circumvesuviana line (Pompei Scavi and Ercolano Scavi stations). Seeing both in one day is possible with an early start.",
    featured: true,
    focusKeyword: "Pompeii and Herculaneum",
    secondaryKeywords: "Pompeii vs Herculaneum, Herculaneum from Pompeii, Ercolano",
    tags: ["Herculaneum", "Day trip", "Comparison"],
    content: `<p>Both towns were destroyed by the same eruption in AD 79, but in different ways — and that difference makes them very different visits.</p>
<h2>How they differ</h2>
${table(["", "Pompeii", "Herculaneum"], [["Size", "Very large — a whole town", "Compact — a few blocks excavated"], ["Preservation", "Buried by ash and pumice; many roofs lost", "Buried deeper by pyroclastic flows; upper floors, wood and furniture survive"], ["Time needed", "3–4 hours minimum", "2–3 hours"], ["Crowds", "Busy", "Usually calmer"], ["Best for", "Scale and street life", "Detail and atmosphere"]])}
<h2>Which should you choose?</h2>
<ul><li><strong>First visit, one site only:</strong> Pompeii, for its scale and famous sights.</li><li><strong>Short on time or heat-sensitive:</strong> Herculaneum is smaller and easier.</li><li><strong>Love interiors and detail:</strong> Herculaneum’s preservation is extraordinary.</li></ul>
<h2>Seeing both in one day</h2>
<ol><li>Start at Pompeii at opening time; allow about four hours.</li><li>Take the Circumvesuviana from Pompei Scavi to <strong>Ercolano Scavi</strong>.</li><li>Walk downhill (about 10 minutes) to the Herculaneum entrance and spend two to three hours.</li></ol>
${info("Herculaneum is managed by its own archaeological park, separate from Pompeii — tickets are usually bought separately. See " + a("/pompeii-tickets/combined-tickets/", "combined tickets") + ".")}
${verify("Check opening hours for both sites on your date, and the train timetable on " + a(SRC.eav.url, "EAV") + ".")}
${tip("Do Herculaneum second: it is smaller and calmer, which is welcome after a long morning at Pompeii.")}`,
    faqs: [
      { q: "Is Herculaneum better than Pompeii?", a: "It is better preserved but much smaller. Pompeii shows the scale of a Roman town; Herculaneum shows remarkable detail. Many visitors enjoy both." },
      { q: "How do I get from Pompeii to Herculaneum?", a: "Take the Circumvesuviana Naples–Sorrento line from Pompei Scavi to Ercolano Scavi, then walk about 10 minutes downhill to the site." },
    ],
    sources: [SRC.unesco, SRC.eav, SRC.park],
    cta: { key: "pompeii-herculaneum-tour", title: "Pompeii & Herculaneum tours", text: "See both sites in a day with transport and guides included.", label: "Compare combined tours" },
    related: ["pompeii-tickets/combined-tickets", "pompeii-and-vesuvius", "plan-your-visit/how-long-to-spend"],
  },
  {
    category: "pompeii-and-beyond",
    slug: "pompeii-and-amalfi-coast",
    rootLevel: true,
    title: "Pompeii and the Amalfi Coast: How to Combine Them",
    excerpt: "How to fit Pompeii into an Amalfi Coast trip — the best bases, transport via Sorrento or Salerno, and whether to do both in one day.",
    summary: "Pompeii and the Amalfi Coast are best combined over two days rather than one. From the coast, reach Pompeii via Sorrento (Circumvesuviana train) or via Salerno (regional train). Organised tours can do both in a long day, but time on the coast is short.",
    focusKeyword: "Pompeii and Amalfi Coast",
    tags: ["Amalfi Coast", "Sorrento", "Day trip"],
    content: `<p>Pompeii sits between Naples and the Sorrento peninsula, so it slots naturally into an Amalfi Coast holiday. The challenge is the coast road: beautiful, but slow and busy in season.</p>
<h2>Best bases</h2>
${table(["Base", "Getting to Pompeii", "Notes"], [["Sorrento", "Circumvesuviana direct to Pompei Scavi", "Easiest; trains start here"], ["Positano / Amalfi", "Bus or boat to Sorrento or Salerno, then train", "Allow plenty of time"], ["Salerno", "Regional train to Pompei", "Good for the eastern end of the coast"]])}
<h2>Two days, not one</h2>
<p>Trying to see Pompeii and several coastal towns in one day means hours on buses and very little time anywhere. A better plan is a morning at Pompeii, an afternoon in Sorrento, and a separate day for Positano, Amalfi or Ravello.</p>
${warn("Coastal roads are narrow and traffic is heavy in summer. Allow generous buffers if you have a train to catch afterwards.")}
<h2>Organised tours</h2>
<p>Some tours combine Pompeii with a drive along the coast in a single day. They are convenient but long — check how much time you get at each stop.</p>
${verify("Ferry and coastal bus services are seasonal. Check current timetables before planning a route that depends on them.")}
${tip("Read " + a("/travel-guide/from-sorrento/", "Sorrento to Pompeii") + " for the simplest version of this trip.")}`,
    faqs: [{ q: "Can you do Pompeii and the Amalfi Coast in one day?", a: "Only on a long organised tour, with limited time at each stop. Two days is far more enjoyable." }],
    sources: [SRC.eav, SRC.trenitalia],
    cta: { key: "amalfi-pompeii-tour", title: "Pompeii & coast tours", text: "Compare tours that combine Pompeii with Sorrento or the Amalfi Coast.", label: "See tour options" },
    related: ["travel-guide/from-sorrento", "pompeii-day-trips", "pompeii-and-vesuvius"],
  },
  {
    category: "pompeii-and-beyond",
    slug: "pompeii-day-trips",
    rootLevel: true,
    title: "Day Trips Around Pompeii: Where to Go Next",
    excerpt: "The best day trips to pair with Pompeii — Herculaneum, Vesuvius, Oplontis, Naples’ archaeological museum, Sorrento, Capri and Paestum — and how to reach them.",
    summary: "The best trips to combine with Pompeii are Herculaneum and Vesuvius (same eruption), the Roman villa at Oplontis (one stop away), the National Archaeological Museum of Naples (home to Pompeii’s treasures), Sorrento and Capri for the coast, and the Greek temples of Paestum south of Salerno.",
    focusKeyword: "Pompeii day trips",
    tags: ["Day trips", "Herculaneum", "Vesuvius", "Naples museum"],
    content: `<p>Pompeii is one stop on a remarkable stretch of coast. These are the trips that pair best with it, grouped by theme.</p>
<h2>The eruption of AD 79</h2>
<ul><li><strong><a href="/pompeii-and-herculaneum/">Herculaneum</a></strong> — smaller and better preserved, on the same train line.</li><li><strong><a href="/pompeii-and-vesuvius/">Mount Vesuvius</a></strong> — walk to the crater rim.</li><li><strong>Oplontis (Villa Poppaea)</strong> — a luxurious villa with outstanding wall paintings at Torre Annunziata.</li></ul>
<h2>Pompeii’s treasures</h2>
<ul><li><strong>National Archaeological Museum of Naples</strong> — the Alexander Mosaic, frescoes, statues and everyday objects from Pompeii and Herculaneum. See <a href="/travel-guide/from-naples/">Naples to Pompeii</a>.</li></ul>
<h2>The coast</h2>
<ul><li><strong>Sorrento</strong> — the end of the Circumvesuviana, with cliff-top views.</li><li><strong>Capri</strong> — boats from Sorrento and Naples.</li><li><strong><a href="/pompeii-and-amalfi-coast/">The Amalfi Coast</a></strong> — best as a separate day.</li></ul>
<h2>Further afield</h2>
<ul><li><strong>Paestum</strong> — some of the best-preserved Greek temples anywhere, reached by train from Salerno.</li><li><strong>Royal Palace of Caserta</strong> — a vast Bourbon palace and gardens north of Naples.</li></ul>
${info("Several of the villas around Pompeii are managed by the same archaeological park and may be covered by " + a("/pompeii-tickets/combined-tickets/", "combined tickets") + ".")}
${verify("Opening days and hours of smaller sites can be limited. Check before travelling.")}`,
    faqs: [{ q: "What is the best day trip from Pompeii?", a: "Herculaneum and Vesuvius are the most natural pairings, as both are linked to the eruption of AD 79 and are easy to reach from Pompeii." }],
    sources: [SRC.park, SRC.mann, SRC.vesuvius, SRC.campania],
    cta: { key: "naples-pompeii-day-trip", title: "Compare day trips", text: "Tours that combine Pompeii with other sites around the Bay of Naples.", label: "Compare day trips" },
    related: ["pompeii-and-herculaneum", "pompeii-and-vesuvius", "pompeii-tickets/combined-tickets"],
  },
];
