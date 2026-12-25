import { createFileRoute, Link } from "@tanstack/react-router";
import { jsonLdStringify } from "@/lib/json-ld";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
import { Container } from "@/components/shared/Container";
import { GlowBlob } from "@/components/shared/GlowBlob";
import { WebSpotlight } from "@/components/shared/WebSpotlight";
import { trackWebSpotlight } from "@/lib/web-spotlight";
import { OG_IMAGE, SITE_URL, siteUrl } from "@/lib/site";
import { FaqList, faqSchema, type Faq } from "@/components/shared/FaqList";
import { SnowCap } from "@/components/snow/SnowCap";
import {
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Globe2,
  Layers,
  MousePointerClick,
  Search,
  Smartphone,
  Wrench,
  Zap,
} from "lucide-react";

export const Route = createFileRoute("/web-development")({
  head: () => ({
    meta: [
      { title: "Website Design for Home Service Businesses | Ethixweb" },
      {
        name: "description",
        content:
          "Transform your online presence with expert website design. Custom, conversion focused websites for home service businesses: modern, fast, SEO ready.",
      },
      { property: "og:title", content: "Website Design - Ethixweb" },
      {
        property: "og:description",
        content: "Modern and visually stunning websites engineered to convert.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:url", content: siteUrl("/web-development") },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Website Design - Ethixweb" },
      {
        name: "twitter:description",
        content:
          "Transform your online presence with expert website design. Custom, conversion focused websites for home service businesses.",
      },
      { name: "twitter:image", content: OG_IMAGE },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: siteUrl("/web-development") }],
    scripts: [faqSchema(FAQS)],
  }),
  component: Page,
});

const processSteps = [
  {
    n: "01",
    t: "Discovery & Strategy",
    d: "We learn your business, goals and customers before a single pixel is drawn.",
  },
  {
    n: "02",
    t: "Competitor Research",
    d: "We benchmark the local market so your site stands out and outperforms.",
  },
  {
    n: "03",
    t: "Strategic SEO Content",
    d: "Content architected around the terms your future customers actually search.",
  },
  {
    n: "04",
    t: "Personalised Web Design",
    d: "Custom design tailored to your brand, never a template.",
  },
];

const services = [
  {
    i: Code2,
    t: "Custom Website Design",
    d: "Unique, professional designs tailored to reflect your brand and stand out from the competition.",
  },
  {
    i: MousePointerClick,
    t: "Lead Generation Features",
    d: "Integrated forms, call to action buttons and booking systems designed to convert visitors into valuable leads.",
  },
  {
    i: Wrench,
    t: "Maintenance & Support",
    d: "Continuous updates, security monitoring and technical support to keep your website running smoothly and securely.",
  },
  {
    i: Smartphone,
    t: "Responsive Design",
    d: "Optimized for all devices, ensuring a seamless experience for visitors on desktop, tablet and mobile.",
  },
  {
    i: Layers,
    t: "CMS",
    d: "Easy to use platforms like WordPress, allowing you to update content without technical knowledge.",
  },
  {
    i: Search,
    t: "SEO Optimization",
    d: "Built with SEO best practices, increasing visibility and improving rankings to attract more organic traffic.",
  },
];

const promises = [
  "Modern and visually pleasing",
  "User friendly and easy to navigate",
  "Designed for optimal conversions",
  "Responsive across all devices",
  "Interactive with chat and click to call",
  "Fast loading",
];

const SERVICE_SCHEMA = jsonLdStringify({
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Website Design & Development",
  provider: { "@type": "Organization", name: "Ethixweb", url: SITE_URL },
  description:
    "Custom, conversion focused websites for home service businesses: modern, fast, and SEO ready.",
  url: siteUrl("/web-development"),
  areaServed: { "@type": "Country", name: "United States" },
  serviceType: "Web Design and Development",
});

