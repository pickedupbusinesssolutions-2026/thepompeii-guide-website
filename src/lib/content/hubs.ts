/**
 * Section (hub) pages: the editorial content around each section's list of guides.
 * Written for the site (facts taken from our own guides, checked for 2026). Guides are listed by path and
 * only shown while they are published, so deleting an article never leaves a broken link here.
 * A section without an entry keeps the plain layout with its intro from Admin → Categories.
 */

export type HubFact = { label: string; value: string; note?: string };
export type HubGuide = { path: string; blurb: string };
export type HubGroup = { id: string; title: string; intro?: string; guides: HubGuide[] };
export type HubTip = { title: string; text: string; href?: string; linkLabel?: string };
export type HubBlock =
  | { kind: "tips"; id: string; title: string; intro?: string; items: HubTip[] }
  | { kind: "steps"; id: string; title: string; intro?: string; items: { time: string; text: string }[]; note?: string }
  | { kind: "table"; id: string; title: string; intro?: string; head: string[]; rows: string[][]; note?: string };
export type HubFaq = { q: string; a: string };

export type Hub = {
  seoTitle: string;
  seoDescription: string;
  h1: string;
  lead: string;
  facts: HubFact[];
  /** Shown above the guide groups (e.g. the comparison table on Tours). */
  blocksBefore?: HubBlock[];
  groups: HubGroup[];
  blocks: HubBlock[];
  faqTitle: string;
  faqs: HubFaq[];
  related: { href: string; title: string; text: string }[];
  /** Header photo (used when no Category image URL is set in Admin). */
  image?: { src: string; alt: string };
};

const RELATED = {
  tours: { href: "/tours/", title: "Pompeii Tours", text: "Guided walks with an archaeologist, private guides, and day trips with Vesuvius from Naples, Sorrento and Rome." },
  plan: { href: "/plan-your-visit/", title: "Plan Your Visit", text: "Opening hours, the right train station, the three entrances and the practical tips that make the day easier." },
  sights: { href: "/what-to-see/", title: "What to See", text: "The Forum, the Villa of the Mysteries, the amphitheatre and the plaster casts — what each place is and why it matters." },
  compare: { href: "/tickets-and-tours/", title: "Compare Tickets & Tours", text: "Every ticket and tour side by side, with prices, length, group size and what is included." },
  travel: { href: "/travel-guide/", title: "Travel Guide", text: "Itineraries, where to stay and how to reach Pompeii from Naples, Rome, Sorrento and the Amalfi Coast." },
  beyond: { href: "/pompeii-and-beyond/", title: "Pompeii & Beyond", text: "Climbing Vesuvius, Herculaneum and the other places worth adding to a trip around the bay." },
};

