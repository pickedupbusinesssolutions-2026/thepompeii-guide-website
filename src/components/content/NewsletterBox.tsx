/**
 * Newsletter sign-up teaser. Renders only when NEXT_PUBLIC_NEWSLETTER_URL points at a real, consent-compliant
 * signup page (e.g. a free Buttondown / Mailchimp hosted form) — this site never collects emails itself.
 */
export function NewsletterBox() {
  const url = process.env.NEXT_PUBLIC_NEWSLETTER_URL;
  if (!url) return null;
  return (
    <section aria-labelledby="newsletter" className="border border-line bg-paper p-6 sm:p-8">
      <h2 id="newsletter" className="text-2xl font-semibold">Planning a trip to Pompeii?</h2>
      <p className="mt-2 max-w-xl text-ink-soft">Get our occasional planning notes: new guides, seasonal changes and practical tips. No spam, unsubscribe any time.</p>
      <a href={url} target="_blank" rel="noopener" className="btn-primary mt-5">Subscribe</a>
    </section>
  );
}
