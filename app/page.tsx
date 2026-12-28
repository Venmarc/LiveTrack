import Link from 'next/link';
import { createSupabaseServiceClient } from '@/lib/supabase-server';
import { normalizeLandingShipments } from '@/lib/landing-shipments.mjs';
import PublicHeader from '@/components/public-header';
import LandingHero from '@/components/landing/hero';

export const revalidate = 30;

interface LandingShipmentChip {
  trackingNumber: string;
  status: string;
  label: string;
  variant: string;
}

async function getDemoShipments(): Promise<LandingShipmentChip[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return [];
  }

  try {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
      .from('shipments')
      .select('tracking_number, status')
      .order('created_at', { ascending: false })
      .limit(8);
    if (error) return [];
    return normalizeLandingShipments(data);
  } catch {
    return [];
  }
}

export default async function Home() {
  const shipments = await getDemoShipments();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-page)] font-sans text-[var(--color-text)]">
      <PublicHeader />
      <main className="grow flex flex-col">
        <LandingHero />

        <section id="how-it-works" className="lt-section scroll-mt-20">
          <div className="lt-section-inner">
            <h2 className="lt-section-title">How it works</h2>
            <ol className="lt-stops">
              <li className="lt-stop">
                <h3>Dispatch</h3>
                <p>A shipper books the load.</p>
              </li>
              <li className="lt-stop">
                <h3>Transit</h3>
                <p>The engine streams GPS, speed, and heading.</p>
              </li>
              <li className="lt-stop">
                <h3>Delivery</h3>
                <p>The recipient follows every mile, no account needed.</p>
              </li>
            </ol>
          </div>
        </section>

        <section id="try-shipment" className="lt-section lt-section--raised scroll-mt-20">
          <div className="lt-section-inner">
            <h2 className="lt-section-title">Try a live shipment</h2>
            <p className="lt-section-lede">
              Real shipments from the demo engine. Open one to follow its route.
            </p>
            {shipments.length > 0 ? (
              <ul className="lt-chip-row">
                {shipments.map((shipment) => (
                  <li key={shipment.trackingNumber}>
                    <Link
                      href={`/tracking/${shipment.trackingNumber}`}
                      className="lt-route-chip"
                    >
                      <span className="lt-chip-code">{shipment.trackingNumber}</span>
                      <span className={`lt-chip-status lt-chip-status--${shipment.variant}`}>
                        <span className="lt-status-dot" aria-hidden="true" />
                        {shipment.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="lt-section-empty">
                No seeded shipments are available in this environment yet. Sign in to generate demo shipments or book a new one.
              </p>
            )}
          </div>
        </section>
      </main>

      <footer className="lt-footer">
        <p>
          © 2026 LiveTrack logistics simulator. For demonstration and portfolio purposes
          only. Location and carrier data are simulated.
        </p>
      </footer>
    </div>
  );
}
