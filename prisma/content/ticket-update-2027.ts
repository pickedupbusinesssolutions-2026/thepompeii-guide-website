/**
 * The park's single ticket (€26, 30 days, one entry to each site) replaces Pompeii Express, Pompeii Plus and the
 * 3-day ticket from 1 January 2027. Source: pompeiisites.org, "New ticketing system in use from 1st January 2027".
 *
 * Each pair is [old wording, new wording]. Only an exact match is replaced, so sentences rewritten in the admin are
 * left alone, and running it again changes nothing. No link, booking code or product box is part of any pair.
 */
type Swap = [from: string, to: string];

const PRICES_EXCERPT: Swap = [
  "Pompeii ticket prices for 2026. Official Pompeii Express €20 and Pompeii Plus €25, plus reduced and free entry, child rates and guided tour costs.",
  "Pompeii ticket prices for 2027. The new €26 single ticket, valid for 30 days, plus reduced and free entry, child rates and guided tour costs.",
];
const TOUR_ENTRY: Swap[] = [
  ["your Pompeii Express entry ticket", "your Pompeii entry ticket"],
  ["a Pompeii Express entry ticket", "a Pompeii entry ticket"],
  ["<td>Pompeii Express, included</td>", "<td>Pompeii entry ticket, included</td>"],
  ["<strong>Pompeii Express entry ticket -</strong>", "<strong>Pompeii entry ticket -</strong>"],
  ["the official Pompeii Express ticket costs €20 without a guide", "the official Pompeii ticket costs €26 without a guide from 1 January 2027"],
];