export const HUBS: Record<string, Hub> = {
  /* ─────────────────────────────── Tours ─────────────────────────────── */
  tours: {
    image: { src: "/images/hubs/tours-temple-of-jupiter-vesuvius.webp", alt: "Temple of Jupiter in the Forum of Pompeii with Mount Vesuvius behind" },
    seoTitle: "Pompeii Tours 2026: Guided, Private & Day Trips Compared",
    seoDescription:
      "Compare Pompeii tours for 2026: 2-hour guided tours with an archaeologist from €49, private and family guides, and day trips with Vesuvius from Naples and Rome.",
    h1: "Pompeii Tours 2026: Guided, Private & Day Trips",
    lead:
      "Pompeii covers around 44 hectares of streets that look alike until someone explains them, and there is very little signage on site. A tour fixes that. Here you can compare every way to see the ruins with an expert — from a two-hour group walk with an archaeologist to a private guide for your family, or a full day that adds Mount Vesuvius — and see what each one includes before you book.",
    facts: [
      { label: "Guided tours", value: "From €49", note: "2 hours with an archaeologist, entry included" },
      { label: "Private guides", value: "From €300", note: "Per group of up to 5 people" },
      { label: "Day trips", value: "From €97", note: "From Rome, Naples and Sorrento" },
      { label: "Cancellation", value: "Free", note: "Up to 24 hours before on our listed tours" },
    ],
    blocksBefore: [
      {
        kind: "table",
        id: "tour-types",
        title: "Pompeii tour types at a glance",
        intro: "The main ways to visit with a guide, compared on what matters most. Prices are the lowest adult rates in our tour guides.",
        head: ["Tour", "From", "Length", "Group", "Best for"],
        rows: [
          ["Entry ticket + audio guide", "€34", "Your own pace", "Just you", "Independent visitors on a budget"],
          ["Guided tour with an archaeologist", "€49", "2 hours", "Up to 20", "First-time visitors"],
          ["Small group tour", "€52", "2 hours", "Small group", "A quieter group, more questions"],
          ["Pompeii + Villa of the Mysteries", "€35", "3 hours", "Group", "Seeing the famous frescoes too"],
          ["Private tour", "€375 / group", "2 hours", "Up to 5", "Couples, friends, special interests"],
          ["Private family tour", "€300 / group", "About 2 hours", "Up to 5", "Families with children"],
          ["Pompeii + Herculaneum", "€100", "About 5.5 hours", "Up to 20", "Two Roman towns in one day"],
          ["Day trip from Naples (with Vesuvius)", "€113", "Full day", "Group", "No transport planning at all"],
          ["Day trip from Rome", "€97", "About 12 hours", "Group", "Visitors based in Rome"],
          ["From the Amalfi Coast", "€149", "About 4.5 hours", "Up to 10", "Hotel pickup on the coast"],
        ],
        note: "Prices change with season and availability. The live price is always on the booking page.",
      },
    ],
    groups: [
      {
        id: "guided",
        title: "Guided tours at the site",
        intro: "Meet your guide at the entrance, skip the ticket queue and spend two to three hours on the highlights.",
        guides: [
          { path: "tours/guided-tour", blurb: "The classic two hours with an archaeologist: the Forum, the House of the Faun, the Lupanar and the Forum Baths, with your entry ticket included." },
          { path: "tours/small-group-tour", blurb: "The same expert-led route in a smaller group, adding the Large Theatre and the House of the Vettii, and you can stay on afterwards." },
          { path: "tours/pompeii-and-villa-of-mysteries-tour", blurb: "Three hours that end at the Villa of the Mysteries and its Dionysiac frescoes, with entry included." },
          { path: "tours/night-tours", blurb: "When the park opens in the evening, what a night visit is like and how it differs from a daytime tour." },
        ],
      },
      {
        id: "private",
        title: "Private tours",
        intro: "A guide for your party only, at your pace, in English, Italian, French, German or Spanish.",
        guides: [
          { path: "tours/private-tour", blurb: "Two hours with your own archaeologist for up to five people, shaped around what you want to see." },
          { path: "tours/private-family-tour", blurb: "A guide who specialises in children: shorter stories, clue-hunting and a pace that suits young legs." },
        ],
      },
      {
        id: "day-trips",
        title: "Combined tours and day trips",
        intro: "Transport, tickets and guides arranged for you — the easiest way to add Vesuvius or Herculaneum.",
        guides: [
          { path: "tours/pompeii-herculaneum-tour", blurb: "Both Roman towns in about five and a half hours, with two guided hours at each and the train between them included." },
          { path: "tours/pompeii-from-naples", blurb: "Round trip from central Naples: the Vesuvius crater in the morning, pizza for lunch, then a guided tour of Pompeii." },
          { path: "tours/pompeii-from-sorrento", blurb: "A full day from Sorrento with an alpine guide on Vesuvius and a two-hour guided tour of the ruins." },
          { path: "tours/pompeii-from-rome", blurb: "A long but simple day by coach with hotel pickup, a guided tour and an optional Vesuvius climb." },
          { path: "tours/pompeii-from-amalfi-coast", blurb: "Half a day with hotel pickup from Positano, Amalfi or Ravello and an archaeologist at the site." },
          { path: "tours/pompeii-from-positano", blurb: "A small-group half day from Positano by air-conditioned van, with skip-the-line entry." },
        ],
      },
      {
        id: "choosing",
        title: "Still choosing?",
        guides: [
          { path: "tours/best-pompeii-tours", blurb: "Every tour type compared in one place, with our pick for each kind of traveller." },
          { path: "pompeii-tickets/entry-ticket-audio-guide", blurb: "Prefer to explore alone? A timed entry ticket with an audio guide on your phone, from €34." },
          { path: "pompeii-tickets/ticket-prices", blurb: "The official 2027 ticket prices, so you can see exactly what a tour adds." },
        ],
      },
    ],
    blocks: [
      {
        kind: "tips",
        id: "choose-a-tour",
        title: "How to choose a good Pompeii tour",
        intro: "Six questions worth asking before you book any tour, whoever sells it.",
        items: [
          { title: "Is the entry ticket included?", text: "Most guided tours include entry. If yours does not, add the €26 official ticket (the price from 1 January 2027) when you compare prices." },
          { title: "Does it reach the Villa of the Mysteries?", text: "The villa sits outside the city walls, away from the main route. Only tours that name it will take you there." },
          { title: "How big is the group?", text: "Standard tours take up to 20 people with headsets. Small-group and private tours are calmer and leave more room for questions." },
          { title: "Who is the guide?", text: "Look for tours led by archaeologists or licensed guides. It is the difference between facts and stories that bring the streets to life." },
          { title: "Where and when does it start?", text: "Most tours meet at Porta Marina, two minutes from the Pompei Scavi-Villa dei Misteri station. An early start avoids the midday heat." },
          { title: "Can you stay afterwards?", text: "Many tours end inside the site and your ticket stays valid, so you can keep exploring on your own. Check before you book." },
        ],
      },
    ],
    faqTitle: "Pompeii tours: frequently asked questions",
    faqs: [
      { q: "Is a guided tour of Pompeii worth it?", a: "For most first-time visitors, yes. Pompeii has very little signage and many buildings look alike, so a two-hour tour with an archaeologist from €49 explains what you are seeing and gets you through the highlights efficiently. Independent travellers can get much of the same value from an audio guide ticket from €34." },
      { q: "How long is a Pompeii tour?", a: "Standard guided and private tours last about two hours. Tours that include the Villa of the Mysteries take about three hours, a combined Pompeii and Herculaneum tour about five and a half hours, and day trips with Vesuvius take a full day." },
      { q: "Do Pompeii tours include the entry ticket?", a: "Most do. Guided and small-group tours usually include entry, and so do tours to the Villa of the Mysteries. From 1 January 2027 the park has one €26 ticket in place of Pompeii Express and Pompeii Plus. Always check the inclusions, because a few private tours price the ticket separately." },
      { q: "Which Pompeii tour is best for families?", a: "A private family tour, from €300 for a group of up to five. The guide specialises in children and keeps the visit to about two hours, with stories and clue-hunting instead of a lecture." },
      { q: "Can I see Pompeii and Vesuvius on the same tour?", a: "Yes. Day trips from Naples (from €113), Sorrento (from €115) and Rome (from €97) combine a guided tour of Pompeii with the climb to the Vesuvius crater, with transport included." },
      { q: "Can I cancel a Pompeii tour?", a: "The tours we list can be cancelled free of charge up to 24 hours before the start. Tickets bought on the official park website, by contrast, cannot be changed or refunded once issued." },
    ],
    related: [RELATED.compare, RELATED.plan, RELATED.sights],
  },

  /* ─────────────────────────────── Plan your visit ─────────────────────────────── */
  "plan-your-visit": {
    image: { src: "/images/hubs/plan-your-visit-basilica.webp", alt: "Columns of the Basilica in Pompeii with bronze statues standing in the ruins" },
    seoTitle: "Plan Your Visit to Pompeii 2026: Hours, Getting There & Tips",
    seoDescription:
      "Plan your Pompeii visit for 2026: opening hours and last entry, trains from Naples and Sorrento, the three entrances, how long to stay and first-timer tips.",
    h1: "Plan Your Visit to Pompeii (2026)",
    lead:
      "A good day at Pompeii is decided before you arrive: the right ticket time, the right train station, the right entrance and enough water. This section gathers everything practical in one place — opening hours, how to get there from Naples, Sorrento, Rome or the Amalfi Coast, how long to allow, when to go and what to bring — so you can spend your time inside the walls instead of working it out at the gate.",
    facts: [
      { label: "Opening time", value: "9:00 daily", note: "Closed only on 25 December and 1 January" },
      { label: "Last entry", value: "5:30 pm", note: "Summer (16 Mar–14 Oct) · 3:30 pm in winter" },
      { label: "From Naples", value: "35 min", note: "Circumvesuviana train, around €3.40" },
      { label: "Time needed", value: "2–3 hours", note: "For the highlights · half a day to go deeper" },
    ],
    groups: [
      {
        id: "before-you-go",
        title: "Before you go",
        intro: "The decisions to make first: when to visit, how long to stay and where to buy tickets.",
        guides: [
          { path: "plan-your-visit/opening-hours", blurb: "Summer and winter hours, last entry times, the only two closed days and how timed entry slots work." },
          { path: "plan-your-visit/best-time-to-visit", blurb: "Why April–May and September–October are best, the quietest time of day and the days to avoid." },
          { path: "plan-your-visit/how-long-to-spend", blurb: "Two hours, half a day or a full day: what you can realistically see in each." },
          { path: "plan-your-visit/official-website", blurb: "The official ticket site and information site, the ID rule, and official versus reseller tickets." },
          { path: "plan-your-visit/worth-visiting", blurb: "An honest answer on who will love Pompeii, who might not, and whether the extras are worth paying for." },
        ],
      },
      {
        id: "getting-there",
        title: "Getting there",
        intro: "Most visitors arrive by train. The one thing to remember: get off at Pompei Scavi-Villa dei Misteri.",
        guides: [
          { path: "plan-your-visit/how-to-get-there", blurb: "The overview: the right station, journey times and the easiest option from every base." },
          { path: "plan-your-visit/naples-to-pompeii", blurb: "The Circumvesuviana from Napoli Garibaldi, the route from the airport, and taxi costs." },
          { path: "plan-your-visit/sorrento-to-pompeii", blurb: "Thirty minutes by train from the end of the line, plus the Campania Express option." },
          { path: "plan-your-visit/rome-to-pompeii", blurb: "About two hours by fast train via Naples, or a guided coach day trip." },
          { path: "plan-your-visit/amalfi-coast-to-pompeii", blurb: "Bus, train, ferry or private transfer from Positano, Amalfi and Salerno." },
          { path: "plan-your-visit/where-is-pompeii", blurb: "Where the ruins are in Campania, and how far from Naples, Sorrento, Rome and Vesuvius." },
          { path: "plan-your-visit/hotels-nearby", blurb: "Staying in modern Pompei, Naples or Sorrento — and what each base suits." },
        ],
      },
      {
        id: "at-the-site",
        title: "At the site",
        intro: "Gates, maps, facilities and advice for a comfortable visit, with children or with limited mobility.",
        guides: [
          { path: "plan-your-visit/entrances", blurb: "Porta Marina, Piazza Esedra or Piazza Anfiteatro: which gate suits how you arrive." },
          { path: "plan-your-visit/map", blurb: "Where to get the site map and a walking route that strings the top sights together." },
          { path: "plan-your-visit/facilities", blurb: "Toilets, food, drinking water and the free bag storage — where to find them." },
          { path: "plan-your-visit/accessibility", blurb: "The 3.5 km step-free “Pompeii for All” route, the best entrance and free entry for disabled visitors." },
          { path: "plan-your-visit/visitor-tips", blurb: "What to wear and bring, the bag rules and the small things first-timers wish they had known." },
          { path: "plan-your-visit/visiting-with-kids", blurb: "How to keep children interested, what to skip and how to pace a family visit." },
        ],
      },
      {
        id: "more-questions",
        title: "More questions answered",
        guides: [
          { path: "plan-your-visit/faqs", blurb: "Quick answers on tickets, prices, hours, transport and history, each linked to the full guide." },
          { path: "plan-your-visit/pompeii-vs-herculaneum", blurb: "Bigger and famous, or smaller and better preserved? How to choose — or see both." },
          { path: "travel-guide/pompeii-itinerary", blurb: "A one-day route through the ruins that avoids backtracking and saves your legs." },
        ],
      },
    ],
    blocks: [
      {
        kind: "table",
        id: "getting-there-glance",
        title: "Getting to Pompeii at a glance",
        intro: "Journey times to Pompei Scavi-Villa dei Misteri, the station next to the main entrance.",
        head: ["From", "How", "Time", "Good to know"],
        rows: [
          ["Naples", "Circumvesuviana train from Napoli Garibaldi", "About 35 min", "Around €3.40, roughly every 30 minutes"],
          ["Sorrento", "Circumvesuviana train towards Naples", "About 30 min", "Sorrento is the end of the line, so you always get a seat"],
          ["Rome", "Fast train to Naples, then Circumvesuviana", "About 2 hours", "No direct train; the change at Naples is unavoidable"],
          ["Positano / Amalfi", "SITA bus to Sorrento, then the train", "1.5–2 hours", "No train on the coast; tours with hotel pickup are simplest"],
          ["Salerno", "Regional train to the mainline Pompei station", "About 35 min", "Use the Piazza Anfiteatro entrance"],
          ["By car", "A3 motorway", "Varies", "Paid car parks near the entrances, nearest to Piazza Anfiteatro"],
        ],
        note: "Do not get off at the mainline “Pompei” station by mistake if you are on the Circumvesuviana — it is a 15-minute walk from the ruins.",
      },
      {
        kind: "steps",
        id: "day-plan",
        title: "A smooth day at Pompeii, hour by hour",
        intro: "A simple plan that beats the heat and the crowds. It works for a self-guided visit or around a tour.",
        items: [
          { time: "Before you travel", text: "Book a timed ticket in the name of everyone in your group. Entry is capped at 20,000 people a day and summer slots sell out." },
          { time: "8:45", text: "Arrive at Pompei Scavi-Villa dei Misteri and walk two minutes to Porta Marina. Leave large bags at the free storage." },
          { time: "9:00", text: "Enter at opening. Head for the Forum first, while it is cool and quiet, with Vesuvius framed behind the Temple of Jupiter." },
          { time: "9:30–11:30", text: "Work through the busiest sights before the tour groups arrive: the Lupanar, the Forum Baths and the House of the Faun." },
          { time: "Late morning", text: "Refill your water at a fountain and take a shaded break. There is a café on site if you need food." },
          { time: "Afternoon", text: "Walk east to the theatres and the amphitheatre, then leave by Piazza Anfiteatro without backtracking." },
        ],
        note: "Last entry is 5:30 pm in summer and 3:30 pm in winter. Save time for the Villa of the Mysteries if it is on your list.",
      },
      {
        kind: "tips",
        id: "know-before",
        title: "Things to know before you go",
        items: [
          { title: "Tickets carry your name", text: "Every ticket is personal and tied to a time slot. Bring ID that matches the name on the booking.", href: "/pompeii-tickets/how-to-buy-tickets/", linkLabel: "How to buy tickets" },
          { title: "Wear closed shoes", text: "The Roman paving is uneven, with high kerbs and stepping stones. Sandals make a long day much harder.", href: "/plan-your-visit/visitor-tips/", linkLabel: "First-timer tips" },
          { title: "Bring water and sun cover", text: "There is almost no shade. Fill a bottle at the drinking fountains and wear a hat in summer." },
          { title: "Leave big bags behind", text: "Daypacks are fine, but large bags and suitcases are not. Free luggage storage is next to Porta Marina.", href: "/plan-your-visit/facilities/", linkLabel: "Facilities" },
          { title: "Get a map or audio guide", text: "The site has very little signage. A map, an audio guide or a guide makes the visit far more rewarding.", href: "/plan-your-visit/map/", linkLabel: "Map & route" },
          { title: "Free first Sundays are busy", text: "Entry is free for everyone on the first Sunday of the month, which makes it one of the most crowded days.", href: "/pompeii-tickets/free-entry-discounts/", linkLabel: "Free entry & discounts" },
        ],
      },
    ],
    faqTitle: "Planning a visit: frequently asked questions",
    faqs: [
      { q: "What are Pompeii's opening hours in 2026?", a: "Pompeii opens at 9:00 every day except 25 December and 1 January. From 16 March to 14 October it closes at 7:00 pm (last entry 5:30 pm); from 15 October to 15 March it closes at 5:00 pm (last entry 3:30 pm)." },
      { q: "How do I get to Pompeii from Naples?", a: "Take the Circumvesuviana train from Napoli Garibaldi to Pompei Scavi-Villa dei Misteri. The journey takes about 35 minutes, costs around €3.40, and the station is a two-minute walk from the Porta Marina entrance." },
      { q: "How long do I need at Pompeii?", a: "Two to three hours covers the highlights. Allow half a day to explore at a relaxed pace, and a full day if you want the quieter streets and the Villa of the Mysteries." },
      { q: "Do I need to book Pompeii tickets in advance?", a: "It is strongly recommended. Entry is capped at 20,000 visitors a day, every ticket is tied to a name and a time slot, and summer slots sell out." },
      { q: "When is the best time to visit Pompeii?", a: "April to May and September to October, when it is mild and less crowded. The best time of day is 9:00, right at opening. Avoid midday in July and August." },
      { q: "Which entrance should I use?", a: "Porta Marina or Piazza Esedra if you arrive on the Circumvesuviana from Naples or Sorrento; Piazza Anfiteatro if you come by car or on the mainline train from Salerno. Your ticket works at all three." },
      { q: "Is Pompeii wheelchair accessible?", a: "Partly. The step-free “Pompeii for All” route runs for over 3.5 km past many main sights, best reached from Piazza Anfiteatro. Disabled visitors and one companion enter free." },
    ],
    related: [RELATED.tours, RELATED.sights, RELATED.compare],
  },

  /* ─────────────────────────────── What to see ─────────────────────────────── */
  "what-to-see": {
    image: { src: "/images/hubs/what-to-see-pompeii-ruins.webp", alt: "View over the excavated houses and streets of Pompeii towards the Porta Marina gate" },
    seoTitle: "What to See in Pompeii: Top Sights & Highlights (2026 Guide)",
    seoDescription:
      "The top sights in Pompeii explained: the Forum, Villa of the Mysteries, House of the Faun, amphitheatre, Lupanar and plaster casts, and how to fit them in.",
    h1: "What to See in Pompeii: The Highlights",
    lead:
      "Pompeii was a working Roman town of perhaps 15,000 people when Vesuvius buried it in AD 79, and almost every corner still tells you something about how they lived. These guides explain the places worth finding — the public square where they voted and traded, the houses they decorated, the arena where they watched gladiators and the casts of the people who did not escape — with what to look for when you get there.",
    facts: [
      { label: "Buried", value: "AD 79", note: "By the eruption of Mount Vesuvius" },
      { label: "Rediscovered", value: "1748", note: "After more than 1,600 years underground" },
      { label: "Graffiti", value: "11,000+", note: "Messages still on the walls" },
      { label: "Amphitheatre", value: "c. 70 BC", note: "The oldest surviving Roman stone arena" },
    ],
    groups: [
      {
        id: "heart",
        title: "The heart of the city",
        intro: "Start where Pompeii's public life happened, a short walk from the Porta Marina entrance.",
        guides: [
          { path: "what-to-see/forum", blurb: "The great public square, ringed by temples and civic buildings, with Vesuvius rising behind the Temple of Jupiter." },
          { path: "what-to-see/temple-of-apollo", blurb: "One of the oldest sanctuaries in the city, right beside the Forum, with copies of its bronze Apollo and Diana." },
          { path: "what-to-see/lupanar-brothel", blurb: "The only building in Pompeii built as a brothel: ten small rooms, stone beds and graffiti on every wall." },
        ],
      },
      {
        id: "houses-art",
        title: "Houses, frescoes and mosaics",
        intro: "The private side of Pompeii — and the reason art historians still come here.",
        guides: [
          { path: "what-to-see/house-of-the-faun", blurb: "The grandest private home in the city, where the Alexander Mosaic was found." },
          { path: "what-to-see/villa-of-the-mysteries", blurb: "Near life-sized frescoes of a Dionysiac rite on deep red walls, still in the room they were painted for." },
          { path: "what-to-see/frescoes-mosaics", blurb: "The four Roman painting styles, the most famous works and where to see the originals." },
          { path: "what-to-see/graffiti", blurb: "Election notices, love notes, jokes and insults: everyday voices scratched into the walls." },
        ],
      },
      {
        id: "entertainment",
        title: "Arena and theatres",
        guides: [
          { path: "what-to-see/amphitheatre", blurb: "The 20,000-seat amphitheatre, the open-air Large Theatre and the roofed Odeon — all on a standard ticket." },
        ],
      },
      {
        id: "eruption",
        title: "The eruption and its story",
        intro: "How the city was lost, found and what it looks like today.",
        guides: [
          { path: "what-to-see/body-casts", blurb: "How the plaster casts were made, what DNA now reveals about the victims, and where to see them." },
          { path: "what-to-see/mount-vesuvius", blurb: "The only active volcano on mainland Europe: the AD 79 eruption, the 1944 eruption and the crater walk." },
          { path: "what-to-see/history", blurb: "From a Roman colony in 80 BC to two days of destruction and 1,600 years underground." },
          { path: "what-to-see/pompeii-today", blurb: "An open archaeological park where new areas are still being excavated and opened." },
        ],
      },
    ],
    blocks: [
      {
        kind: "table",
        id: "by-time",
        title: "What to see, by how much time you have",
        intro: "A realistic shortlist for each length of visit, starting from Porta Marina.",
        head: ["Time", "See", "Best for"],
        rows: [
          ["2 hours", "The Forum, the Temple of Apollo, the Forum Baths, the Lupanar and the House of the Faun", "Day trips and first visits"],
          ["Half a day", "All of the above, plus the Large Theatre and the Odeon, the House of the Vettii, the plaster casts and the amphitheatre", "Seeing the city at an easy pace"],
          ["Full day", "Everything above at a gentle pace, the quieter side streets and the Villa of the Mysteries outside the walls", "Fresco lovers and history fans"],
        ],
        note: "From 1 January 2027 one €26 ticket covers Pompeii and the park's other sites. The Villa of the Mysteries is outside the city walls, so allow extra walking time.",
      },
      {
        kind: "tips",
        id: "sightseeing-tips",
        title: "Tips for sightseeing at Pompeii",
        items: [
          { title: "See the small buildings early", text: "Narrow houses like the Lupanar can only take a few people at a time, so lines form once the tour groups arrive." },
          { title: "Look down as well as up", text: "Stepping stones, cart ruts worn into the paving and mosaic welcome mats are part of the story too." },
          { title: "Some originals are in Naples", text: "Many of the finest frescoes and mosaics, including the Alexander Mosaic, are in the National Archaeological Museum of Naples.", href: "/what-to-see/frescoes-mosaics/", linkLabel: "Frescoes & mosaics" },
          { title: "Plan for the Villa of the Mysteries", text: "It is a short walk beyond the Herculaneum Gate, outside the city walls. From 1 January 2027 there is no separate Plus ticket to buy for it.", href: "/pompeii-tickets/ticket-prices/", linkLabel: "Ticket prices" },
          { title: "Houses open in rotation", text: "Some houses close for conservation and others reopen. Check the official site the week before you go." },
          { title: "Bring the story with you", text: "A guide or audio guide turns ruins into a living town. The site itself has very little signage.", href: "/tours/", linkLabel: "Compare tours" },
        ],
      },
    ],
    faqTitle: "What to see in Pompeii: frequently asked questions",
    faqs: [
      { q: "What are the must-see sights in Pompeii?", a: "The Forum, the House of the Faun, the Lupanar, the Forum Baths, the Large Theatre, the amphitheatre and the plaster casts of the victims. With more time, add the Villa of the Mysteries." },
      { q: "Can you see Pompeii in one day?", a: "You can see the highlights in two to three hours and most of the open site in a full day. The excavated area covers around 44 hectares, so even a full day will not show you everything." },
      { q: "Where are the Pompeii bodies?", a: "The plaster casts are displayed at several points around the site, including the Garden of the Fugitives. Just over 100 casts have been made since 1863." },
      { q: "Is the Villa of the Mysteries included in a Pompeii ticket?", a: "From 1 January 2027 there is one €26 ticket for Pompeii and the park's other sites, so there is no separate Plus ticket to buy for the villa. For visits up to 31 December 2026 you need Pompeii Plus (€25)." },
      { q: "How far is Vesuvius from Pompeii?", a: "The crater is roughly 8 to 10 kilometres from the ruins. You can climb to the rim on a separate visit or on a day trip that combines both." },
    ],
    related: [RELATED.plan, RELATED.tours, RELATED.beyond],
  },

  /* ─────────────────────────────── Travel guide ─────────────────────────────── */
  "travel-guide": {
    seoTitle: "Pompeii Travel Guide 2026: Itinerary, Where to Stay & Getting There",
    seoDescription:
      "Pompeii travel guide: a one-day itinerary, where to stay near the ruins, and how to get there from Naples, Rome, Sorrento and the Amalfi Coast.",
    h1: "Pompeii Travel Guide",
    lead:
      "Pompeii sits on the Bay of Naples, about 23 km from Naples and 240 km from Rome, at the foot of Mount Vesuvius. That makes it an easy day out from almost anywhere in Campania — if you know which train to catch and how to plan the day. This guide brings together itineraries, the best bases to stay in and the journey from every major city.",
    facts: [
      { label: "From Naples", value: "23 km", note: "About 35 minutes by train" },
      { label: "From Sorrento", value: "30 min", note: "On the same Circumvesuviana line" },
      { label: "From Rome", value: "About 2 hours", note: "Fast train via Naples" },
      { label: "Vesuvius", value: "8–10 km", note: "From the ruins to the crater" },
    ],
    groups: [
      {
        id: "itineraries",
        title: "Itineraries",
        guides: [
          { path: "travel-guide/pompeii-itinerary", blurb: "A one-day route through the ruins that strings the highlights together without backtracking." },
          { path: "plan-your-visit/how-long-to-spend", blurb: "What fits into two hours, half a day or a full day at the site." },
          { path: "pompeii-and-vesuvius", blurb: "How to combine the ruins and the volcano in one day, in the right order." },
        ],
      },
      {
        id: "from-your-base",
        title: "Getting there from your base",
        guides: [
          { path: "plan-your-visit/naples-to-pompeii", blurb: "Train, bus or taxi from Naples and its airport." },
          { path: "plan-your-visit/sorrento-to-pompeii", blurb: "The easiest journey of all: half an hour on the Circumvesuviana." },
          { path: "plan-your-visit/rome-to-pompeii", blurb: "Two hours by fast train and a change at Naples — or a coach day trip." },
          { path: "plan-your-visit/amalfi-coast-to-pompeii", blurb: "Buses, ferries and transfers from Positano, Amalfi and Salerno." },
        ],
      },
      {
        id: "stay-and-tour",
        title: "Where to stay and organised trips",
        guides: [
          { path: "plan-your-visit/hotels-nearby", blurb: "Modern Pompei, Naples or Sorrento: the best base for your trip." },
          { path: "tours/pompeii-from-rome", blurb: "A full guided day from Rome with hotel pickup." },
          { path: "tours/pompeii-from-naples", blurb: "Pompeii and Vesuvius from Naples with transport and lunch included." },
        ],
      },
    ],
    blocks: [
      {
        kind: "table",
        id: "where-to-base",
        title: "Choosing a base for Pompeii",
        head: ["Base", "Best for", "To the ruins"],
        rows: [
          ["Modern Pompei", "An early start at the gates and a quiet evening", "Walking distance to the entrances"],
          ["Naples", "A city break with museums, food and the widest choice of hotels", "About 35 minutes by Circumvesuviana"],
          ["Sorrento", "Combining Pompeii with Capri and the Amalfi Coast", "About 30 minutes by Circumvesuviana"],
        ],
        note: "All three are on the Circumvesuviana line, so you can reach the ruins without a car from any of them.",
      },
    ],
    faqTitle: "Travel to Pompeii: frequently asked questions",
    faqs: [
      { q: "Can you visit Pompeii as a day trip from Rome?", a: "Yes. The fast train to Naples takes about 70 minutes, then the Circumvesuviana about 35–40 minutes more, so you can be at the gates in around two hours. A guided coach day trip from Rome (from €97) is the no-planning option." },
      { q: "Where should I stay to visit Pompeii?", a: "Stay in modern Pompei for the earliest start, Naples for the best transport and city life, or Sorrento to combine Pompeii with the Amalfi Coast. All three are on the same train line." },
      { q: "Is Pompeii far from the Amalfi Coast?", a: "It takes about 1.5 to 2 hours from Positano or Amalfi by SITA bus and train, because there is no railway on the coast. Half-day tours with hotel pickup cover the round trip and a guided visit in about 4.5 hours." },
      { q: "Can I do Pompeii and Vesuvius in one day?", a: "Yes. Most people visit Pompeii in the morning and climb Vesuvius in the afternoon, or join a day trip from Naples or Sorrento that includes transport between the two." },
    ],
    related: [RELATED.plan, RELATED.tours, RELATED.beyond],
  },

  /* ─────────────────────────────── Pompeii & beyond ─────────────────────────────── */
  "pompeii-and-beyond": {
    seoTitle: "Beyond Pompeii: Vesuvius, Herculaneum & Day Trips (2026)",
    seoDescription:
      "Go beyond Pompeii: climb Mount Vesuvius, visit Herculaneum, see both in one day, and plan day trips around the Bay of Naples and the Amalfi Coast.",
    h1: "Pompeii & Beyond: Vesuvius, Herculaneum and More",
    lead:
      "The eruption of AD 79 buried more than one town, and the volcano that did it is still there to climb. Pompeii sits at the centre of one of the richest corners of Italy, with Herculaneum, Mount Vesuvius, Naples and the Amalfi Coast all within easy reach. These guides help you decide what to add to your visit — and what is realistic in a single day.",
    facts: [
      { label: "Vesuvius", value: "1,281 m", note: "Only active volcano on mainland Europe" },
      { label: "Last eruption", value: "1944", note: "Closely monitored today" },
      { label: "Crater walk", value: "20–30 min", note: "From the road to the rim" },
      { label: "Herculaneum", value: "About 2 hours", note: "Enough to see the excavated town" },
    ],
    groups: [
      {
        id: "vesuvius",
        title: "Mount Vesuvius",
        guides: [
          { path: "pompeii-and-vesuvius", blurb: "How to combine the ruins and the crater in one day, and which order works best." },
          { path: "what-to-see/mount-vesuvius", blurb: "The volcano's story, how far it is from Pompeii and what the crater walk is like." },
          { path: "tours/pompeii-from-naples", blurb: "A day trip that covers the crater, lunch and a guided tour of Pompeii." },
        ],
      },
      {
        id: "herculaneum",
        title: "Herculaneum",
        guides: [
          { path: "pompeii-and-herculaneum", blurb: "How the two towns differ and how to see both in a day." },
          { path: "plan-your-visit/pompeii-vs-herculaneum", blurb: "Scale or detail? Which to choose if you only have time for one." },
          { path: "tours/pompeii-herculaneum-tour", blurb: "Both sites with an archaeologist, tickets and the train between them included." },
        ],
      },
      {
        id: "further",
        title: "Further afield",
        guides: [
          { path: "pompeii-day-trips", blurb: "Where to go next: the villas, the coast and the cities around the bay." },
          { path: "plan-your-visit/amalfi-coast-to-pompeii", blurb: "Connecting Pompeii with Positano, Amalfi and Salerno." },
          { path: "tours/pompeii-from-amalfi-coast", blurb: "A half-day tour with hotel pickup from the coast." },
        ],
      },
    ],
    blocks: [
      {
        kind: "table",
        id: "pompeii-vs-herculaneum",
        title: "Pompeii or Herculaneum?",
        head: ["", "Pompeii", "Herculaneum"],
        rows: [
          ["Size", "Huge — around 44 hectares excavated", "Small — about two hours to see"],
          ["Preservation", "Buried in ash; the city plan survives", "Sealed by hot mud; upper floors and wood survive"],
          ["Crowds", "Busy, especially in summer", "Much quieter"],
          ["Best for", "The big picture of a Roman city", "Fine detail and a calmer visit"],
        ],
        note: "They are on the same train line, so seeing both in one day is easy.",
      },
    ],
    faqTitle: "Beyond Pompeii: frequently asked questions",
    faqs: [
      { q: "Can you visit Pompeii and Herculaneum in one day?", a: "Yes. They are on the same train line, so a one-day trip is easy, especially with a guided tour that includes the train between them. Allow about two hours for Herculaneum." },
      { q: "Can you climb Mount Vesuvius?", a: "Yes. A road takes you most of the way up, then a walk of about 20 to 30 minutes leads to the crater rim. A timed ticket is needed for the summit." },
      { q: "Is Herculaneum worth it if I have seen Pompeii?", a: "Yes. It is different enough to be worth the trip, with better-preserved buildings, upper floors and far fewer crowds." },
      { q: "Is Mount Vesuvius still active?", a: "Yes. It is the only active volcano on mainland Europe. Its last eruption was in 1944, and it is closely monitored today." },
    ],
    related: [RELATED.sights, RELATED.tours, RELATED.travel],
  },
};
