import { Wordmark } from "@/components/Wordmark";

// A placeholder so the link on the entry screen has somewhere to go (FR-LAND-2, FR-LAND-3). The real privacy page is not written yet.
export default function PrivacyPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[640px] flex-col gap-6 px-6 py-10 font-[family-name:var(--font-inter)] text-[#3F4636]">
      <Wordmark />
      <h1 className="font-[family-name:var(--font-baloo)] text-[32px] font-medium leading-[40px] text-[#141A0A]">Privacy</h1>
      <p className="text-base leading-6">We don&apos;t train on your data.</p>
      <p className="text-base leading-6">
        There are no accounts. What you type stays in this browser tab while you use the app, and nothing is stored on a server.
      </p>
      <p className="text-base leading-6">We use privacy-friendly analytics with no cookies.</p>
      <p className="text-sm leading-5 text-[#95987D]">This page is a short placeholder; the full text is still to be written.</p>
    </main>
  );
}