export const ARTICLE_SWAPS: Record<string, Swap[]> = {
  "ticket-prices": [
    ["Pompeii Ticket Prices (2026)", "Pompeii Ticket Prices (2027)"],
    ["Pompeii Ticket Prices 2026: Official Fees & Tour Costs", "Pompeii Ticket Prices 2027: New €26 Ticket & Tour Costs"],
    PRICES_EXCERPT,
    [
      "Pompeii ticket prices start at €20 for a Pompeii Express ticket, which covers the ancient city. A Pompeii Plus ticket costs €25 and adds the suburban villas, including the Villa of the Mysteries. EU citizens aged 18 to 24 pay €2, and under 18s enter free. Tickets with an audio guide start at €34, and guided tours from €49. These are the official 2026 prices, which took effect on 12 January 2026.",
      "From 1 January 2027, Pompeii has one main ticket. It costs €26, is valid for 30 days and gives one entry to Pompeii and to each of the park's other sites. It replaces Pompeii Express (€20) and Pompeii Plus (€25), which are only for visits up to 31 December 2026. EU citizens aged 18 to 24 pay €2, and under 18s enter free. Tickets with an audio guide start at €34, and guided tours from €49.",
    ],
    ["Pompeii has more than one ticket, and the price you pay depends on how much of the site you want to see and how you buy.", "Pompeii has a new ticket system from 1 January 2027. One ticket now covers every site in the park, and the price you pay depends on your age and how you buy."],
    ["the official Pompeii ticket prices for 2026, who pays less", "the official Pompeii ticket prices for 2027, who pays less"],
    ["Official Pompeii Ticket Prices 2026", "Official Pompeii Ticket Prices 2027"],
    ["These are the Pompeii official ticket prices 2026, set by the Archaeological Park of Pompeii.", "These are the Pompeii official ticket prices from 1 January 2027, set by the Archaeological Park of Pompeii."],
    [
      "<tr><td>Pompeii Express</td><td>€20</td><td>The ancient city only</td></tr><tr><td>Pompeii Plus</td><td>€25</td><td>The ancient city plus the suburban villas</td></tr><tr><td>3-day multi-site</td><td>€30</td><td>Pompeii Plus plus Oplontis, Stabiae and Boscoreale</td></tr>",
      "<tr><td>Single ticket</td><td>€26</td><td>Pompeii, Oplontis, Boscoreale and the Stabiae sites, one entry to each within 30 days</td></tr>",
    ],
    ["Most visitors buy the Pompeii Express ticket. The Pompeii Plus ticket is the one to pick if you want to see the", "Visiting on or before 31 December 2026? The older tickets still apply: Pompeii Express at €20 for the ancient city, Pompeii Plus at €25 with the suburban villas, and the 3-day multi-site ticket at €30. From 1 January 2027 there is no separate Plus ticket to buy for the"],
    ["For the difference between the two main tickets, see our guide to the", "To see the villa with a guide, look at our guide to the"],
    ["<td>Pompeii Plus entry plus a 3-hour tour</td>", "<td>Entry plus a 3-hour tour</td>"],
    ["The lowest price for a bare ticket, from €20.", "The lowest price for a bare ticket, €26 from 1 January 2027."],
    ["the Pompeii Express ticket plus a good", "the official ticket plus a good"],
    [
      "A standard Pompeii Express ticket costs €20 for the ancient city. A Pompeii Plus ticket, which adds the suburban villas, costs €25. These are the official 2026 prices.",
      "From 1 January 2027 a Pompeii ticket costs €26. It is valid for 30 days and gives one entry to Pompeii and to each of the park's other sites. EU citizens aged 18 to 24 pay €2, and under 18s enter free.",
    ],
    ["What is the difference between Pompeii Express and Pompeii Plus?", "What happened to Pompeii Express and Pompeii Plus?"],
    [
      "Pompeii Express covers the ancient city only. Pompeii Plus costs €5 more and adds the suburban villas, including the Villa of the Mysteries.",
      "Both are replaced by one €26 ticket from 1 January 2027. Pompeii Express (€20, the ancient city) and Pompeii Plus (€25, with the suburban villas) are only for visits up to 31 December 2026.",
    ],
    ["Have Pompeii ticket prices changed for 2026?", "Have Pompeii ticket prices changed for 2027?"],
    [
      "Yes. The current official prices took effect on 12 January 2026, with Pompeii Express at €20 and Pompeii Plus at €25.",
      "Yes. From 1 January 2027 a single €26 ticket replaces Pompeii Express, Pompeii Plus and the 3-day ticket. Free entry and the €2 reduced rate stay the same.",
    ],
  ],

  "how-to-buy-tickets": [
    ["How to buy Pompeii tickets in 2026, where to buy them", "How to buy Pompeii tickets in 2027, where to buy them"],
    ["How to Buy Pompeii Tickets 2026 (& Book in Advance)", "How to Buy Pompeii Tickets 2027 (& Book in Advance)"],
    ["The cheapest way to buy a bare entry ticket, from €20.", "The cheapest way to buy a bare entry ticket, €26 from 1 January 2027."],
    ["Choose Pompeii Express for the ancient city, or Pompeii Plus to add the suburban villas. Our guide on", "From 1 January 2027 the official site has one main ticket, €26 for Pompeii and the park's other sites. Decide if you want an audio guide or a tour with it. Our guide on"],
    ["The right ticket depends on how much you want to see and how much help you want.", "There is one official ticket from 1 January 2027, so the choice is how much help you want."],
    ["<strong>Just the ruins, lowest price -</strong> A Pompeii Express ticket from the official site.", "<strong>Just entry, lowest price -</strong> The €26 single ticket from the official site, valid for 30 days with one entry to each site."],
    ["<strong>The ruins plus the villas -</strong> A Pompeii Plus ticket, which adds the", "<strong>Pompeii plus the villas -</strong> The same €26 ticket. You no longer pay extra for a Plus ticket to see the"],
    [
      "Buy Pompeii Express for the ancient city, or Pompeii Plus to add the suburban villas. Add an audio guide or a guided tour if you want help understanding the site.",
      "From 1 January 2027 there is one main ticket: €26, valid for 30 days, with one entry to Pompeii and to each of the park's other sites. Add an audio guide or a guided tour if you want help understanding the site.",
    ],
  ],

  "skip-the-line": [
    ["Pompeii Skip-the-Line Tickets (2026)", "Pompeii Skip-the-Line Tickets (2027)"],
    ["Pompeii Skip-the-Line Tickets 2026: Are They Worth It?", "Pompeii Skip-the-Line Tickets 2027: Are They Worth It?"],
    ["How Pompeii skip-the-line tickets work in 2026,", "How Pompeii skip-the-line tickets work in 2027,"],
    ["Buy a Pompeii Express or Pompeii Plus ticket in advance", "Buy the official Pompeii ticket in advance"],
  ],

  "free-entry-discounts": [
    ["Pompeii Free Entry and Discounts (2026)", "Pompeii Free Entry and Discounts (2027)"],
    ["Pompeii Free Entry & Discounts 2026: Who Pays Less", "Pompeii Free Entry & Discounts 2027: Who Pays Less"],
    ["Who gets free or reduced Pompeii tickets in 2026.", "Who gets free or reduced Pompeii tickets in 2027."],
    ["The €2 reduced ticket is the same for Pompeii Express and Pompeii Plus. You pay €2 for entry, and the villas are still included on a Plus ticket.", "The €2 rate stays the same with the new single ticket from 1 January 2027. You pay €2 instead of €26, and it covers the same sites."],
    ["<strong>€20 -</strong> Buy a standard Pompeii Express ticket on the official site.", "<strong>€26 -</strong> Buy the standard single ticket on the official site. This is the price from 1 January 2027."],
  ],

  "official-website": [
    ["Pompeii Official Website 2026: Tickets & How to Buy", "Pompeii Official Website 2027: Tickets & How to Buy"],
    ["The official site sells entry tickets only, from €20 for Pompeii Express, with no guided tours.", "The official site sells entry tickets only, with no guided tours. From 1 January 2027 there is one main ticket at €26."],
    ["The official website sells a small number of ticket types at fixed prices. These are the 2026 prices, which took effect on 12 January 2026.", "The official website sells a small number of ticket types at fixed prices. These are the prices from 1 January 2027, when one ticket replaces Pompeii Express (€20) and Pompeii Plus (€25)."],
    [
      "<tr><td>Pompeii Express</td><td>€20</td><td>The ancient city only</td></tr><tr><td>Pompeii Plus</td><td>€25</td><td>The ancient city plus the suburban villas</td></tr>",
      "<tr><td>Single ticket</td><td>€26</td><td>Pompeii and the park's other sites, one entry to each within 30 days</td></tr>",
    ],
    ["charges far more than €20 to €25 for basic entry", "charges far more than €26 for basic entry"],
    ["<td>Lowest, from €20</td>", "<td>Lowest, €26 from 1 January 2027</td>"],
    ["Pompeii Express costs €20 and Pompeii Plus €25, plus a small booking fee.", "The single ticket costs €26 from 1 January 2027, plus a small booking fee."],
  ],

  "best-pompeii-tours": [
    ["Most tours use a Pompeii Express ticket, so the Villa of the Mysteries is extra unless the tour names it.", "From 1 January 2027 the park has one €26 entry ticket in place of Pompeii Express and Pompeii Plus. Most tours include entry, but the guide only takes you to the Villa of the Mysteries if the tour names it."],
  ],

  "entry-ticket-audio-guide": [
    ["You can pick Pompeii Express for the ancient city, or Pompeii Plus to add the Villa of the Mysteries.", "From 1 January 2027 the park has one entry ticket, which replaces Pompeii Express and Pompeii Plus."],
    ["<tr><td>Options</td><td>Pompeii Express or Pompeii Plus</td></tr>", "<tr><td>Entry</td><td>Single park ticket from 1 January 2027</td></tr>"],
    ["on your chosen date and time, as either Pompeii Express or Pompeii Plus.", "on your chosen date and time."],
    ["The official Pompeii Express ticket costs €20, and Pompeii Plus costs €25.", "The official Pompeii ticket costs €26 from 1 January 2027, with no audio guide."],
    ["Pompeii Express or Pompeii Plus: Which Option Should You Pick?", "What Happened to Pompeii Express and Pompeii Plus?"],
    ["When you book, you choose between two versions of the ticket. The difference is how much of the site you can enter.", "Until 31 December 2026 there are two versions of the ticket. From 1 January 2027 the park replaces them with one ticket, valid for 30 days with one entry to each site."],
    ["<strong>Pompeii Express -</strong> This covers the ancient city:", "<strong>Pompeii Express, until 31 December 2026 -</strong> This covers the ancient city:"],
    ["<strong>Pompeii Plus -</strong> Also written as Pompeii Plus, this adds the suburban villas:", "<strong>Pompeii Plus, until 31 December 2026 -</strong> This adds the suburban villas:"],
    ["Choose Express if this is a half-day visit or you are fitting Pompeii into a day trip. It covers what most first-time visitors come to see.", "For visits from 1 January 2027 you no longer choose between them. Check the booking page for exactly what is included on your date."],
    ["Choose Pompeii Plus if you have more time and care about", "Plan a longer visit if you care about"],
    ["If you change your mind on the day, Express ticket holders can add the villas route for €8 at the Herculaneum Gate entrance. That is card only, and it works out more expensive than booking Pompeii Plus from the start.", "The €8 add-on for the villas route at the Herculaneum Gate belongs to the old Express ticket, so it only applies to visits up to 31 December 2026."],
    ["and longer if you choose Pompeii Plus.", "and longer if you want to see the Villa of the Mysteries."],
    ["The official Pompeii Express ticket without an audio guide costs €20.", "The official ticket without an audio guide costs €26 from 1 January 2027."],
  ],

  "guided-tour": [
    ...TOUR_ENTRY,
    ["The ticket is Pompeii Express, so the Villa of the Mysteries is not part of this tour.", "The Villa of the Mysteries is not part of this tour."],
    ["No. The tour uses a Pompeii Express ticket, which does not include the suburban villas.", "No. The route stays inside the ancient city."],
  ],
  "small-group-tour": TOUR_ENTRY,

  "pompeii-and-villa-of-mysteries-tour": [
    ["from €35. Pompeii Plus ticket included.", "from €35. Entry ticket included."],
    ["includes a Pompeii Plus entry ticket", "includes your entry ticket"],
    ["<td>Pompeii Plus, included</td>", "<td>City and villa, included</td>"],
    ["<strong>Pompeii Plus entry ticket -</strong>", "<strong>Entry ticket -</strong>"],
    ["the official Pompeii Plus ticket costs €25 without a guide", "the official Pompeii ticket costs €26 without a guide from 1 January 2027"],
    ["<h2>Pompeii Plus Tickets: What They Add</h2>", "<h2>Which Ticket Covers the Villa?</h2>"],
    ["Pompeii has two main entry tickets, and only one of them gets you into the villa.", "The ticket system changes on 1 January 2027, so it depends on when you visit."],
    [
      "<li><strong>Pompeii Express -</strong> Covers the ancient city only. It costs €20.</li><li><strong>Pompeii Plus -</strong> Covers the ancient city and the Pompeii suburban villas. It costs €25.</li>",
      "<li><strong>From 1 January 2027 -</strong> One €26 ticket covers Pompeii and the park's other sites, with one entry to each within 30 days. There is no separate Plus ticket.</li><li><strong>Until 31 December 2026 -</strong> Pompeii Express (€20) covers the ancient city only. Pompeii Plus (€25) adds the suburban villas.</li>",
    ],
    ["Are Pompeii Plus tickets worth it? They are if you want to see the frescoes, and this tour includes one. If you only have two hours, Express is enough.", "This tour includes entry to the city and the villa, so you do not need to buy a ticket yourself."],
    ["lets you choose Pompeii Plus as well.", "is the self-guided option."],
    ["<td>Entry ticket</td><td>Pompeii Plus</td><td>Pompeii Express</td><td>Pompeii Express</td>", "<td>Entry ticket</td><td>Included</td><td>Included</td><td>Included</td>"],
    [
      "Not with Pompeii Express. You need a Pompeii Plus ticket, or you can add the villa’s route to an Express ticket for €8 at the Herculaneum Gate.",
      "From 1 January 2027 there is one €26 ticket for Pompeii and the park's other sites, so there is no separate Plus ticket to buy for the villa. For visits up to 31 December 2026 you need Pompeii Plus, or Express with the €8 add-on.",
    ],
  ],

  "pompeii-herculaneum-tour": [
    ["A Pompeii Express ticket for the ancient city.", "Your admission to the ancient city."],
    ["costs €20 for Pompeii and €16 for Herculaneum", "costs €26 for Pompeii from 1 January 2027 and €16 for Herculaneum"],
    ["This visit uses a Pompeii Express ticket, so the Villa of the Mysteries is not included.", "This visit does not go to the Villa of the Mysteries."],
    ["The price includes a Pompeii Express ticket and a Herculaneum entry ticket", "The price includes a Pompeii entry ticket and a Herculaneum entry ticket"],
  ],
  "private-family-tour": [
    ["The Pompeii Express entry ticket is an optional extra", "The Pompeii entry ticket is an optional extra"],
    ["Adults pay €20 each for an official Pompeii Express ticket.", "Adults pay €26 each for an official Pompeii ticket from 1 January 2027."],
  ],
  "private-tour": [["adults pay €20 each for an official Pompeii Express ticket.", "adults pay €26 each for an official Pompeii ticket from 1 January 2027."]],

  faqs: [
    ["Pompeii FAQs 2026: Tickets, Visiting & History Answered", "Pompeii FAQs 2027: Tickets, Visiting & History Answered"],
    ["with tickets from €20 for the ancient city.", "and the standard ticket costs €26 from 1 January 2027."],
    ["Tickets start at €20 and are booked for a timed slot.", "The standard ticket costs €26 from 1 January 2027 and is booked for a timed slot."],
    ["A standard Pompeii Express ticket costs €20, and Pompeii Plus, which adds the suburban villas, costs €25.", "From 1 January 2027 a Pompeii ticket costs €26. It is valid for 30 days, with one entry to Pompeii and to each of the park's other sites, and it replaces Pompeii Express and Pompeii Plus."],
  ],
  "how-long-to-spend": [["On a Pompeii Plus ticket, at the edge of the site.", "At the edge of the site, so allow extra walking time."]],
  "opening-hours": [
    ["The suburban villas on a Pompeii Plus ticket have their own last entry", "The suburban villas have their own last entry"],
    ["A Pompeii Plus or multi-site ticket covers other sites in the area, and their hours differ slightly.", "From 1 January 2027 the €26 Pompeii ticket also covers the park's other sites, with one entry to each within 30 days. Their hours differ slightly."],
  ],
  "worth-visiting": [
    ["<h2>Is Pompeii Plus Worth It?</h2>", "<h2>Is the Villa of the Mysteries Worth Adding?</h2>"],
    ["The Pompeii Plus ticket costs €25, against €20 for the standard Pompeii Express. The extra €5 adds the suburban villas, including the Villa of the Mysteries.", "From 1 January 2027 one €26 ticket replaces Pompeii Express and Pompeii Plus, so you no longer pay extra for a Plus ticket. The question is whether you have the time."],
    ["Most first-time visitors are fine with Express.", "Most first-time visitors are fine with the main sights."],
    ["guide lays out exactly what each ticket covers.", "guide lays out exactly what the ticket covers."],
    ["Is Pompeii Plus worth it?", "Can you still buy Pompeii Plus?"],
    ["Pompeii is worth the extra €5 if you want to see the Villa of the Mysteries and have the time. If you only have a few hours, the standard Pompeii Express ticket is enough.", "Only for visits up to 31 December 2026. From 1 January 2027 one €26 ticket, valid for 30 days, replaces Pompeii Plus and Pompeii Express."],
  ],
  "pompeii-today": [["Tickets start at €20 for the ancient city, and you can walk", "The standard ticket costs €26 from 1 January 2027, and you can walk"]],
  "villa-of-the-mysteries": [
    [
      "because the villa is out at the edge of the park, access can depend on your ticket and on what is open that day. It is worth choosing a ticket or tour that names the Villa of the Mysteries, such as a Pompeii Plus ticket or a guided visit that includes it, so you are sure to get in.",
      "the villa is out at the edge of the park, and access can depend on what is open that day. From 1 January 2027 one €26 ticket covers Pompeii and the park's other sites, in place of the separate Pompeii Plus ticket. Check the official site before you go, or choose a guided visit that names the villa.",
    ],
    [
      "Not always. It sits at the edge of the park, so access can depend on your ticket. Choose a ticket or tour that names the villa, such as a Pompeii Plus ticket, to be sure.",
      "From 1 January 2027 there is one €26 ticket for Pompeii and the park's other sites, so there is no separate Plus ticket to buy for the villa. For visits up to 31 December 2026 you need Pompeii Plus. Check the official site for what is open on your day.",
    ],
  ],
};

