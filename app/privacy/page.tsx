export const metadata = {
  title: "ShowSignal privacy — draft",
  robots: { index: false, follow: false },
};
export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12 text-foreground">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">ShowSignal</p>
      <h1 className="mt-3 font-display text-3xl sm:text-4xl">Privacy policy — draft for review</h1>
      <p className="mt-4 rounded-2xl border border-line bg-panel p-5">Preview only. This draft is not the published policy. The items at the end require review before publication.</p>
      <div className="mt-8 space-y-8 text-base leading-7">
        <section><h2 className="text-xl font-semibold">About this draft</h2><p className="mt-2">This describes the ShowSignal iOS Build 50 candidate and information from earlier versions. You can browse without creating or signing in to an account. Registration, cloud sync and new alert controls are temporarily unavailable in this build.</p></section>
        <section><h2 className="text-xl font-semibold">On your device</h2><p className="mt-2">Follows, locked shows and your home area are stored on the device. You can change follows and locked shows in the app. Device or operating-system backups may also contain local app data.</p></section>
        <section><h2 className="text-xl font-semibold">Search and location</h2><p className="mt-2">To find shows, the app sends search terms, artist or venue selections, area, radius and date or page parameters to the ShowSignal service. Depending on the search, the area can include a ZIP code or latitude and longitude. The service requests event information from Ticketmaster. Vercel hosts the service; request metadata may be logged and responses may be cached.</p><p className="mt-2">If you choose to use device location, the app asks for foreground location permission and uses the location to find nearby shows and identify a home area. You can use a ZIP code instead and can change location permission in device settings.</p></section>
        <section><h2 className="text-xl font-semibold">Calendar, sharing and external links</h2><p className="mt-2">When you choose Add to Calendar, the app requests calendar access and creates a show event in a writable calendar. It keeps a local link to the event and can remove that linked event when you ask. Sharing uses the device share sheet. Event artwork and ticket links can lead to third-party services, including Ticketmaster, whose own practices apply.</p></section>
        <section><h2 className="text-xl font-semibold">Earlier accounts and alerts</h2><p className="mt-2">Earlier versions supported Supabase accounts and anonymous identities. Records could include an email address and user ID, follows, saved shows or going status, notification settings and an Expo push token. Installing or using Build 50 does not automatically delete those records or tokens. Choosing Check existing account can initialize or refresh a stored Supabase session.</p><p className="mt-2">Although new alert controls are unavailable in Build 50, legacy server processing remains configured and may still send alerts using older records. Contact support about an earlier account, its data or alerts.</p></section>
        <section><h2 className="text-xl font-semibold">Contact</h2><p className="mt-2">For privacy questions or requests, contact <a className="underline" href="mailto:willeymade@gmail.com">willeymade@gmail.com</a>. Do not send passwords or tokens by email.</p></section>
        <section className="rounded-2xl border border-line bg-panel p-5"><h2 className="text-xl font-semibold">Owner review required before publication</h2><p className="mt-2">Confirm current retention and deletion practices for legacy accounts, push tokens, backups, logs and caches; whether legacy alerts remain active; the handling and response process for privacy requests; provider and SDK data collection, sharing and any analytics; and the operating identity and applicable privacy rights. A clean-device network capture and provider retention details were not verified for this draft.</p></section>
      </div>
    </main>
  );
}
