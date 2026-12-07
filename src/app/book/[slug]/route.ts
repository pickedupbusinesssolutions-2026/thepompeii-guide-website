import { bookingRedirect } from "@/lib/tickets/booking-redirect";

/** Booking buttons: /book/<product-slug>/ → partner booking page (see lib/tickets/booking-redirect.ts). */
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return bookingRedirect((await params).slug);
}