export const PRODUCT_SWAPS: Swap[] = [
  ["Pompeii Express or Pompeii Plus", "Pompeii entry ticket, included"],
  ["Pompeii Express, included", "Pompeii entry ticket, included"],
  ["Pompeii Plus, included", "City and villa, included"],
  ["Pompeii Express entry ticket", "Pompeii entry ticket"],
  ["The Pompeii Express ticket is an optional extra", "The Pompeii entry ticket is an optional extra"],
  ["with a Pompeii Plus ticket included", "with entry included"],
  ["Pompeii Plus ticket: city and villa", "Entry ticket: city and villa"],
];

/** Replace the old wording in every text of a value (strings inside lists and objects included). */
function swapAll<T>(value: T, swaps: Swap[]): T {
  if (typeof value === "string") return swaps.reduce((s, [from, to]) => s.split(from).join(to), value as string) as T;
  if (Array.isArray(value)) return value.map((v) => swapAll(v, swaps)) as T;
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype)
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, swapAll(v, swaps)])) as T;
  return value;
}

/** An article (or the text fields of one) with the 2027 ticket wording. */
export const with2027Tickets = <T extends object>(slug: string, article: T): T => (ARTICLE_SWAPS[slug] ? swapAll(article, ARTICLE_SWAPS[slug]) : article);
export const product2027 = <T extends object>(product: T): T => swapAll(product, PRODUCT_SWAPS);
