import { SRC, a, table, tip, verify, type SeedArticle } from "./helpers";

const TICKET_CTA = { key: "pompeii-tickets", title: "Pompeii tickets", text: "Check current ticket options, entry times and availability for your date.", label: "View ticket options" };

export const TICKETS_TOURS: SeedArticle[] = [
  // Ticket and tour guides now come from the owner's Drive articles (drive-articles.json).
  // These two editorial pages have no Drive equivalent, so they stay.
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
    related: ["pompeii-and-herculaneum", "pompeii-day-trips", "pompeii-tickets/how-to-buy-tickets"],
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
