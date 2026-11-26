import { SRC, a, cta, info, table, tip, verify, warn, type SeedArticle } from "./helpers";

const TICKET_CTA = { key: "pompeii-tickets", title: "Pompeii tickets", text: "Check current ticket options, entry times and availability for your date.", label: "View ticket options" };
const TOUR_CTA = { key: "pompeii-guided-tours", title: "Guided tours of Pompeii", text: "Compare small-group tours by length, group size, language and what’s included.", label: "Compare guided tours" };

export const TICKETS_TOURS: SeedArticle[] = [
  {
    category: "pompeii-tickets",
    slug: "official-tickets",
    title: "Official Pompeii Tickets: How to Buy Direct From the Park",
    excerpt: "How to buy tickets for Pompeii Archaeological Park through its official channels, what standard entry includes, and when buying direct is the best choice.",
    summary: "Standard entry tickets for Pompeii are sold by the archaeological park through its official website and ticket offices. For most independent visitors, buying direct is the simplest option. Check current prices, opening times and any timed-entry rules on the official site before you travel.",
    featured: true,
    focusKeyword: "official Pompeii tickets",
    secondaryKeywords: "Pompeii ticket office, buy Pompeii tickets online, Pompeii entrance ticket",
    tags: ["Tickets", "Official information"],
    seoTitle: "Official Pompeii Tickets: How to Buy Direct (Guide)",
    quickFacts: [
      { label: "Sold by", value: "Parco Archeologico di Pompei (the archaeological park)" },
      { label: "Where to buy", value: "Official website and on-site ticket offices" },
      { label: "Includes", value: "Entry to the excavations; some buildings open on rotation" },
      { label: "Prices", value: "Check the official website — fares change" },
    ],
    content: `<p>The archaeological park — officially the <em>Parco Archeologico di Pompei</em> — runs the site and sells entry tickets itself. If you are happy to explore on your own, this is the ticket you need.</p>
<h2>What a standard ticket includes</h2>
<p>A standard ticket gives entry to the excavated city: the Forum, the main streets, the theatres, the amphitheatre and the houses that are open that day. Some houses open on a rotating schedule for conservation reasons, so two visits a few weeks apart may not include exactly the same interiors.</p>
<ul><li>Entry to the main archaeological area within the city walls.</li><li>Access to open houses, baths and public buildings along the routes.</li><li>Usually the Villa of the Mysteries, just outside the walls — check whether it is open on your date.</li></ul>
${verify("Ticket types, prices and what each ticket covers are set by the park and change from time to time. Always confirm on the " + a(SRC.park.url, "official website") + " before buying.")}
<h2>Buying online vs at the gate</h2>
<p>Buying online in advance means you can walk straight to the entrance check rather than queuing at the ticket office. At quieter times of year, buying on the day is usually possible. In spring, summer and on holiday weekends, booking ahead is the safer choice — especially if the park is applying a daily visitor cap or timed entry slots.</p>
${table(["", "Buy online in advance", "Buy at the ticket office"], [["Queue", "Usually only the entry check", "Can be long at peak times"], ["Flexibility", "Fixed date (and time slot, if applicable)", "Decide on the day"], ["Risk", "Low", "Possible sell-out on capped days"]])}
<h2>Named tickets and visitor caps</h2>
<p>To manage crowds, the park has introduced personal (named) tickets and a limit on daily visitors, with timed entry during busy periods. In practice this means you should bring the ID that matches your ticket and arrive within your slot.</p>
${warn("Only buy from the official website or from a reputable, well-known booking platform. Unofficial resellers outside the gates may sell invalid or overpriced tickets.")}
<h2>When buying direct is the best choice</h2>
<ul><li>You are confident exploring with a map or audio guide.</li><li>You want the lowest entry cost and maximum flexibility on the day.</li><li>You plan a long, unhurried visit.</li></ul>
<p>If you want context and a route planned for you, compare a <a href="/pompeii-tickets/guided-tours/">ticket with a guided tour</a>. If you also plan to visit other Vesuvian sites, read about <a href="/pompeii-tickets/combined-tickets/">combined tickets</a>.</p>
${tip("Download an offline map of the site before you go — mobile signal inside the ruins can be patchy, and signage is sparse. Our " + a("/plan-your-visit/how-long-to-spend/", "guide to how long to spend") + " suggests routes for half and full days.")}
<h2>Discounts and free days</h2>
<p>Italian state museums and archaeological sites offer reduced or free entry for certain visitors (often young EU citizens and children) and on some designated days. Eligibility rules are specific and change, so check the official conditions and carry ID.</p>
${verify("Free-entry days and reduced-ticket eligibility must be confirmed on the official website for your dates.")}`,
    faqs: [
      { q: "Can I buy Pompeii tickets at the entrance?", a: "Usually yes, at the on-site ticket offices, but at busy times queues can be long and capped days may sell out. Buying online in advance is safer in high season." },
      { q: "Do I need to print my Pompeii ticket?", a: "Digital tickets on a phone are normally accepted. Check the instructions in your booking confirmation, and carry ID if your ticket is issued in your name." },
      { q: "Is the Villa of the Mysteries included?", a: "It is generally included with standard entry, but it sits outside the city walls and opening can vary. Check the official site for your date." },
    ],
    sources: [SRC.park, SRC.ministry],
    cta: TICKET_CTA,
    related: ["pompeii-tickets/skip-the-line", "pompeii-tickets/guided-tours", "plan-your-visit/opening-hours"],
  },
  {
    category: "pompeii-tickets",
    slug: "skip-the-line",
    title: "Skip-the-Line Pompeii Tickets: What They Really Skip",
    excerpt: "What “skip-the-line” means at Pompeii, which queue it actually avoids, and whether a timed or pre-booked ticket is worth it for your visit.",
    summary: "At Pompeii, “skip-the-line” usually means you have pre-booked your ticket, so you avoid the ticket-office queue. You still pass through the entrance and security check. Booking ahead is most useful from spring to autumn, on weekends and on any day the park limits visitor numbers.",
    featured: true,
    focusKeyword: "Pompeii skip the line tickets",
    secondaryKeywords: "Pompeii timed entry, Pompeii queues, avoid queues Pompeii",
    tags: ["Tickets", "Crowds"],
    quickFacts: [
      { label: "Avoids", value: "The ticket-office queue" },
      { label: "Does not avoid", value: "Entrance checks and security screening" },
      { label: "Most useful", value: "April–October, weekends, holidays and capped days" },
    ],
    content: `<p>“Skip-the-line” is marketing language, and at Pompeii it needs translating. There are typically two queues at the gate: one to <strong>buy</strong> a ticket and one to <strong>enter</strong>. A pre-booked ticket lets you skip the first. Nobody skips the second.</p>
<h2>Which queue matters?</h2>
<p>On a quiet winter weekday you may find no queue at all. On a summer morning, when coaches and day-trip groups arrive together, the ticket-office queue can be the longest part of your arrival — and that is exactly what a pre-booked ticket avoids.</p>
${table(["Situation", "Is a pre-booked ticket worth it?"], [["Summer, weekends, Italian holidays", "Yes — strongly recommended"], ["Spring and autumn", "Usually yes"], ["Winter weekday", "Optional"], ["Days with a visitor cap or timed entry", "Yes — tickets can sell out"]])}
<h2>Official timed tickets vs reseller “skip-the-line”</h2>
<p>A ticket bought on the official website already lets you bypass the ticket office. Reseller “skip-the-line” products often add something else — a guide, an audio guide or a meeting point with a host who hands out tickets. Compare what is actually included, not the headline.</p>
<aside data-box="pros"><ul><li>No ticket-office queue</li><li>Guaranteed entry on busy or capped days</li><li>Easier to plan transport around a fixed time</li></ul></aside><aside data-box="cons"><ul><li>Fixed date (and possibly time slot)</li><li>Reseller versions may cost more than the official ticket</li><li>Doesn’t shorten the security check</li></ul></aside>
<h2>Tips for the shortest wait</h2>
<ol><li><strong>Arrive at opening time.</strong> The first hour is calmer and cooler.</li><li><strong>Choose your entrance.</strong> Porta Marina is closest to the Circumvesuviana station and busiest; Piazza Anfiteatro is often quieter. See <a href="/plan-your-visit/how-to-get-there/">how to get to Pompeii</a>.</li><li><strong>Travel light.</strong> Large bags may have to go to the cloakroom, which adds time.</li></ol>
${verify("Entrance locations, cloakroom rules and timed-entry policies can change. Confirm on the " + a(SRC.park.url, "official website") + ".")}
${cta("pompeii-tickets", "Book ahead for busy dates", "Compare ticket options with fixed entry times.", "Check availability")}`,
    faqs: [
      { q: "Does skip-the-line let me skip security at Pompeii?", a: "No. Pre-booked tickets avoid the ticket-office queue, but everyone passes through the entrance check." },
      { q: "Is the official online ticket a skip-the-line ticket?", a: "In effect, yes: if you have already bought your ticket online you don’t need to queue at the ticket office." },
    ],
    sources: [SRC.park],
    cta: TICKET_CTA,
    related: ["pompeii-tickets/official-tickets", "plan-your-visit/best-time-to-visit", "pompeii-tours/guided-tours"],
  },
  {
    category: "pompeii-tickets",
    slug: "guided-tours",
    title: "Pompeii Tickets With a Guided Tour: Are They Worth It?",
    excerpt: "Tickets that bundle entry with a guided tour: what they include, who they suit and how to tell a good tour from a rushed one.",
    summary: "A ticket with a guided tour combines park entry with a guide for typically two to three hours. It suits first-time visitors and anyone short on time. Check whether the entry ticket is really included, the maximum group size and the language before you book.",
    focusKeyword: "Pompeii tickets with guide",
    tags: ["Tickets", "Tours"],
    content: `<p>Many visitors find Pompeii overwhelming at first: the site is huge, the houses look similar and labels are minimal. A ticket bundled with a guided tour solves both problems at once — you get in, and someone explains what you are seeing.</p>
<h2>What is usually included</h2>
<ul><li>An entry ticket (check this — some “tours” exclude it).</li><li>A licensed guide for a set duration, often around two to three hours.</li><li>A meeting point near one of the entrances.</li><li>Sometimes headsets, so you can hear the guide in a crowd.</li></ul>
${info("After the tour ends you can usually stay inside for as long as you like with the same ticket — useful if you want to revisit places at your own pace. Confirm this with the provider.")}
<h2>Questions to ask before booking</h2>
${table(["Question", "Why it matters"], [["Is the entry ticket included?", "Prices without it are not comparable"], ["Maximum group size?", "Smaller groups move faster and hear better"], ["Which route?", "Good tours include more than the Forum and a brothel"], ["Language and guide licence?", "Official guides in Campania are licensed"], ["Cancellation policy?", "Plans change; check the deadline"]])}
<h2>Who should choose a guided ticket</h2>
<ul><li>First-time visitors who want the city to make sense quickly.</li><li>Day-trippers with limited time.</li><li>Travellers who prefer a fixed plan in peak season.</li></ul>
<p>If you prefer your own pace, buy <a href="/pompeii-tickets/official-tickets/">official entry tickets</a> and use our <a href="/what-to-see/">guide to what to see</a>. If you want a guide for your group only, see <a href="/pompeii-tours/private-tours/">private tours</a>.</p>
${cta("pompeii-guided-tours", "Compare guided tickets", "Check durations, group sizes and whether entry is included.", "Compare guided tours")}`,
    faqs: [
      { q: "How long are guided tours of Pompeii?", a: "Most standard guided tours last around two to three hours. Longer tours exist for visitors who want more depth." },
      { q: "Can I stay after the guided tour ends?", a: "Usually yes, if your entry ticket is valid for the day. Confirm with the tour provider." },
    ],
    sources: [SRC.park],
    cta: TOUR_CTA,
    related: ["pompeii-tours/guided-tours", "pompeii-tours/private-tours", "pompeii-tickets/official-tickets"],
  },
  {
    category: "pompeii-tickets",
    slug: "combined-tickets",
    title: "Combined Tickets: Pompeii Plus Other Vesuvian Sites",
    excerpt: "How combined tickets and regional passes work for Pompeii, the villas around it and other sites in Campania — and when they save money or time.",
    summary: "Combined tickets cover Pompeii plus other sites, such as the Roman villas at Oplontis, Boscoreale or Stabiae, usually over several days. Regional passes like the Campania Artecard can also bundle sites and transport. They are worth it only if you will genuinely visit more than one place.",
    focusKeyword: "Pompeii combined ticket",
    secondaryKeywords: "Pompeii and Herculaneum ticket, Campania Artecard, Oplontis ticket",
    tags: ["Tickets", "Herculaneum", "Day trips"],
    content: `<p>Pompeii is the most famous of the Vesuvian sites, but not the only one. The archaeological park also manages several villas and smaller sites nearby, and the region offers passes that combine museums with public transport.</p>
<h2>Types of combined ticket</h2>
${table(["Option", "Typically covers", "Good for"], [["Park combined ticket", "Pompeii plus other sites managed by the park (e.g. Oplontis, Boscoreale, Stabiae villas)", "Archaeology fans with two or more days"], ["Regional pass", "Selected museums and sites in Campania, sometimes with transport", "Several days based in Naples"], ["Tour packages", "Pompeii with Herculaneum or Vesuvius, including transport", "Visitors who want everything organised"]])}
${verify("The exact sites included, validity periods and prices of combined tickets change. Check the " + a(SRC.park.url, "park website") + " and the " + a(SRC.campania.url, "Campania Artecard website") + " for current conditions.")}
<h2>Pompeii and Herculaneum</h2>
<p>Herculaneum is run by a separate archaeological park, so it is not always covered by Pompeii’s own combined ticket. Both sites lie on the same Circumvesuviana line, which makes them easy to pair — read our <a href="/pompeii-and-herculaneum/">Pompeii and Herculaneum guide</a> before trying both in one day.</p>
<h2>Do the maths first</h2>
<ol><li>List the sites you will definitely visit, not the ones you might.</li><li>Add up the individual entry prices from official sources.</li><li>Compare with the pass, including any transport it covers.</li></ol>
${tip("The villas outside Pompeii are often much quieter than the main site. Villa Poppaea at Oplontis is a short train ride away and has some of the finest wall paintings in the area.")}`,
    faqs: [
      { q: "Is there one ticket for Pompeii and Herculaneum?", a: "The two sites are managed by different parks, so check whether a joint ticket or regional pass is available for your dates rather than assuming one exists." },
      { q: "How long are combined tickets valid?", a: "Validity varies by product and is usually a set number of consecutive days. Check the conditions before you buy." },
    ],
    sources: [SRC.park, SRC.campania],
    cta: TICKET_CTA,
    related: ["pompeii-and-herculaneum", "pompeii-day-trips", "pompeii-tickets/official-tickets"],
  },

  // ─────────────── Tours ───────────────
  {
    category: "pompeii-tours",
    slug: "guided-tours",
    title: "Guided Tours of Pompeii: How to Choose a Good One",
    excerpt: "What a good guided tour of Pompeii looks like, typical formats and lengths, and the questions that separate a great guide from a rushed group walk.",
    summary: "Most guided tours of Pompeii are two- to three-hour small-group walks led by a licensed guide. The best ones keep groups small, cover more than the obvious highlights and leave time for questions. Check group size, language, route and whether entry is included.",
    featured: true,
    focusKeyword: "Pompeii guided tours",
    tags: ["Tours"],
    content: `<p>Pompeii without context is a maze of walls. With a good guide it becomes a town of bakers, politicians, gladiators and graffiti artists. This guide explains the main tour formats and how to pick one.</p>
<h2>Common tour formats</h2>
${table(["Format", "Typical length", "Group size", "Best for"], [["Small-group walking tour", "2–3 hours", "Up to around 20", "Most first-time visitors"], ["Large-group tour", "2 hours", "Can be 30+", "Budget-focused travellers"], ["Private tour", "2–4 hours", "Your group only", "Families, special interests"], ["Day trip with transport", "Full day", "Varies", "Visitors based in Naples, Sorrento or Rome"]])}
<h2>Signs of a good tour</h2>
<ul><li><strong>Small groups.</strong> You can hear and ask questions without headsets.</li><li><strong>A considered route.</strong> It goes beyond the Forum and includes houses, streets and daily life.</li><li><strong>Licensed guides.</strong> Campania licenses tourist guides; reputable providers say so.</li><li><strong>Honest timings.</strong> The listing says how long you are actually inside the site.</li></ul>
${tip("Morning tours are cooler and calmer. In summer, avoid starting a long walking tour at midday — there is little shade inside the ruins.")}
<h2>What a guide can show you that a map can’t</h2>
<p>Ask a guide to point out street-level details: stepping stones at crossings, ruts worn by cart wheels, election notices painted on walls and the counters of <em>thermopolia</em> — Roman street-food bars. These are what make Pompeii unique, and they are easy to walk past.</p>
<p>See also <a href="/what-to-see/">what to see in Pompeii</a> and our <a href="/travel-guide/pompeii-itinerary/">one-day Pompeii itinerary</a>.</p>
${cta("pompeii-guided-tours", "Compare guided tours", "Filter by group size, language, start time and whether the ticket is included.", "Compare tours")}`,
    faqs: [
      { q: "Is a guided tour of Pompeii worth it?", a: "For most first-time visitors, yes. The site has little on-site interpretation, and a guide helps you understand and find the most important places efficiently." },
      { q: "How much walking is involved?", a: "Expect several kilometres on uneven Roman paving with little shade. Comfortable shoes and water are essential." },
    ],
    sources: [SRC.park],
    cta: TOUR_CTA,
    related: ["pompeii-tours/private-tours", "pompeii-tickets/guided-tours", "travel-guide/pompeii-itinerary"],
  },
  {
    category: "pompeii-tours",
    slug: "private-tours",
    title: "Private Tours of Pompeii: When a Personal Guide Makes Sense",
    excerpt: "Who private tours of Pompeii suit, what to agree with your guide in advance, and how to get the most from a tailored visit.",
    summary: "A private tour gives your group a dedicated guide who can tailor the route, pace and level of detail. It suits families, travellers with mobility needs and anyone with a special interest. Agree the duration, route, meeting point and whether entry tickets are included before you book.",
    focusKeyword: "Pompeii private tour",
    tags: ["Tours", "Families", "Accessibility"],
    content: `<p>A private guide works to your interests and pace. That matters at Pompeii, where a two-hour group tour can only scratch the surface of a city that took centuries to build.</p>
<h2>Who benefits most</h2>
<ul><li>Families with children who need breaks and shorter explanations.</li><li>Visitors with reduced mobility who need a route planned around uneven ground.</li><li>Travellers interested in a specific theme: frescoes, religion, food, engineering.</li><li>Small groups who would otherwise book several group-tour places.</li></ul>
<h2>Agree these points in advance</h2>
<ol><li><strong>Duration</strong> and what happens if you want to stay longer.</li><li><strong>Tickets</strong>: does the price include entry, or do you buy them separately?</li><li><strong>Meeting point</strong> and which entrance you will use.</li><li><strong>Route</strong>: tell the guide what you want to see.</li><li><strong>Transport</strong>: some private tours include hotel pick-up.</li></ol>
${info("Private guides cannot open buildings that are closed for conservation. If a specific house matters to you, check its status on the official website close to your date.")}
<p>For families, see <a href="/pompeii-tours/family-tours/">family tours</a> and <a href="/travel-guide/pompeii-with-kids/">Pompeii with kids</a>. For step-free routes, read <a href="/plan-your-visit/accessibility/">accessibility at Pompeii</a>.</p>
${cta("pompeii-private-tours", "Find a private guide", "Compare private tours by length, language and what’s included.", "Check private guides")}`,
    faqs: [
      { q: "Can a private guide adapt the route?", a: "Yes. That is the main advantage — tell the guide your interests and any mobility constraints in advance." },
      { q: "Are entry tickets included in private tours?", a: "Sometimes. Many private tours quote the guide’s fee only, so confirm before booking." },
    ],
    sources: [SRC.park],
    cta: { key: "pompeii-private-tours", title: "Private tours of Pompeii", text: "A guide for your group only, at your pace.", label: "Check private guides" },
    related: ["pompeii-tours/guided-tours", "pompeii-tours/family-tours", "plan-your-visit/accessibility"],
  },
  {
    category: "pompeii-tours",
    slug: "family-tours",
    title: "Family Tours of Pompeii: Keeping Children Engaged",
    excerpt: "How to choose a family-friendly tour of Pompeii, ideal lengths for different ages, and the sights children usually enjoy most.",
    summary: "Family tours of Pompeii are usually shorter, story-led and built around sights children enjoy, such as the amphitheatre, bakeries, street crossings and the plaster casts. Choose a tour of two hours or less for younger children, go early in the day and plan shade and water breaks.",
    focusKeyword: "Pompeii family tour",
    tags: ["Tours", "Families"],
    content: `<p>Children often love Pompeii — it is a real Roman town they can walk through. The trick is keeping the visit short, active and full of stories rather than dates.</p>
<h2>What makes a tour family-friendly</h2>
<ul><li>Shorter duration (around 90 minutes to two hours).</li><li>A guide who tells stories and asks questions.</li><li>Stops at places children can relate to: shops, bars, bakeries, toilets, graffiti.</li><li>Built-in breaks in the shade.</li></ul>
<h2>Sights children tend to enjoy</h2>
<ol><li><strong>Stepping stones</strong> at street crossings — and the cart ruts between them.</li><li><strong>The amphitheatre</strong>, where gladiators fought.</li><li><strong>Bakeries</strong> with millstones and ovens.</li><li><strong>The plaster casts</strong> — powerful, but prepare younger children first. See <a href="/what-to-see/plaster-casts/">the plaster casts</a>.</li></ol>
${warn("Paving is uneven and there is little shade. Pushchairs struggle on Roman streets — a baby carrier is easier. Read our " + a("/travel-guide/pompeii-with-kids/", "Pompeii with kids guide") + " for practical tips.")}
${cta("pompeii-guided-tours", "Family-friendly tours", "Look for short, story-led tours and morning start times.", "Compare tours")}`,
    faqs: [
      { q: "What age is suitable for a tour of Pompeii?", a: "School-age children usually get the most from it. With toddlers, keep the visit short and consider a private guide who can adapt the pace." },
    ],
    sources: [SRC.park],
    cta: TOUR_CTA,
    related: ["travel-guide/pompeii-with-kids", "pompeii-tours/private-tours", "what-to-see/plaster-casts"],
  },
  {
    category: "pompeii-tours",
    slug: "night-tours",
    title: "Pompeii at Night: Evening Openings and Night Tours",
    excerpt: "What to know about evening visits to Pompeii: how seasonal night openings and events work, what they include and how to find current dates.",
    summary: "Pompeii is normally a daytime visit, but the park has at times run special evening openings and events, usually in summer, on selected dates. They need advance booking and dates change each year, so check the official website for the current programme.",
    focusKeyword: "Pompeii night tour",
    tags: ["Tours", "Events"],
    content: `<p>Seeing Pompeii after dark — with the heat gone and the ruins lit — is a very different experience from a crowded summer afternoon. Evening access is not a permanent feature, however: it depends on special openings and events organised by the park.</p>
<h2>How evening visits usually work</h2>
<ul><li>They take place on selected dates, most often in summer.</li><li>Routes are shorter than a daytime visit and may be guided or follow a set path.</li><li>Places are limited and normally require advance booking.</li><li>Events can include lighting installations, theatre or music in the ancient theatres.</li></ul>
${verify("Whether evening openings run this year, on which dates and at what cost is announced by the park. Check the " + a(SRC.park.url, "official website") + " and news section well ahead of your trip.")}
<h2>If there are no night openings on your dates</h2>
<p>Book the latest daytime entry you can and stay until closing: the late-afternoon light on the Forum, with Vesuvius behind, is beautiful. Alternatively, look for summer performances at the <a href="/what-to-see/ancient-theatres/">ancient theatres</a>, which the park has hosted in some years.</p>
${tip("Bring a light layer and a torch app on your phone — paving is uneven and lighting in evening events is deliberately atmospheric rather than bright.")}`,
    faqs: [{ q: "Is Pompeii open at night?", a: "Not normally. The park occasionally runs special evening openings or events, usually in summer, which must be booked in advance." }],
    sources: [SRC.park],
    related: ["what-to-see/ancient-theatres", "plan-your-visit/opening-hours", "plan-your-visit/best-time-to-visit"],
  },
];
