import { Closing, Experience, Footer, Hero, Journey, Location, StayAndPlay } from "@/components/sections/landing";
import { Reveal } from "@/components/sections/landing-motion";
import { RevealText } from "@/components/sections/reveal-text";
import { SiteHeader } from "@/components/sections/site-header";
import { InquiryForm } from "@/components/inquiry/inquiry-form";
import { Suspense } from "react";
import { inquiry, site } from "@/lib/content";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">{site.skip}</a>
      <SiteHeader brand={site.brand} links={site.navigation} primaryLabel={site.primaryNavLabel} menuLabel={site.menuLabel} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Experience />
        <StayAndPlay />
        <Journey />
        <section className="section inquiry-section" id="inquire" tabIndex={-1} aria-labelledby="inquiry-title">
          <div className="container">
            <Reveal>
              <h2 id="inquiry-title"><RevealText>{inquiry.title}</RevealText></h2>
              <p className="inquiry-intro" data-text-support>{inquiry.intro}</p>
            </Reveal>
            <Suspense fallback={<div className="inquiry-loading" aria-busy="true" />}>
              <InquiryForm />
            </Suspense>
          </div>
        </section>
        <Location />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
