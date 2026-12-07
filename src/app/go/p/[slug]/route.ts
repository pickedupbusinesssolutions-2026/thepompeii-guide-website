import { bookingRedirect } from "@/lib/tickets/booking-redirect";

/** Older booking-button address, kept working for links already shared or cached. New pages use /book/<slug>/. */
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return bookingRedirect((await params).slug);
}
