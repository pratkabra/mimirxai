import type { ReactNode } from "react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { Modals } from "@/components/app/Modals";

export function LegalPage({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-ground font-sans text-ink antialiased">
      <Header />
      <main className="w-full pt-28 pb-24 sm:pt-36">
        <article className="mx-auto max-w-[70ch] px-6">{children}</article>
      </main>
      <Footer />
      <Modals />
    </div>
  );
}
