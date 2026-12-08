import ImageBanner from "@/components/ImageBanner";
import type { Metadata } from "next";
import { PageShell, PageHero, Section, CTA } from "@/components/PageShell";
import { PillarCards, Principles } from "@/components/InnerContent";
import { pillars } from "@/lib/content";
export const metadata: Metadata = { title: "Sustainability | Ccentrik", description: "People, Planet and Product: our approach to responsible business and technology." };
export default function Page() {
 return <PageShell><PageHero eyebrow="Sustainability" title="Progress with people and the planet in mind." text="Responsibility belongs in everyday choices: how we care for our team, contribute to our communities and build technology." img="/img/premium/responsible-growth.webp" imgAlt="Green fields and wind turbines in the morning light" />
 <Section title="Three pillars. One responsibility." sub="People, Planet and Product guide our approach to corporate social responsibility."><PillarCards items={pillars} /></Section>
 <ImageBanner image="/img/premium/responsible-growth.webp" alt="Wind turbines above a green agricultural landscape" title="Thoughtful choices. Lasting progress." text="From the systems we build to the resources we use, responsibility is part of how we move forward." />
 <Section title="Small actions deserve lasting attention." tint><Principles items={[["Care for people", "Make wellbeing part of the working day, including preventive health awareness and access to care."],["Contribute locally", "Take part in community initiatives and give environmental commitments practical expression."],["Build thoughtfully", "Help teams reduce manual effort and use their technology resources with greater care."]]} /></Section><CTA title="Let's build progress responsibly." /></PageShell>;
}
