import { TopBar } from '../components/ui';

export function Privacy({ onBack }: { onBack: () => void }) {
  return (
    <div>
      <TopBar onBack={onBack} />
      <div className="eyebrow">Privacy</div>
      <h1 className="h1" style={{ marginTop: 10 }}>Never post your boarding pass again. <em>Share your stub instead.</em></h1>
      <p className="muted" style={{ fontSize: 17, margin: '16px 0 0' }}>
        A boarding pass barcode holds your name and booking reference, which can be enough for someone to view or change your booking. Boarded is built so that information never leaves your phone.
      </p>

      <div className="prose" style={{ marginTop: 30 }}>
        <section>
          <div className="kept">
            <div className="yes"><div className="eyebrow" style={{ marginBottom: 6 }}>Kept</div>Airports<br />Date<br />Flight number<br />Seat and class</div>
            <div className="no"><div className="eyebrow" style={{ marginBottom: 6 }}>Thrown away</div><s>Your name</s><br /><s>Booking reference</s><br /><s>The scan or screenshot</s></div>
          </div>
        </section>

        <section>
          <h3>Read on your phone</h3>
          <p>The barcode is decoded in your browser. Nothing is uploaded, and there is no Boarded server to upload it to.</p>
        </section>
        <section>
          <h3>Only what's needed</h3>
          <p>The moment a barcode is read, the passenger name and booking reference are discarded. They're never saved, not even for a second screen. The photo or screenshot you scanned isn't kept either.</p>
        </section>
        <section>
          <h3>The name on your stubs</h3>
          <p>If you add a name, it's one you type yourself. It's never taken from the barcode. Shared images leave it off unless you turn on “Show my name on shared images”.</p>
        </section>
        <section>
          <h3>Safe to share</h3>
          <p>Shared stubs and your Travel Wrap show routes, dates and totals only. The barcode printed on a stub is decoration, not a real code.</p>
        </section>
        <section>
          <h3>Where your stubs live</h3>
          <p>Only in this browser on this device. If you clear your browser data or lose your phone, they're gone. That's why Boarded reminds you to save a backup file now and then. The file stays wherever you put it.</p>
        </section>
        <section>
          <h3>No tracking</h3>
          <p>No accounts, no analytics, no ads, no cookies. Airport data comes from the public OurAirports dataset and ships with the app.</p>
        </section>
      </div>
    </div>
  );
}
