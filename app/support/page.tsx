import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Support",
  description: "Contact ShowSignal support.",
};

const supportEmail = "willeymade@gmail.com";

export default function SupportPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-line pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-3xl px-4 py-3 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-md font-display text-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            ShowSignal
          </Link>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-8 sm:py-16">
        <h1 className="font-display text-3xl tracking-tight sm:text-4xl">
          ShowSignal support
        </h1>
        <p className="mt-4 text-base leading-7 text-mute">
          For help with ShowSignal, email us.
        </p>
        <section aria-label="Contact support" className="mt-6 rounded-3xl border border-line bg-panel p-5 sm:p-8">
          <a
            href={`mailto:${supportEmail}`}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-5 py-3 font-semibold text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Email support
          </a>
          <label htmlFor="support-email" className="mt-6 block text-sm font-medium">
            Support email address
          </label>
          <p id="support-email-help" className="mt-2 text-sm leading-6 text-mute">
            Select and copy the address below to use in your email app.
          </p>
          <input
            id="support-email"
            type="text"
            readOnly
            value={supportEmail}
            aria-describedby="support-email-help"
            className="mt-3 min-h-12 w-full min-w-0 select-text rounded-xl border border-line bg-background px-3 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
        </section>
      </main>
    </div>
  );
}
