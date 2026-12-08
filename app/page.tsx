import Header from "@/components/Header";
import Hero from "@/components/Hero";
import AIFocus from "@/components/AIFocus";
import Products from "@/components/Products";
import InsightsGrid from "@/components/InsightsGrid";
import GlobeReach from "@/components/GlobeReach";
import JourneyTower from "@/components/JourneyTower";
import IndustriesStrip from "@/components/IndustriesStrip";
import CompanyOverview from "@/components/CompanyOverview";
import ContactForm from "@/components/ContactForm";
import Clients from "@/components/Clients";
import ImageBanner from "@/components/ImageBanner";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        {/* 1. Hero (video + slide-up AI chatbot) */}
        <Hero />
        <Clients />
        {/* AI focus: right below hero */}
        <AIFocus />
        {/* Products: right after AI-powered SAP solutions */}
        <Products />
        {/* 3. Milestones, Mission & Vision: globe + numbers */}
        <GlobeReach />
        {/* 7. Industries we serve */}
        <IndustriesStrip />
        <ImageBanner image="/img/premium/connected-progress.webp" alt="Blue and white light trails winding through a mountain landscape" title="A clearer path to what comes next." text="From SAP foundations to AI and connected applications, build your next chapter with a team that understands your business." href="/our-services" label="Explore our expertise" />
        <CompanyOverview />
        {/* Our Journey: tower → 360° halls → year rooms (lib/journeyTower.ts) */}
        <JourneyTower />
        {/* 8. Insights */}
        <InsightsGrid />
        {/* 9. Enquiry form */}
        <section id="enquiry" className="bg-mist/60 py-20 sm:py-24">
          <div className="site-container grid items-start gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
            <div className="lg:pt-8">
              <h2 className="hero-title text-3xl font-semibold sm:text-5xl">Let&apos;s Talk</h2>
              <p className="mt-5 max-w-md text-base leading-7 text-copy">Planning an SAP implementation, connecting your systems or exploring AI? Tell us what your team needs.</p>
              <a href="mailto:reachus@ccentrik.com" className="mt-7 inline-block text-lg font-semibold text-brand underline decoration-brand/25 underline-offset-8">reachus@ccentrik.com</a>
              <p className="mt-5 text-sm leading-7 text-copy">Noida, India<br />Monday–Friday, 9:30 AM–6:30 PM IST</p>
              <p className="mt-8 max-w-sm text-sm leading-6 text-copy">This form opens a prepared enquiry in your email app, ready for you to send.</p>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-[0_16px_48px_rgba(11,27,51,.05)] ring-1 ring-ink/8 sm:p-9"><ContactForm /></div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
