import { SRC, a, info, table, tip, verify, warn, type SeedArticle } from "./helpers";

const TICKET_CTA = { key: "pompeii-tickets", title: "Ready to book?", text: "Check ticket options and availability for your date.", label: "View availability" };

export const PLAN: SeedArticle[] = [
  {
    category: "plan-your-visit",
    slug: "opening-hours",
    title: "Pompeii Opening Hours: How Seasonal Times and Last Entry Work",
    excerpt: "How Pompeii’s opening hours change between summer and winter, when last entry is, which days the site closes and how to check today’s times.",
    summary: "Pompeii Archaeological Park opens every morning and closes earlier in winter than in summer, with last entry well before closing time. It closes on a few public holidays. Exact times change by season and are published on the official park website — check them for your date.",
    featured: true,
    focusKeyword: "Pompeii opening hours",
    secondaryKeywords: "Pompeii opening times, Pompeii last entry, is Pompeii open today",
    tags: ["Opening hours", "Official information"],
    quickFacts: [
      { label: "Pattern", value: "Longer hours in summer, shorter in winter" },
      { label: "Last entry", value: "Well before closing — check the official time" },
      { label: "Closed", value: "Selected public holidays (check the official calendar)" },
      { label: "Official source", value: "pompeiisites.org" },
    ],
    content: `<p>Pompeii follows a seasonal timetable. The site opens in the morning all year, but closing time shifts with daylight — later from spring to autumn, earlier in the winter months.</p>
${verify("We deliberately don’t list exact hours here because they change by season and occasionally at short notice. Check today’s opening and last-entry times on the " + a(SRC.park.url, "official park website") + ".")}
<h2>How the timetable works</h2>
${table(["Period", "What to expect"], [["Summer season (roughly spring to autumn)", "Later closing time; busiest months"], ["Winter season", "Earlier closing; quieter, cooler, shorter days"], ["Last entry", "Typically some time before closing — the exact cut-off is published"], ["Public holidays", "Closed on a few specific days; open on others"]])}
<h2>Last entry vs closing time</h2>
<p>Last entry is the latest time you can go through the gate. Staff start clearing the site towards closing time, and the furthest areas — such as the Villa of the Mysteries or the amphitheatre — can be a 20–30 minute walk from the exits. If you arrive close to last entry you will see very little.</p>
${tip("Aim to enter at opening time. You get cooler temperatures, softer light and the main sights before tour groups arrive. Read " + a("/plan-your-visit/best-time-to-visit/", "the best time to visit Pompeii") + ".")}
<h2>Closures and partial closures</h2>
<ul><li>Individual houses open on rotation, so not every building is accessible every day.</li><li>Areas can close temporarily for excavation, restoration or safety after bad weather.</li><li>Strikes and staff assemblies occasionally affect opening; they are usually announced in advance.</li></ul>
<h2>Plan the rest of your day around the hours</h2>
<p>If you are coming by train, check the return times too — see <a href="/plan-your-visit/how-to-get-there/">how to get to Pompeii</a>. For a sense of how much time to allow inside, read <a href="/plan-your-visit/how-long-to-spend/">how long to spend at Pompeii</a>.</p>`,
    faqs: [
      { q: "What time does Pompeii open?", a: "Pompeii opens in the morning every day it is open. The exact opening, closing and last-entry times vary by season and are published on the official park website." },
      { q: "Is Pompeii open on Sundays?", a: "Generally yes. Some Sundays may have special conditions such as free entry, which can mean bigger crowds. Check the official calendar." },
      { q: "When is the last entry to Pompeii?", a: "Last entry is set some time before closing and changes with the season. Check the official site and arrive well before it." },
    ],
    sources: [SRC.park],
    cta: TICKET_CTA,
    related: ["plan-your-visit/best-time-to-visit", "plan-your-visit/how-long-to-spend", "pompeii-tickets/official-tickets"],
  },
  {
    category: "plan-your-visit",
    slug: "how-to-get-there",
    title: "How to Get to Pompeii: Train, Car and Tour Options",
    excerpt: "The main ways to reach Pompeii’s ruins — Circumvesuviana train, Trenitalia, car and organised transfers — and which entrance each one serves.",
    summary: "The easiest way to reach the ruins is the Circumvesuviana train on the Naples–Sorrento line to Pompei Scavi – Villa dei Misteri station, a short walk from the Porta Marina entrance. Trenitalia’s station in modern Pompei is closer to the Piazza Anfiteatro entrance. Driving is possible, with paid car parks near the entrances.",
    featured: true,
    focusKeyword: "how to get to Pompeii",
    secondaryKeywords: "Circumvesuviana Pompeii, Pompei Scavi station, Pompeii by train",
    tags: ["Transport", "Train", "Naples", "Sorrento"],
    quickFacts: [
      { label: "Best station", value: "Pompei Scavi – Villa dei Misteri (Circumvesuviana, Naples–Sorrento line)" },
      { label: "Nearest entrance", value: "Porta Marina, a few minutes’ walk" },
      { label: "Alternative", value: "Trenitalia station “Pompei” — closer to Piazza Anfiteatro" },
      { label: "Operator", value: "EAV runs the Circumvesuviana" },
    ],
    content: `<p>Pompeii is about 25 km south-east of Naples, between the city and the Sorrento peninsula. The ruins sit right beside the modern town of Pompei, and two railway lines stop nearby.</p>
<h2>By Circumvesuviana train (most visitors)</h2>
<p>The Circumvesuviana is a regional commuter railway run by EAV. Its <strong>Naples–Sorrento</strong> line stops at <strong>Pompei Scavi – Villa dei Misteri</strong>, the station closest to the Porta Marina entrance. Trains start from Napoli Porta Nolana and also stop at Napoli Piazza Garibaldi, beneath Napoli Centrale station.</p>
${info("Be careful with names: there is also a Circumvesuviana station called “Pompei Santuario” on a different line, and a Trenitalia station called “Pompei”. For the main entrance, you want Pompei <em>Scavi</em> (scavi = excavations).")}
<ul><li>Trains are frequent but can be crowded and are basic in comfort.</li><li>Buy a ticket before boarding and validate it if required.</li><li>A seasonal tourist service with reserved seats has run on the same line in some years — check EAV for current availability.</li></ul>
${verify("Timetables, fares and any tourist services are published by " + a(SRC.eav.url, "EAV") + ". Check them before travelling, especially your return train.")}
<h2>By Trenitalia regional train</h2>
<p>Trenitalia regional trains on the Naples–Salerno line stop at <strong>Pompei</strong> station in the modern town, near the Sanctuary and a short walk from the <strong>Piazza Anfiteatro</strong> entrance. It is a good option if you are coming from Salerno or the Amalfi Coast side.</p>
<h2>By car</h2>
<p>Pompeii is reached from the A3 Naples–Salerno motorway (exit Pompei Ovest or Pompei Est, depending on the entrance). Private paid car parks cluster near the entrances. Traffic around Naples can be heavy, so allow extra time.</p>
${warn("Ignore touts who wave cars into “official” parking far from the gates. Choose a car park with clearly displayed prices.")}
<h2>By tour or transfer</h2>
<p>Day trips from Naples, Sorrento, the Amalfi Coast and even Rome include transport, which removes the train logistics. See our guides from <a href="/travel-guide/from-naples/">Naples</a>, <a href="/travel-guide/from-sorrento/">Sorrento</a> and <a href="/travel-guide/from-rome/">Rome</a>.</p>
<h2>Which entrance?</h2>
${table(["Entrance", "Nearest transport", "Notes"], [["Porta Marina", "Pompei Scavi (Circumvesuviana)", "Main entrance; busiest; leads quickly to the Forum"], ["Piazza Esedra", "Pompei Scavi", "Near Porta Marina"], ["Piazza Anfiteatro", "Pompei (Trenitalia)", "Often quieter; starts at the amphitheatre"]])}
${verify("Entrances in use can change. Check which gates are open on the " + a(SRC.park.url, "official website") + ".")}`,
    faqs: [
      { q: "Which station do I need for Pompeii ruins?", a: "Pompei Scavi – Villa dei Misteri on the Circumvesuviana Naples–Sorrento line, next to the Porta Marina entrance." },
      { q: "Can I walk from the station to the ruins?", a: "Yes. Pompei Scavi station is a few minutes’ walk from the Porta Marina entrance." },
      { q: "Is there parking at Pompeii?", a: "There are several private paid car parks near the entrances. Check prices before you leave the car." },
    ],
    sources: [SRC.eav, SRC.trenitalia, SRC.park],
    cta: { key: "naples-pompeii-day-trip", title: "Prefer not to take the train?", text: "Compare day trips that include transport from Naples or Sorrento.", label: "Compare day trips" },
    related: ["travel-guide/from-naples", "travel-guide/from-sorrento", "plan-your-visit/opening-hours"],
  },
  {
    category: "plan-your-visit",
    slug: "best-time-to-visit",
    title: "The Best Time to Visit Pompeii (Season, Day and Hour)",
    excerpt: "When to visit Pompeii for fewer crowds and bearable heat — the best months, days of the week and time of day, with what to expect each season.",
    summary: "The best time to visit Pompeii is early morning in spring (April–May) or autumn (late September–October), when temperatures are moderate. Summer is hot with little shade; winter is quiet but has shorter opening hours. Arrive at opening time whatever the season.",
    focusKeyword: "best time to visit Pompeii",
    tags: ["Crowds", "Weather", "Planning"],
    content: `<p>Pompeii is an open-air site with very little shade, so weather and crowds shape the experience more than at most museums. The best visit combines a mild season with an early start.</p>
<h2>By season</h2>
${table(["Season", "Weather", "Crowds", "Verdict"], [["Spring (Apr–May)", "Warm, comfortable", "Busy, especially school trips and holidays", "Excellent"], ["Summer (Jun–Aug)", "Hot; little shade", "Very busy", "Go at opening time"], ["Autumn (Sep–Oct)", "Warm to mild", "Busy into October", "Excellent"], ["Winter (Nov–Mar)", "Cool, some rain", "Quietest", "Good — shorter days"]])}
<h2>By day of the week</h2>
<p>Weekdays are generally calmer than weekends. Days with free entry or special events bring large crowds. Cruise ships calling at Naples or Sorrento can also send big groups on the same morning.</p>
<h2>By time of day</h2>
<ol><li><strong>Opening time</strong> — coolest, quietest, best light. The clear winner.</li><li><strong>Late morning to mid-afternoon</strong> — peak crowds and heat.</li><li><strong>Late afternoon</strong> — calmer and cooler, but leave enough time before <a href="/plan-your-visit/opening-hours/">last entry and closing</a>.</li></ol>
${warn("In summer, carry plenty of water, a hat and sun cream. Heat exhaustion is a real risk on long walks across stone streets.")}
${tip("Combine an early Pompeii visit with an afternoon at the beach in Sorrento or a lunch break in town — see our " + a("/travel-guide/pompeii-itinerary/", "one-day itinerary") + ".")}`,
    faqs: [
      { q: "What month is best for Pompeii?", a: "April, May, late September and October usually offer the best balance of weather and daylight." },
      { q: "Is Pompeii worth visiting in winter?", a: "Yes. It is much quieter and cooler, though opening hours are shorter and some days are rainy." },
    ],
    sources: [SRC.park],
    cta: TICKET_CTA,
    related: ["plan-your-visit/opening-hours", "pompeii-tickets/skip-the-line", "travel-guide/pompeii-travel-tips"],
  },
  {
    category: "plan-your-visit",
    slug: "how-long-to-spend",
    title: "How Long to Spend at Pompeii: 2 Hours, Half a Day or All Day",
    excerpt: "How much time you need at Pompeii, what you can realistically see in two hours, half a day or a full day, and how to plan your route.",
    summary: "Plan at least three to four hours for a first visit to Pompeii. Two hours covers only the Forum area and a few nearby houses. A full day lets you add the amphitheatre, the Villa of the Mysteries and quieter streets at an unhurried pace.",
    featured: true,
    focusKeyword: "how long to spend at Pompeii",
    secondaryKeywords: "how much time Pompeii, Pompeii half day, Pompeii route",
    tags: ["Planning", "Itinerary"],
    quickFacts: [
      { label: "Minimum", value: "About 2 hours (Forum area only)" },
      { label: "Recommended", value: "3–4 hours for a first visit" },
      { label: "Enthusiasts", value: "A full day" },
      { label: "Walking", value: "Several kilometres on uneven paving" },
    ],
    content: `<p>The excavated area of Pompeii is huge — a whole Roman town, much of it open to visitors. How long you need depends on how much walking you want and how deeply you want to look.</p>
<h2>What you can see in…</h2>
<h3>Two hours</h3>
<p>Enter at Porta Marina, explore the <a href="/what-to-see/pompeii-forum/">Forum</a> and the <a href="/what-to-see/temple-of-apollo/">Temple of Apollo</a>, the Forum Baths and a short loop of nearby streets. You will leave wanting more.</p>
<h3>Half a day (3–4 hours)</h3>
<p>Add the <a href="/what-to-see/house-of-the-faun/">House of the Faun</a>, a bakery, the <a href="/what-to-see/ancient-theatres/">theatres</a> and a stretch of the Via dell’Abbondanza. This is the right length for most first visits.</p>
<h3>A full day</h3>
<p>Walk on to the amphitheatre and the Great Palaestra, see the <a href="/what-to-see/plaster-casts/">plaster casts</a> in the Garden of the Fugitives, and finish at the <a href="/what-to-see/villa-of-the-mysteries/">Villa of the Mysteries</a>. Build in a long lunch break.</p>
${table(["Time", "Covers", "Walking"], [["2 hours", "Forum area", "Light"], ["3–4 hours", "Forum, houses, theatres, main street", "Moderate"], ["Full day", "Most highlights incl. amphitheatre and Villa of the Mysteries", "Long"]])}
${tip("Pick up a map at the entrance or download the park’s map before you go. Mark the three or four places you most want to see, then link them with a route rather than wandering.")}
${info("If you only have a few hours and want to avoid planning, a " + a("/pompeii-tours/guided-tours/", "guided tour") + " covers the essentials efficiently.")}`,
    faqs: [
      { q: "Is 2 hours enough for Pompeii?", a: "Two hours is enough for the Forum area and a few nearby buildings, but most visitors find three to four hours far more satisfying." },
      { q: "Can you see Pompeii and Herculaneum in one day?", a: "It is possible but tiring. Allow about four hours for Pompeii and two to three for Herculaneum, and start early." },
    ],
    sources: [SRC.park],
    cta: { key: "pompeii-guided-tours", title: "Short on time?", text: "A guided tour covers the essentials in two to three hours.", label: "Compare tours" },
    related: ["travel-guide/pompeii-itinerary", "pompeii-and-herculaneum", "what-to-see/pompeii-forum"],
  },
  {
    category: "plan-your-visit",
    slug: "accessibility",
    title: "Accessibility at Pompeii: Step-Free Routes and Practical Advice",
    excerpt: "What visitors with reduced mobility, wheelchair users and families with pushchairs should know about Pompeii’s terrain, accessible routes and services.",
    summary: "Pompeii’s original Roman streets are uneven, with high kerbs and large paving stones, but the park has created a step-free accessible route linking many key sights. Check the current accessible itinerary, entrance and services on the official website before you visit.",
    focusKeyword: "Pompeii accessibility",
    secondaryKeywords: "Pompeii wheelchair, Pompeii reduced mobility, Pompeii accessible route",
    tags: ["Accessibility", "Families"],
    content: `<p>Pompeii was built for Roman carts, not wheelchairs. Streets are paved with large, uneven volcanic stones, pavements are high and many houses have thresholds or steps. That said, a visit is possible with planning.</p>
<h2>The accessible route</h2>
<p>The park has developed a dedicated step-free itinerary, using ramps and smoother surfaces, that connects a number of the main sights. It is the best starting point for wheelchair users and visitors who struggle with uneven ground.</p>
${verify("The accessible route’s length, starting entrance, included sights and any accessibility services are published by the park. Check the " + a(SRC.park.url, "official website") + " for current details and any temporary changes.")}
<h2>Practical tips</h2>
<ul><li><strong>Go early</strong> to avoid heat and crowds on narrow sections.</li><li><strong>Bring a companion</strong> — some ramps are long and some surfaces are still rough.</li><li><strong>Plan rest stops</strong>: shade and benches are limited.</li><li><strong>Pushchairs</strong>: a sturdy, large-wheeled model or a carrier works better than a lightweight stroller.</li></ul>
<h2>Reduced and free tickets</h2>
<p>Italian state sites usually offer free or reduced entry for visitors with disabilities and, in many cases, one companion. Eligibility and documentation requirements are set nationally and by the park.</p>
${verify("Confirm ticket eligibility and what documents to bring on the official website.")}
<h2>A private guide can help</h2>
<p>A <a href="/pompeii-tours/private-tours/">private guide</a> can plan a route around the accessible itinerary and your pace. See also <a href="/plan-your-visit/facilities/">facilities at Pompeii</a> for toilets and rest areas.</p>`,
    faqs: [
      { q: "Is Pompeii wheelchair accessible?", a: "Partly. The ancient streets are very uneven, but the park has created a step-free accessible route linking several key sights. Check current details on the official website." },
      { q: "Can I bring a pushchair to Pompeii?", a: "Yes, but the paving is rough. A sturdy pushchair or a baby carrier is recommended." },
    ],
    sources: [SRC.park],
    cta: { key: "pompeii-private-tours", title: "Plan a route at your pace", text: "Private guides can adapt the visit to mobility needs.", label: "Check private guides" },
    related: ["plan-your-visit/facilities", "pompeii-tours/private-tours", "travel-guide/pompeii-with-kids"],
  },
  {
    category: "plan-your-visit",
    slug: "facilities",
    title: "Facilities at Pompeii: Toilets, Food, Water and Bags",
    excerpt: "What facilities you will find inside Pompeii — toilets, refreshments, drinking water, cloakroom and bag rules — and what to bring with you.",
    summary: "Pompeii has toilets near the entrances and at a few points inside, a café-restaurant area near the Forum and drinking-water fountains along some streets. Large bags may have to be left at the cloakroom. Bring water, sun protection and comfortable shoes.",
    focusKeyword: "Pompeii facilities",
    tags: ["Planning", "Practical tips"],
    content: `<p>Pompeii is a working archaeological park rather than a theme park, so facilities are spaced out across a large area. Knowing where they are saves a lot of walking.</p>
<h2>Toilets</h2>
<p>Toilets are located near the main entrances and at a few points inside the site, including the area around the Forum. Queues build at peak times, so use them when you pass.</p>
<h2>Food and drink</h2>
<p>There is a café and self-service restaurant area inside the site, near the Forum. Choice is limited and it gets busy at lunchtime. Many visitors bring a picnic; check current rules on eating inside the site and use designated areas.</p>
<h2>Drinking water</h2>
<p>Drinking-water fountains stand on some streets — a fitting echo of the Roman public fountains you will pass. Bring a refillable bottle, especially in summer.</p>
<h2>Bags, cloakroom and what you can bring</h2>
${verify("The park limits the size of bags that can be taken inside; larger items go to the cloakroom. Size limits and rules on drones, tripods and food are published on the " + a(SRC.park.url, "official website") + ".")}
<h2>What to bring</h2>
${table(["Item", "Why"], [["Water bottle", "Long walks with little shade"], ["Hat and sun cream", "Most streets are fully exposed"], ["Comfortable, grippy shoes", "Polished, uneven paving"], ["Offline map", "Patchy signal, limited signage"], ["Light rain layer (winter)", "Few covered areas"]])}
${tip("Wear shoes with good grip. The volcanic paving stones are smooth and can be slippery, especially after rain.")}
<p>For step-free routes see <a href="/plan-your-visit/accessibility/">accessibility at Pompeii</a>. For general advice read our <a href="/travel-guide/pompeii-travel-tips/">Pompeii travel tips</a>.</p>`,
    faqs: [
      { q: "Is there food inside Pompeii?", a: "Yes, there is a café and self-service restaurant area near the Forum, though choice is limited and it is busy at lunchtime." },
      { q: "Can I take a backpack into Pompeii?", a: "Small backpacks are usually fine; larger bags may need to go to the cloakroom. Check the current size limits on the official website." },
    ],
    sources: [SRC.park],
    related: ["travel-guide/pompeii-travel-tips", "plan-your-visit/accessibility", "plan-your-visit/how-long-to-spend"],
  },
];
