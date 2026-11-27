import { SRC, a, info, tip, verify, type SeedArticle } from "./helpers";

const SIGHT_CTA = { key: "pompeii-guided-tours", title: "See it with a guide", text: "A licensed guide brings the ruins to life — compare tour options.", label: "Check tour options" };

export const SIGHTS: SeedArticle[] = [
  {
    category: "what-to-see",
    slug: "pompeii-forum",
    title: "The Forum of Pompeii: The Heart of the Roman City",
    excerpt: "A guide to Pompeii’s Forum — the temples, law courts and markets around the main square — and what to look for when you visit.",
    summary: "The Forum was Pompeii’s civic, religious and commercial centre: a long open square lined with the Temple of Jupiter, the Basilica (law courts), the Macellum market and other public buildings. It is close to the Porta Marina entrance, and most visits start here.",
    featured: true,
    schemaType: "TOURIST_ATTRACTION",
    focusKeyword: "Pompeii Forum",
    tags: ["Sights", "Forum", "Temples"],
    quickFacts: [
      { label: "What it was", value: "The main public square: politics, religion, trade and law" },
      { label: "Location", value: "South-west of the city, near the Porta Marina entrance" },
      { label: "Don’t miss", value: "Temple of Jupiter with Vesuvius behind; the Basilica; the Macellum" },
      { label: "Time needed", value: "30–60 minutes" },
    ],
    content: `<p>If Pompeii had a front room, it was the Forum. Here citizens voted, traded, worshipped and went to court. Standing in the square today, with the remains of columns on all sides and Vesuvius on the horizon, is the moment most visitors realise how large and organised the town was.</p>
<h2>A short history</h2>
<p>The Forum took shape over centuries, growing from an open market space into a formal, colonnaded square surrounded by public buildings. Several of these were still being repaired after a major earthquake in AD 62 when the eruption of AD 79 buried the town.</p>
<h2>What to see around the square</h2>
<h3>Temple of Jupiter</h3>
<p>At the north end, raised on a high podium, stood the temple dedicated to Jupiter, Juno and Minerva — the Capitoline triad. The view of the temple steps framed by Vesuvius is one of the most photographed in Pompeii.</p>
<h3>The Basilica</h3>
<p>On the south-west corner, the Basilica was the city’s law court and business hall — not a church. Its forest of brick column bases gives a sense of the vast covered space.</p>
<h3>The Macellum</h3>
<p>The covered market on the north-east side sold meat and fish; traces of wall paintings survive, and the remains of a circular structure in the centre may have been used for selling or cleaning fish.</p>
<h3>Building of Eumachia</h3>
<p>Funded by Eumachia, a wealthy priestess, this large building on the east side shows how prominent citizens — including women — paid for public monuments to gain status.</p>
<h3>The Forum granary</h3>
<p>The granary on the west side is now a storehouse for finds. Through its railings you can see amphorae, architectural fragments and some of the <a href="/what-to-see/plaster-casts/">plaster casts</a> of victims.</p>
${tip("Walk to the northern end and look back south for the best view of the full length of the square. In the morning the light falls on the Temple of Jupiter with Vesuvius behind.")}
<h2>Next stops</h2>
<p>Just off the Forum are the <a href="/what-to-see/temple-of-apollo/">Temple of Apollo</a>, the Forum Baths and the start of the Via dell’Abbondanza, Pompeii’s main street. Our <a href="/travel-guide/pompeii-itinerary/">one-day itinerary</a> links them in a logical route.</p>`,
    faqs: [
      { q: "What was the Forum used for in Pompeii?", a: "It was the centre of public life: religious ceremonies, elections and politics, law courts, business and markets all took place in and around the square." },
      { q: "Is the Basilica in Pompeii a church?", a: "No. A Roman basilica was a large public hall used as a law court and for business. The word only later came to mean a type of church." },
    ],
    sources: [SRC.park, SRC.unesco],
    cta: SIGHT_CTA,
    related: ["what-to-see/temple-of-apollo", "what-to-see/house-of-the-faun", "travel-guide/pompeii-itinerary"],
  },
  {
    category: "what-to-see",
    slug: "house-of-the-faun",
    title: "House of the Faun: Pompeii’s Grandest Private Home",
    excerpt: "The House of the Faun, one of the largest and richest houses in Pompeii — the dancing faun statue, the Alexander Mosaic and how to read the layout.",
    summary: "The House of the Faun is one of the largest private houses in Pompeii, occupying a whole city block. It is named after the bronze statuette of a dancing faun found in its atrium. Its famous Alexander Mosaic is now in the National Archaeological Museum of Naples; copies are displayed in the house.",
    featured: true,
    schemaType: "TOURIST_ATTRACTION",
    focusKeyword: "House of the Faun Pompeii",
    tags: ["Sights", "Houses", "Mosaics", "Naples museum"],
    quickFacts: [
      { label: "Type", value: "Aristocratic town house (domus)" },
      { label: "Named after", value: "Bronze statuette of a dancing faun (satyr)" },
      { label: "Famous for", value: "The Alexander Mosaic (original in Naples’ archaeological museum)" },
      { label: "Location", value: "Via della Fortuna, north of the Forum" },
    ],
    content: `<p>Few houses tell you as much about wealth in Pompeii as the House of the Faun. It fills an entire city block, with two atria, two peristyle gardens and floors once covered in some of the finest mosaics of the ancient world.</p>
<h2>The dancing faun</h2>
<p>The bronze statuette that gives the house its name stood in the shallow pool (<em>impluvium</em>) of the main atrium. The figure in the house today is a copy; the original is in the <a href="${SRC.mann.url}">National Archaeological Museum of Naples</a>.</p>
<h2>The Alexander Mosaic</h2>
<p>In an open room between the two gardens lay the Alexander Mosaic, a vast floor picture of Alexander the Great fighting the Persian king Darius, made from over a million tiny tesserae. The original was moved to Naples in the 19th century; a modern reproduction now fills the space in the house.</p>
${info("If you are interested in the mosaics and frescoes, plan a visit to the Naples archaeological museum too. Many of Pompeii’s most important original works are displayed there.")}
<h2>How to read the house</h2>
<ol><li><strong>Entrance</strong>: look down for the mosaic greeting “HAVE” (welcome) on the pavement.</li><li><strong>Tuscan atrium</strong>: the formal reception hall with the faun in its pool.</li><li><strong>First peristyle</strong>: a colonnaded garden.</li><li><strong>Exedra</strong>: where the Alexander Mosaic lay.</li><li><strong>Second, larger peristyle</strong>: the garden at the back of the property.</li></ol>
${verify("Houses at Pompeii open on rotation. Check whether the House of the Faun is open on your date on the " + a(SRC.park.url, "official website") + ".")}
<p>Nearby, look for the bakery and mill on the Vicolo Storto, then continue towards the <a href="/what-to-see/pompeii-forum/">Forum</a>.</p>`,
    faqs: [
      { q: "Where is the original Alexander Mosaic?", a: "In the National Archaeological Museum of Naples. A reproduction is displayed in the House of the Faun." },
      { q: "Why is it called the House of the Faun?", a: "After the bronze statuette of a dancing faun, or satyr, found in the atrium pool. A copy stands there today." },
    ],
    sources: [SRC.park, SRC.mann],
    cta: SIGHT_CTA,
    related: ["what-to-see/pompeii-forum", "what-to-see/villa-of-the-mysteries", "travel-guide/from-naples"],
  },
  {
    category: "what-to-see",
    slug: "ancient-theatres",
    title: "The Theatres of Pompeii: Large Theatre, Odeon and Quadriporticus",
    excerpt: "Pompeii’s theatre district — the open-air Large Theatre, the roofed Small Theatre (Odeon) and the colonnaded Quadriporticus later used by gladiators.",
    summary: "Pompeii’s theatre district, in the south of the city, contains the open-air Large Theatre, the smaller roofed Odeon used for music and recitals, and the Quadriporticus behind them, which was later converted into gladiator barracks. It is one of the best-preserved entertainment complexes from the Roman world.",
    schemaType: "TOURIST_ATTRACTION",
    focusKeyword: "Pompeii theatres",
    tags: ["Sights", "Theatres", "Gladiators"],
    quickFacts: [
      { label: "Includes", value: "Large Theatre, Small Theatre (Odeon), Quadriporticus" },
      { label: "Location", value: "South of the Via dell’Abbondanza, near the Triangular Forum" },
      { label: "Time needed", value: "30–45 minutes" },
    ],
    content: `<p>Entertainment was serious business in Pompeii. In the southern part of the city, built into the natural slope, a whole district was devoted to performances.</p>
<h2>The Large Theatre</h2>
<p>The Large Theatre is a horseshoe of stone seating facing a stage building. It was built in the Hellenistic period and later remodelled by the Romans. Thousands of spectators could watch comedies, tragedies and mimes here, protected from the sun by awnings.</p>
${tip("Climb to the upper rows: the view down over the stage and out towards the countryside helps you understand how the theatre used the hillside.")}
<h2>The Small Theatre (Odeon)</h2>
<p>Next door, the smaller theatre was roofed, which gave better acoustics for music, poetry and recitals. Look for the carved figures at the ends of the seating rows.</p>
<h2>The Quadriporticus</h2>
<p>Behind the stage of the Large Theatre lies a large colonnaded courtyard. Originally a foyer where audiences strolled between acts, it was later converted into barracks for gladiators — finds here included gladiatorial weapons and armour.</p>
<h2>Theatres vs the amphitheatre</h2>
<p>Gladiator fights did not take place in the theatres but in the amphitheatre at the eastern edge of the city, one of the oldest surviving stone amphitheatres. Pair the two in a route — see our <a href="/travel-guide/pompeii-itinerary/">one-day itinerary</a>.</p>
${info("In some summers the park has hosted performances in the ancient theatres. See " + a("/pompeii-tours/night-tours/", "Pompeii at night") + " for evening events.")}`,
    faqs: [
      { q: "Did gladiators fight in Pompeii’s theatres?", a: "No. Theatres hosted plays and music. Gladiator games were held in the amphitheatre, though the Quadriporticus behind the Large Theatre was later used as gladiator barracks." },
    ],
    sources: [SRC.park],
    cta: SIGHT_CTA,
    related: ["pompeii-tours/night-tours", "what-to-see/pompeii-forum", "plan-your-visit/how-long-to-spend"],
  },
  {
    category: "what-to-see",
    slug: "villa-of-the-mysteries",
    title: "Villa of the Mysteries: Pompeii’s Famous Fresco Room",
    excerpt: "The Villa of the Mysteries and its celebrated life-size fresco cycle — what the paintings may show, where the villa is and how to fit it into your visit.",
    summary: "The Villa of the Mysteries is a large suburban villa just outside Pompeii’s Herculaneum Gate. It is famous for a room painted with a life-size frieze on a deep red background, widely interpreted as a ritual linked to the cult of Dionysus. It is about a 15–20 minute walk from the Forum.",
    featured: true,
    schemaType: "TOURIST_ATTRACTION",
    focusKeyword: "Villa of the Mysteries",
    tags: ["Sights", "Frescoes", "Villas"],
    quickFacts: [
      { label: "Location", value: "Outside the Herculaneum Gate, north-west of the city" },
      { label: "Famous for", value: "Life-size figural frieze on a Pompeian-red background" },
      { label: "Walk from the Forum", value: "About 15–20 minutes" },
      { label: "Usually included", value: "In the standard Pompeii ticket (check on the day)" },
    ],
    content: `<p>Many visitors call the Villa of the Mysteries the most memorable room in Pompeii. Its walls carry a continuous painted frieze of almost life-size figures against an intense red background — one of the best-preserved large-scale paintings from the ancient world.</p>
<h2>What do the frescoes show?</h2>
<p>The scenes appear to show a woman taking part in a ritual, accompanied by figures from the world of Dionysus (Bacchus), the god of wine and ecstasy. The most common interpretation is an initiation into the cult’s “mysteries” — hence the villa’s modern name — but scholars still debate the meaning, and some read it as a marriage preparation.</p>
<h2>The villa itself</h2>
<p>Beyond the famous room, the villa was also a working estate, with a wine press and service quarters. Its rooms show how wealthy families combined comfortable living with farming just outside the city walls.</p>
<h2>Getting there</h2>
<p>From the Forum, walk north through the Herculaneum Gate and along the Street of the Tombs, lined with funerary monuments. Allow 15–20 minutes each way.</p>
${tip("Visit the villa first or last in your day — it is at one end of the site. If you enter at Porta Marina, many visitors head here early, before the larger groups arrive.")}
${verify("The villa’s opening can differ from the main site. Check its status on the " + a(SRC.park.url, "official website") + " before walking out.")}`,
    faqs: [
      { q: "Is the Villa of the Mysteries included in the Pompeii ticket?", a: "It is usually included in standard entry, but check on the official website for your date." },
      { q: "How far is the Villa of the Mysteries from the Forum?", a: "About a 15–20 minute walk, through the Herculaneum Gate and along the Street of the Tombs." },
    ],
    sources: [SRC.park],
    cta: SIGHT_CTA,
    related: ["what-to-see/house-of-the-faun", "plan-your-visit/how-long-to-spend", "pompeii-tickets/how-to-buy-tickets"],
  },
  {
    category: "what-to-see",
    slug: "temple-of-apollo",
    title: "Temple of Apollo: One of Pompeii’s Oldest Sanctuaries",
    excerpt: "The Temple of Apollo beside Pompeii’s Forum — its long history, the bronze statues of Apollo and Diana and what to look for in the sanctuary.",
    summary: "The Temple of Apollo stands on the west side of Pompeii’s Forum and is one of the city’s oldest sanctuaries, with origins going back centuries before the Roman period. Its courtyard holds copies of bronze statues of Apollo and Diana; the originals are in Naples.",
    schemaType: "TOURIST_ATTRACTION",
    focusKeyword: "Temple of Apollo Pompeii",
    tags: ["Sights", "Temples", "Forum"],
    content: `<p>Just off the Forum, behind a wall of columns, lies one of the oldest religious sites in Pompeii. The Temple of Apollo was rebuilt several times, but worship here goes back to the city’s early history.</p>
<h2>What to see</h2>
<ul><li><strong>The temple podium</strong> at the far end of the courtyard, reached by a flight of steps.</li><li><strong>The statue of Apollo</strong> shooting an arrow, and opposite him <strong>Diana</strong>, his twin sister — both copies of the bronze originals now in Naples.</li><li><strong>The altar</strong> in front of the temple steps.</li><li><strong>A sundial</strong> mounted on a column — a reminder that the sanctuary was also a public space.</li></ul>
${info("The original bronze statues of Apollo and Diana are in the " + a(SRC.mann.url, "National Archaeological Museum of Naples") + ", together with many other finds from Pompeii.")}
<h2>A sanctuary older than Roman Pompeii</h2>
<p>Pompeii was Oscan and then Samnite before it became a Roman colony in 80 BC, and Greek influence reached it through the cities of the bay. The Temple of Apollo reflects that layered history: its cult, layout and decoration were adapted over time by each new community.</p>
${tip("Stand at the entrance and look along the axis of the courtyard to the temple — then turn around. Vesuvius rises above the Forum behind you.")}
<p>Combine the visit with the <a href="/what-to-see/pompeii-forum/">Forum</a> next door, then continue to the <a href="/what-to-see/house-of-the-faun/">House of the Faun</a>.</p>`,
    faqs: [{ q: "Are the statues in the Temple of Apollo original?", a: "No. The bronze statues of Apollo and Diana on site are copies; the originals are in the National Archaeological Museum of Naples." }],
    sources: [SRC.park, SRC.mann],
    cta: SIGHT_CTA,
    related: ["what-to-see/pompeii-forum", "what-to-see/house-of-the-faun", "plan-your-visit/how-long-to-spend"],
  },
  {
    category: "what-to-see",
    slug: "plaster-casts",
    title: "The Plaster Casts of Pompeii: How They Were Made and Where to See Them",
    excerpt: "The plaster casts of the victims of the AD 79 eruption — how 19th-century archaeologists made them, what recent research has revealed and where they are displayed.",
    summary: "The plaster casts were made by pouring plaster into the hollows left in the hardened ash by the bodies of victims, a method developed under archaeologist Giuseppe Fiorelli in the 1860s. You can see casts in the Garden of the Fugitives and in displays such as the Forum granary. Modern scientific studies continue to reveal who the victims were.",
    schemaType: "TOURIST_ATTRACTION",
    focusKeyword: "Pompeii plaster casts",
    secondaryKeywords: "Pompeii bodies, Garden of the Fugitives, Fiorelli casts",
    tags: ["Sights", "Eruption", "History"],
    content: `<p>Nothing at Pompeii is as moving as the casts of the people who died there. They are not bodies, and not sculptures: they are the shapes of the victims at the moment of death, preserved by the eruption itself.</p>
<h2>How the casts were made</h2>
<p>The victims were buried by layers of volcanic ash and pumice that hardened around them. Over time the bodies decomposed, leaving hollows in the hardened deposits. In the 1860s, the archaeologist Giuseppe Fiorelli developed the technique of pouring liquid plaster into these cavities. Once set, the deposits were dug away to reveal the figure — often with bones and teeth still inside the plaster.</p>
<h2>What recent research has shown</h2>
<p>Scientists have used X-rays, CT scans and DNA analysis to study the casts. Some of this work has challenged long-held stories about who the victims were and how they were related, a reminder that the popular names given to casts are often modern guesses.</p>
<h2>Where to see them</h2>
<ul><li><strong>The Garden of the Fugitives</strong>, in the south-east of the city, where a group of victims was found together.</li><li><strong>The Forum granary</strong>, where casts are displayed with other finds behind railings.</li><li>Occasional exhibitions inside the site.</li></ul>
${verify("Where casts are displayed can change for conservation or exhibitions. Check the " + a(SRC.park.url, "official website") + ".")}
<h2>Visiting with children</h2>
<p>The casts can be upsetting. Talk to children beforehand about what they will see, and let them decide whether to look. See our <a href="/travel-guide/pompeii-with-kids/">tips for visiting Pompeii with kids</a>.</p>
${info("The date of the eruption is traditionally given as 24 August AD 79, from a letter by Pliny the Younger. An inscription found in 2018 has led many researchers to argue for a date in October instead.")}`,
    faqs: [
      { q: "Are the Pompeii casts real bodies?", a: "They are plaster filling the hollows left by the bodies in the hardened volcanic deposits. Many casts contain the victims’ skeletal remains." },
      { q: "Who invented the Pompeii cast technique?", a: "The method was developed under the archaeologist Giuseppe Fiorelli in the 1860s." },
    ],
    sources: [SRC.park, SRC.unesco],
    cta: SIGHT_CTA,
    related: ["what-to-see/pompeii-forum", "travel-guide/pompeii-with-kids", "pompeii-and-vesuvius"],
  },
];
