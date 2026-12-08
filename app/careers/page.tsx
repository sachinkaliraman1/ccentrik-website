import ImageBanner from "@/components/ImageBanner";
import type { Metadata } from "next";
import { PageShell, PageHero, Section } from "@/components/PageShell";
import { Principles } from "@/components/InnerContent";
import CareersOpportunities from "@/components/CareersOpportunities";
import CareersVideo from "@/components/CareersVideo";
export const metadata: Metadata = { title: "Careers | Ccentrik", description: "Explore SAP consulting and development careers with Ccentrik." };
export default function Page(){return <PageShell><PageHero className="careers-hero" eyebrow="Careers" title="Do meaningful work. Keep getting better." text="Bring your curiosity, your SAP expertise and your own way of thinking. Build your next chapter with a team that learns together." visual={<CareersVideo />} actions={<a className="button-primary" href="#opportunities">Explore opportunities</a>} />
<Section title="A place to contribute and grow."><Principles items={[["Learn through delivery","Work on real business challenges and learn from colleagues across functional and technical disciplines."],["Work with people","Collaborate closely, share what you know and see how your work helps the team using it."],["Build your expertise","Develop deeper SAP skills while exploring new tools, processes and ways to solve problems."]]} /></Section>
 <ImageBanner image="/img/premium/people-collaboration.webp" alt="Illustrative collaboration in a contemporary workplace" title="Your next chapter starts with people." text="Bring your perspective to real business challenges. Grow through the work you do together." href="#opportunities" label="View opportunities" />
<div id="opportunities" className="product-page-anchor"><Section title="Find your next opportunity." sub="Explore our current openings and apply directly to our recruitment team." tint><CareersOpportunities /></Section></div>
</PageShell>}
