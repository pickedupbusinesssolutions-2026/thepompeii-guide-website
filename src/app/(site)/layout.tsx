import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Analytics } from "@/components/analytics/Analytics";
import { BookingClicks } from "@/components/analytics/BookingClicks";
import { AgentTools } from "@/components/analytics/AgentTools";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only z-50 bg-ink px-4 py-3 font-semibold text-ivory focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <Analytics />
      <BookingClicks />
      <AgentTools />
    </>
  );
}
