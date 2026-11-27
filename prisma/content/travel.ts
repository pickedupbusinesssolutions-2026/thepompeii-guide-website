import { SRC, a, info, table, tip, verify, warn, type SeedArticle } from "./helpers";

const DAYTRIP_CTA = { key: "naples-pompeii-day-trip", title: "Pompeii day trips", text: "Prefer not to handle trains and tickets yourself? Compare day trips with transport included.", label: "Compare day trips" };

export const TRAVEL: SeedArticle[] = [
  {
    category: "travel-guide",
    slug: "from-naples",
    title: "Naples to Pompeii: Train, Tour and Driving Options",
    excerpt: "How to get from Naples to Pompeii by Circumvesuviana train, Trenitalia, tour or car — which station to use, how long it takes and tips for the journey.",
    summary: "The simplest way from Naples to Pompeii is the Circumvesuviana Naples–Sorrento line from Napoli Porta Nolana or Piazza Garibaldi to Pompei Scavi – Villa dei Misteri. The journey usually takes around 35–40 minutes. Organised day trips with transport are an easy alternative.",
    featured: true,
    focusKeyword: "Naples to Pompeii",
    secondaryKeywords: "Naples to Pompeii train, Circumvesuviana Naples Pompeii, Pompeii from Naples",
    tags: ["Transport", "Naples", "Train", "Day trip"],
    quickFacts: [
      { label: "Best option", value: "Circumvesuviana, Naples–Sorrento line" },
      { label: "Board at", value: "Napoli Porta Nolana or Napoli Piazza Garibaldi (under Napoli Centrale)" },
      { label: "Get off at", value: "Pompei Scavi – Villa dei Misteri" },
      { label: "Typical journey", value: "Around 35–40 minutes (check the timetable)" },
    ],
    content: `<p>Pompeii is an easy half-day or day trip from Naples. Most people take the train, which drops you a few minutes’ walk from the main entrance.</p>
<h2>Option 1: Circumvesuviana train</h2>
<ol><li>Go to <strong>Napoli Piazza Garibaldi</strong> (follow signs for the Circumvesuviana inside Napoli Centrale) or to the line’s first stop, <strong>Napoli Porta Nolana</strong>.</li><li>Take a train on the <strong>Naples–Sorrento</strong> line. Check the destination board: other lines branch off and do not go to the ruins.</li><li>Get off at <strong>Pompei Scavi – Villa dei Misteri</strong>.</li><li>Walk a few minutes to the <strong>Porta Marina</strong> entrance.</li></ol>
${warn("Trains can be crowded. Keep bags in front of you and valuables out of sight, as on any busy commuter line.")}
${verify("Check the latest timetable and fares on " + a(SRC.eav.url, "EAV") + ". Note the time of the last convenient train back to Naples before you go in.")}
<h2>Option 2: Trenitalia regional train</h2>
<p>Regional trains towards Salerno stop at <strong>Pompei</strong> station in the modern town, a short walk from the Piazza Anfiteatro entrance. Services are less frequent but trains are often more comfortable.</p>
<h2>Option 3: Organised day trip</h2>
<p>Day trips from Naples include transport and often a guide and entry ticket. Some combine Pompeii with <a href="/pompeii-and-vesuvius/">Vesuvius</a> or <a href="/pompeii-and-herculaneum/">Herculaneum</a>.</p>
<h2>Option 4: Driving</h2>
<p>Take the A3 towards Salerno and exit at Pompei. Driving in Naples is stressful and parking near the ruins is paid, so the train is usually easier.</p>
${table(["Option", "Comfort", "Flexibility", "Best for"], [["Circumvesuviana", "Basic", "High", "Independent travellers"], ["Trenitalia", "Good", "Medium", "Travellers heading on to Salerno"], ["Day trip", "High", "Low", "Anyone wanting it organised"], ["Car", "High", "High", "Groups exploring the region"]])}
${tip("Visit the National Archaeological Museum in Naples on the same trip — it holds many of Pompeii’s finest mosaics and frescoes, including the Alexander Mosaic from the " + a("/what-to-see/house-of-the-faun/", "House of the Faun") + ".")}`,
    faqs: [
      { q: "How long is the train from Naples to Pompeii?", a: "The Circumvesuviana usually takes around 35–40 minutes from central Naples to Pompei Scavi. Check the current timetable." },
      { q: "Do I need to book the Circumvesuviana in advance?", a: "Regular Circumvesuviana tickets are bought before travel and are not usually for a specific train. Check EAV for current rules and any seasonal tourist services." },
    ],
    sources: [SRC.eav, SRC.trenitalia, SRC.mann],
    cta: DAYTRIP_CTA,
    related: ["plan-your-visit/how-to-get-there", "pompeii-and-vesuvius", "travel-guide/pompeii-itinerary"],
  },
  {
    category: "travel-guide",
    slug: "from-rome",
    title: "Rome to Pompeii: Is a Day Trip Worth It?",
    excerpt: "How to visit Pompeii from Rome in a day by high-speed train or organised tour, realistic timings, and when it’s better to stay overnight near Naples.",
    summary: "You can visit Pompeii from Rome in a day by taking a high-speed train to Naples (about 1 hour 10 minutes on the fastest services) and then the Circumvesuviana to Pompei Scavi. Allow roughly three hours each way door to door. It is a long day; an overnight stay in Naples or Sorrento is more relaxed.",
    focusKeyword: "Rome to Pompeii day trip",
    secondaryKeywords: "Pompeii from Rome, Rome to Pompeii train",
    tags: ["Transport", "Rome", "Train", "Day trip"],
    quickFacts: [
      { label: "Route", value: "High-speed train Rome → Naples, then Circumvesuviana → Pompei Scavi" },
      { label: "Fastest Rome–Naples trains", value: "About 1 hour 10 minutes (check timetables)" },
      { label: "Door to door", value: "Roughly 3 hours each way" },
      { label: "Verdict", value: "Possible, but long — consider staying a night" },
    ],
    content: `<p>Pompeii is about 240 km from Rome. Fast trains make a day trip feasible, but it is a long day with several changes. Here is how to do it — and when not to.</p>
<h2>By train (independent)</h2>
<ol><li>Take a high-speed train (Trenitalia Frecciarossa or Italo) from Roma Termini or Roma Tiburtina to <strong>Napoli Centrale</strong>.</li><li>Walk underground to <strong>Napoli Piazza Garibaldi</strong> for the Circumvesuviana.</li><li>Take the Naples–Sorrento line to <strong>Pompei Scavi – Villa dei Misteri</strong> (around 35–40 minutes).</li></ol>
${verify("Book high-speed tickets in advance for the best fares on " + a(SRC.trenitalia.url, "Trenitalia") + " or " + a(SRC.italo.url, "Italo") + ", and check " + a(SRC.eav.url, "EAV") + " for Circumvesuviana times.")}
<h2>By organised tour</h2>
<p>Coach and train-based tours from Rome handle all transport and tickets. Expect a 12-hour day or more. Check how much time you actually get inside Pompeii — some tours allow only two hours.</p>
<h2>Sample timing</h2>
${table(["Time", "Step"], [["07:00–08:00", "Fast train Rome → Naples"], ["08:30–09:15", "Circumvesuviana to Pompei Scavi"], ["09:15–14:00", "Visit Pompeii (with a lunch break)"], ["14:30–15:15", "Train back to Naples"], ["16:00–17:15", "Fast train Naples → Rome"]])}
<p>These times are an illustration, not a timetable.</p>
<h2>When to stay overnight instead</h2>
<ul><li>You want to see more than the highlights of Pompeii.</li><li>You would like to add <a href="/pompeii-and-herculaneum/">Herculaneum</a> or <a href="/pompeii-and-vesuvius/">Vesuvius</a>.</li><li>You are travelling with children or in summer heat.</li></ul>
${tip("Sorrento makes a pleasant base, with the same train line serving Pompeii and boats to Capri. See " + a("/travel-guide/from-sorrento/", "Sorrento to Pompeii") + ".")}`,
    faqs: [
      { q: "Can you do Pompeii as a day trip from Rome?", a: "Yes, by high-speed train to Naples and then the Circumvesuviana, or on an organised tour. It is a long day of roughly three hours’ travel each way." },
    ],
    sources: [SRC.trenitalia, SRC.italo, SRC.eav],
    cta: { key: "rome-pompeii-day-trip", title: "Day trips from Rome", text: "Compare tours that include all transport and check how long you get inside the site.", label: "See day trips from Rome" },
    related: ["travel-guide/from-naples", "travel-guide/from-sorrento", "plan-your-visit/how-long-to-spend"],
  },
  {
    category: "travel-guide",
    slug: "from-sorrento",
    title: "Sorrento to Pompeii: The Easy Train Trip",
    excerpt: "How to get from Sorrento to Pompeii by Circumvesuviana, bus or tour, how long it takes and how to combine it with a day on the coast.",
    summary: "From Sorrento, take the Circumvesuviana train towards Naples and get off at Pompei Scavi – Villa dei Misteri, usually around 30 minutes. The station is a short walk from the Porta Marina entrance. Sorrento is the line’s terminus, so you can often get a seat.",
    focusKeyword: "Sorrento to Pompeii",
    tags: ["Transport", "Sorrento", "Train", "Amalfi Coast"],
    content: `<p>Sorrento is one of the most comfortable bases for visiting Pompeii. The Circumvesuviana starts here, so you board at the first stop and ride directly to the ruins.</p>
<h2>By Circumvesuviana train</h2>
<ol><li>Board at <strong>Sorrento</strong> station on the Naples–Sorrento line.</li><li>Get off at <strong>Pompei Scavi – Villa dei Misteri</strong>, usually around 30 minutes.</li><li>Walk a few minutes to the <strong>Porta Marina</strong> entrance.</li></ol>
${verify("Check the current timetable and fares on " + a(SRC.eav.url, "EAV") + ".")}
<h2>By tour</h2>
<p>Hotels and agencies in Sorrento sell half-day and full-day tours to Pompeii, sometimes with Vesuvius. They are convenient if you prefer door-to-door transport.</p>
<h2>Combine it with the coast</h2>
<p>Visit Pompeii in the morning and be back in Sorrento for a late lunch and a swim. Or continue on to the <a href="/pompeii-and-amalfi-coast/">Amalfi Coast</a> the next day.</p>
${tip("Trains from Sorrento fill up quickly in summer as they move towards Naples. Boarding at Sorrento gives you the best chance of a seat — on the way back, it’s often standing room.")}`,
    faqs: [{ q: "How long is the train from Sorrento to Pompeii?", a: "Usually around 30 minutes on the Circumvesuviana to Pompei Scavi – Villa dei Misteri. Check the current timetable." }],
    sources: [SRC.eav],
    cta: { key: "amalfi-pompeii-tour", title: "Tours from Sorrento", text: "Half-day and full-day tours to Pompeii with transport from Sorrento.", label: "See tour options" },
    related: ["pompeii-and-amalfi-coast", "plan-your-visit/how-to-get-there", "travel-guide/from-naples"],
  },
  {
    category: "travel-guide",
    slug: "pompeii-itinerary",
    title: "A One-Day Pompeii Itinerary: The Best Route Through the Ruins",
    excerpt: "A practical one-day route through Pompeii — from the Forum to the Villa of the Mysteries — with timings, a half-day version and tips to avoid backtracking.",
    summary: "A good one-day route enters at Porta Marina, explores the Forum and Temple of Apollo, follows the Via dell’Abbondanza to the theatres and the amphitheatre, then loops back past the House of the Faun to finish at the Villa of the Mysteries. For a half day, stop after the theatres.",
    featured: true,
    focusKeyword: "Pompeii itinerary",
    secondaryKeywords: "Pompeii route, Pompeii one day, Pompeii half day itinerary",
    tags: ["Itinerary", "Planning"],
    content: `<p>Pompeii is too big to see everything in a day. This route links the essential sights in a logical loop and leaves time for the streets in between — which is where the city really comes alive.</p>
<h2>Morning: the civic centre</h2>
<ol><li><strong>Porta Marina</strong> — enter early through the old sea gate.</li><li><strong><a href="/what-to-see/temple-of-apollo/">Temple of Apollo</a></strong> — beside the Forum, with copies of the bronze Apollo and Diana.</li><li><strong><a href="/what-to-see/pompeii-forum/">The Forum</a></strong> — Temple of Jupiter, Basilica, Macellum and the granary.</li><li><strong>Forum Baths</strong> — look for the stucco ceilings and the men’s changing rooms.</li></ol>
<h2>Late morning: Via dell’Abbondanza and the theatres</h2>
<ol start="5"><li><strong>Via dell’Abbondanza</strong> — Pompeii’s high street, with shops, bars and painted election notices.</li><li><strong>Stabian Baths</strong> — the oldest baths in the city.</li><li><strong><a href="/what-to-see/ancient-theatres/">The theatres</a></strong> and the Quadriporticus.</li></ol>
${info("Half-day visitors: head back towards the Forum from here, via the House of the Faun, and you will have seen the essentials in around 3–4 hours.")}
<h2>Afternoon: east end and back</h2>
<ol start="8"><li><strong>Amphitheatre and Great Palaestra</strong> — the eastern edge of the city.</li><li><strong>Garden of the Fugitives</strong> — <a href="/what-to-see/plaster-casts/">plaster casts</a> of victims.</li><li><strong><a href="/what-to-see/house-of-the-faun/">House of the Faun</a></strong> — on the way back west.</li><li><strong><a href="/what-to-see/villa-of-the-mysteries/">Villa of the Mysteries</a></strong> — finish outside the Herculaneum Gate.</li></ol>
${table(["Stop", "Suggested time"], [["Forum area & Temple of Apollo", "60 min"], ["Via dell’Abbondanza & Stabian Baths", "45 min"], ["Theatres", "30 min"], ["Lunch break", "45 min"], ["Amphitheatre & Garden of the Fugitives", "60 min"], ["House of the Faun", "20 min"], ["Villa of the Mysteries", "40 min"]])}
${tip("Houses open on rotation. Pick up the day’s list of open buildings at the entrance or check the official website, and adjust the route.")}
${verify("Check that the buildings you most want to see are open on your date on the " + a(SRC.park.url, "official website") + ".")}`,
    faqs: [
      { q: "What is the best route through Pompeii?", a: "Start at Porta Marina and the Forum, follow the Via dell’Abbondanza east to the theatres and amphitheatre, then loop back past the House of the Faun to the Villa of the Mysteries." },
    ],
    sources: [SRC.park],
    cta: { key: "pompeii-guided-tours", title: "Let a guide plan the route", text: "Guided tours cover the highlights efficiently and explain what you are seeing.", label: "Compare guided tours" },
    related: ["plan-your-visit/how-long-to-spend", "what-to-see/pompeii-forum", "what-to-see/villa-of-the-mysteries"],
  },
  {
    category: "travel-guide",
    slug: "pompeii-travel-tips",
    title: "Pompeii Travel Tips: 15 Things to Know Before You Go",
    excerpt: "Practical, tested advice for visiting Pompeii — what to wear, when to arrive, how to avoid common mistakes and how to make the ruins make sense.",
    summary: "Arrive at opening time, wear shoes with grip, carry water and sun protection, book tickets ahead in busy months, use the right train station (Pompei Scavi), check which houses are open that day and plan a route instead of wandering.",
    focusKeyword: "Pompeii travel tips",
    tags: ["Practical tips", "Planning"],
    content: `<p>Most disappointing visits to Pompeii come from the same few mistakes: arriving at midday, wearing the wrong shoes, getting off at the wrong station or wandering aimlessly. These tips avoid them.</p>
<h2>Before you go</h2>
<ol><li><strong>Check the official hours</strong> for your date — they change by season. See <a href="/plan-your-visit/opening-hours/">opening hours</a>.</li><li><strong>Book ahead in busy months</strong> to skip the ticket-office queue. See <a href="/pompeii-tickets/skip-the-line/">skip-the-line tickets</a>.</li><li><strong>Bring ID</strong> if your ticket is issued in your name.</li><li><strong>Download an offline map</strong> — signal can be patchy.</li><li><strong>Read a little first</strong>: knowing what a <em>domus</em>, <em>thermopolium</em> or <em>peristyle</em> is makes everything clearer.</li></ol>
<h2>On the day</h2>
<ol start="6"><li><strong>Arrive at opening time.</strong> Cooler, calmer, better light.</li><li><strong>Get off at Pompei Scavi</strong> on the Circumvesuviana for the Porta Marina entrance. See <a href="/plan-your-visit/how-to-get-there/">how to get there</a>.</li><li><strong>Wear shoes with grip.</strong> The paving stones are polished and uneven.</li><li><strong>Carry water and refill</strong> at the fountains.</li><li><strong>Use sun protection</strong> — there is very little shade.</li><li><strong>Travel light</strong> to avoid the cloakroom.</li></ol>
<h2>Inside the site</h2>
<ol start="12"><li><strong>Check which houses are open today</strong> and plan a route.</li><li><strong>Look down and look up</strong> — stepping stones, cart ruts, graffiti and painted notices are everywhere.</li><li><strong>Take breaks</strong>: the café near the Forum and shaded corners help.</li><li><strong>Watch the time</strong>: the furthest sights are a long walk from the exits.</li></ol>
${warn("Only buy tickets from the official website, the official ticket offices or well-known booking platforms. Be wary of unofficial sellers near the entrances.")}
${tip("If you like the mosaics and frescoes, finish your trip at the National Archaeological Museum of Naples, where many originals from Pompeii are displayed.")}`,
    faqs: [{ q: "What should I wear to Pompeii?", a: "Comfortable shoes with good grip, light clothing, a hat and sun protection in warm months, and a rain layer in winter." }],
    sources: [SRC.park, SRC.eav],
    cta: { key: "pompeii-tickets", title: "Book your entry", text: "Check ticket options and availability before you travel.", label: "View ticket options" },
    related: ["plan-your-visit/facilities", "plan-your-visit/best-time-to-visit", "travel-guide/pompeii-itinerary"],
  },
  {
    category: "travel-guide",
    slug: "pompeii-with-kids",
    title: "Pompeii With Kids: A Practical Family Guide",
    excerpt: "How to plan a family visit to Pompeii — what children enjoy, how long to stay, pushchairs vs carriers, food, toilets and how to talk about the plaster casts.",
    summary: "Pompeii can be a brilliant family day out if you keep it short (two to three hours), go early, focus on sights children enjoy such as the amphitheatre, bakeries and street crossings, and bring water, snacks and sun protection. Use a baby carrier rather than a light pushchair.",
    focusKeyword: "Pompeii with kids",
    tags: ["Families", "Practical tips"],
    content: `<p>To a child, Pompeii is a whole town to explore — with real streets, shops and an arena. Planned well, it is one of the most memorable history lessons a family can have.</p>
<h2>Keep it short and active</h2>
<p>Two to three hours is plenty for most families. Choose a handful of highlights and turn the visit into a hunt: find a bakery, a bar counter, a street crossing, a painted sign.</p>
<h2>Sights children usually love</h2>
<ul><li><strong>Stepping stones</strong> across the streets, and the cart ruts between them.</li><li><strong>Bakeries</strong> with millstones shaped like hourglasses.</li><li><strong>The amphitheatre</strong>, where gladiators fought.</li><li><strong>The theatres</strong> — let them test the acoustics. See <a href="/what-to-see/ancient-theatres/">the theatres</a>.</li><li><strong>Graffiti</strong> scratched by Romans — some of it very ordinary, which children find funny.</li></ul>
<h2>Talking about the plaster casts</h2>
<p>The casts of victims can be upsetting. Explain beforehand what they are, and let children choose whether to see them. Read more in <a href="/what-to-see/plaster-casts/">the plaster casts</a>.</p>
<h2>Practicalities</h2>
${table(["Need", "Advice"], [["Pushchair", "Roman paving is rough — use a carrier or a sturdy, large-wheeled pushchair"], ["Toilets", "Near the entrances and at a few points inside — use them when you pass"], ["Food", "Bring snacks; there is a café near the Forum"], ["Heat", "Go early, carry water, hats and sun cream"], ["Tickets", "Children often qualify for free or reduced entry — check eligibility"]])}
${verify("Check current ticket rules for children on the " + a(SRC.park.url, "official website") + ".")}
<p>A <a href="/pompeii-tours/private-family-tour/">family-friendly tour</a> or <a href="/pompeii-tours/private-tour/">private guide</a> can make a big difference for younger children.</p>`,
    faqs: [
      { q: "Is Pompeii suitable for children?", a: "Yes. Keep the visit to two or three hours, go early to avoid heat and focus on sights like the amphitheatre, bakeries and street crossings." },
      { q: "Can you take a pushchair around Pompeii?", a: "You can, but the paving is very uneven. A baby carrier or a sturdy pushchair with large wheels is much easier." },
    ],
    sources: [SRC.park],
    cta: { key: "pompeii-guided-tours", title: "Family-friendly tours", text: "Short, story-led tours keep children engaged.", label: "Compare tours" },
    related: ["pompeii-tours/private-family-tour", "what-to-see/plaster-casts", "plan-your-visit/accessibility"],
  },
];