function Page() {
  return (
    <SiteLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SERVICE_SCHEMA }} />
      <PageHero
        icon={Globe2}
        eyebrow="Website Design"
        title="Website design for HVAC, plumbing & home service companies"
      >
        Modern and visually stunning websites, built for home service businesses that want to
        dominate their local market.
      </PageHero>

      {/* What We Do */}
      <section className="py-24">
        <Container className="grid items-center gap-x-16 text-center lg:grid-cols-2 lg:text-left">
          <Reveal>
            <p className="text-sm uppercase tracking-widest text-primary-text mb-4">What We Do</p>
            <h2 className="font-display text-5xl font-bold text-gradient pb-1">
              Expert Website Design for Home Service Businesses
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed lg:mt-0">
              A well designed website is crucial for any home service business looking to stand out
              in today's competitive market. Our expert website design services focus on creating
              visually appealing, user friendly websites that not only represent your brand but also
              drive results.
            </p>
            <Link
              to="/contact"
              className="relative mt-10 inline-flex items-center gap-2 rounded-full bg-gradient-brand px-7 py-3.5 font-medium shadow-glow transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              Contact Us <ArrowUpRight className="h-4 w-4" />
              <SnowCap />
            </Link>
          </Reveal>
        </Container>
      </section>

      {/* Website Process */}
      <section className="py-24 border-y border-white/5 bg-gradient-to-b from-transparent via-primary/[0.03] to-transparent">
        <Container>
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-sm uppercase tracking-widest text-primary-text mb-4">
                Website Process
              </p>
              <h2 className="font-display text-5xl font-bold text-gradient pb-1">
                Designing digital experiences that inspire.
              </h2>
              <p className="mt-5 text-muted-foreground leading-relaxed max-w-xl">
                Our structured SEO approach ensures long term success and measurable results.
              </p>
            </div>
          </Reveal>
          <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {processSteps.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <div
                  onMouseMove={trackWebSpotlight}
                  className="group relative h-full overflow-hidden rounded-3xl glass p-8 hover:bg-white/[0.06] transition"
                >
                  <WebSpotlight />
                  <div className="font-display text-5xl font-bold text-gradient-brand">{s.n}</div>
                  <h3 className="mt-6 font-display text-xl font-semibold">{s.t}</h3>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Services */}
      <section className="py-24">
        <Container>
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-sm uppercase tracking-widest text-primary-text mb-4">Services</p>
              <h2 className="font-display text-5xl font-bold text-gradient pb-1">
                Everything you need under one roof.
              </h2>
            </div>
          </Reveal>
          <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.05}>
                <div
                  onMouseMove={trackWebSpotlight}
                  className="group relative h-full overflow-hidden rounded-3xl glass p-8 hover:bg-white/[0.06] transition"
                >
                  <div className="absolute -top-20 -right-20 h-40 w-40 rounded-full bg-primary/30 blur-3xl opacity-0 group-hover:opacity-100 transition" />
                  <WebSpotlight />
                  <s.i className="h-10 w-10 text-primary mb-6" strokeWidth={1.5} />
                  <h3 className="font-display text-xl font-semibold">{s.t}</h3>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* All of Our Websites Are */}
      <section className="py-24">
        <Container className="glass-strong relative overflow-hidden rounded-[2.5rem] p-8 sm:p-10 lg:p-16">
          <GlowBlob size="md" color="primary" className="-top-32 -right-32" />
          <Reveal>
            <div className="flex items-center gap-3 mb-6">
              <Zap className="h-5 w-5 text-primary" />
              <p className="text-sm uppercase tracking-widest text-primary-text">
                All of Our Websites Are
              </p>
            </div>
            <h2 className="font-display text-5xl font-bold text-gradient max-w-2xl pb-1">
              Built to look great, load fast, and convert.
            </h2>
          </Reveal>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {promises.map((p, i) => (
              <Reveal key={p} delay={i * 0.05}>
                <div className="flex items-center gap-3 rounded-2xl bg-white/[0.03] border border-white/5 px-5 py-4">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                  <span className="text-sm">{p}</span>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap gap-4">
            <Link
              to="/our-work"
              className="inline-flex items-center gap-2 rounded-full glass px-7 py-3.5 font-medium transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              See our work <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="relative inline-flex items-center gap-2 rounded-full bg-gradient-brand px-7 py-3.5 font-medium shadow-glow transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              Request a consultation <ArrowUpRight className="h-4 w-4" />
              <SnowCap />
            </Link>
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="py-24">
        <Container>
          <Reveal>
            <p className="text-sm uppercase tracking-widest text-primary-text">FAQ</p>
            <h2 className="mt-3 font-display text-4xl font-bold text-gradient pb-1">
              Questions about contractor websites.
            </h2>
          </Reveal>
          <FaqList faqs={FAQS} className="mt-10" />
          <p className="mt-8 text-sm text-muted-foreground">
            Want the full checklist? Read{" "}
            <Link
              to="/blog/$slug"
              params={{ slug: "contractor-website-that-books-jobs" }}
              className="font-semibold text-foreground underline decoration-primary/50 underline-offset-4 hover:text-primary"
            >
              what an HVAC or plumbing website needs to book more jobs
            </Link>
            .
          </p>
        </Container>
      </section>
    </SiteLayout>
  );
}

const FAQS: Faq[] = [
  {
    q: "How long does a contractor website take to build?",
    a: "Most home service websites launch in two to four weeks. Larger sites with many service and city pages, or custom integrations, take longer, and the date is agreed in writing before work starts.",
  },
  {
    q: "How much does a website for an HVAC or plumbing company cost?",
    a: "It depends mainly on how many services and service areas need their own pages and what it connects to. We give a fixed price after a free call, covering design, copy, tracking and launch, with no surprise add-ons.",
  },
  {
    q: "Will my new website rank on Google?",
    a: "Every site is built for search from the start: fast loading, a page for each main service and area, proper titles and structured data, and a link to your Google Business Profile. Rankings also depend on reviews and your profile, which we help with too.",
  },
  {
    q: "Can you keep my domain and move my existing site?",
    a: "Yes. You keep your domain, we move the content worth keeping, and we redirect old page addresses to the new ones so you don't lose the search traffic you already have.",
  },
  {
    q: "Do you write the content?",
    a: "Yes. We write service and area pages in plain language from a short interview with you, then you review everything before launch.",
  },
  {
    q: "Will it work with ServiceTitan, Jobber or Housecall Pro?",
    a: "Yes. Booking buttons and forms can send leads straight into your field software, and call tracking shows which pages produce booked jobs.",
  },
];
