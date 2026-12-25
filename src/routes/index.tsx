import { lazy, Suspense, useEffect, useState } from "react";
import { jsonLdStringify } from "@/lib/json-ld";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Bot,
  Cable,
  Globe2,
  Layers3,
  LifeBuoy,
  Megaphone,
  Search,
  ShieldCheck,
  Star,
  Workflow,
} from "lucide-react";

import { SiteLayout } from "@/components/layout/SiteLayout";
import { Reveal } from "@/components/shared/Reveal";
import { RotatingText } from "@/components/shared/RotatingText";
import { Testimonials } from "@/components/shared/Testimonials";
import { ChristmasPromo } from "@/components/promo/ChristmasPromo";
import { PipelineDiagram } from "@/components/home/PipelineDiagram";
import { Container } from "@/components/shared/Container";
import { GlowBlob } from "@/components/shared/GlowBlob";
import { HeroWebVisual } from "@/components/shared/HeroWebVisual";
import { SystemShift } from "@/components/home/SystemShift";
import { PartnerTeaser } from "@/components/home/PartnerTeaser";
import { WebSpotlight } from "@/components/shared/WebSpotlight";
import { trackWebSpotlight } from "@/lib/web-spotlight";
import { SERVICE_CATALOG, SERVICE_CATALOG_TOTAL } from "@/lib/services-catalog";
import { CASE_STUDIES } from "@/lib/portfolio-data";
import { LOGO_IMAGE, OG_IMAGE, SITE_URL, siteUrl } from "@/lib/site";
import { LOCATIONS } from "@/data/locations";
import { PageTag } from "@/components/shared/PageTag";
import { SnowCap } from "@/components/snow/SnowCap";

const GlobalNetwork = lazy(() =>
  import("@/components/home/GlobalNetwork").then((m) => ({ default: m.GlobalNetwork })),
);

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HVAC & Plumbing Marketing Agency, Seattle & US | Ethixweb" },
      {
        name: "description",
        content:
          "Websites, AI receptionists, Google Ads and Map Pack SEO for HVAC, plumbing and home service companies. We answer your missed calls and keep the schedule full.",
      },
      {
        property: "og:title",
        content: "Ethixweb - Marketing & AI for HVAC, Plumbing and Home Services",
      },
      {
        property: "og:description",
        content:
          "Websites, AI receptionists, Google Ads and Map Pack SEO for HVAC, plumbing and home service companies.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:url", content: siteUrl("/") },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "HVAC & Plumbing Marketing Agency, Seattle & US | Ethixweb" },
      {
        name: "twitter:description",
        content:
          "We manage your digital operation, from AI booking agents and CRM integrations to websites, SEO and ads.",
      },
      { name: "twitter:image", content: OG_IMAGE },
      { name: "robots", content: "index, follow" },
    ],
    links: [
      { rel: "canonical", href: siteUrl("/") },
      // The hero is a two-column grid; a first frame painted from half of
      // its HTML laid the text out in the wrong column for a moment. Wait
      // for the whole hero (it is all in the first part of the page).
      { rel: "expect", href: "#hero-end", blocking: "render" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: jsonLdStringify({
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          "@id": `${SITE_URL}/#service`,
          name: "Ethixweb",
          url: SITE_URL,
          logo: LOGO_IMAGE,
          image: OG_IMAGE,
          description:
            "Websites, Google Ads, Local Services Ads, Map Pack SEO and AI receptionists for HVAC, plumbing and home service companies.",
          email: "info@ethixweb.com",
          priceRange: "$$",
          openingHours: "Mo-Fr 09:00-17:00",
          parentOrganization: { "@id": `${SITE_URL}/#organization` },
          areaServed: [
            ...LOCATIONS.map((l) => ({ "@type": "City", name: l.city, sameAs: l.wiki })),
            { "@type": "Country", name: "United States" },
          ],
          sameAs: [
            "https://www.facebook.com/ethixweb",
            "https://www.linkedin.com/company/ethixweb/",
            "https://www.instagram.com/ethix.web/",
          ],
        }),
      },
    ],
  }),
  component: Home,
});

// In the order a home service owner thinks about them: the phone, being
// found, ads, the site, their software, reviews, then everything else.
const services = [
  {
    icon: Bot,
    title: "Never miss a call",
    desc: "An AI receptionist that answers every call and text, books the job and texts back the ones you miss, even at 2am on a Saturday.",
    to: "/ai-automation",
  },
  {
    icon: Search,
    title: "Get into the Map Pack",
    desc: "Weekly Google Business Profile updates, review requests and local pages, so you show up when someone nearby searches for AC repair.",
    to: "/marketing",
  },
  {
    icon: Megaphone,
    title: "Google & Local Services Ads",
    desc: "Campaigns built around booked jobs, not clicks, with every call traced back to the ad that drove it.",
    to: "/google-ads-management",
  },
  {
    icon: Globe2,
    title: "A website that books jobs",
    desc: "Fast, mobile-first sites with service pages, trust signals and a call button front and center, built to turn a visit into a call.",
    to: "/web-development",
  },
  {
    icon: Cable,
    title: "ServiceTitan, Jobber & Housecall Pro",
    desc: "Set up and connected, so leads, calls and bookings land in the software your office already runs on.",
    to: "/industries",
  },
  {
    icon: Star,
    title: "5-star reviews on autopilot",
    desc: "Automatic review requests after every job, so your rating keeps climbing without anyone chasing customers.",
    to: "/industries",
  },
  {
    icon: Workflow,
    title: "Follow-ups that run themselves",
    desc: "Missed-call text back, follow-ups and reminders that run on their own, so no lead goes cold.",
    to: "/ai-automation",
  },
  {
    icon: LifeBuoy,
    title: "Support through peak season",
    desc: "Fixes, updates and a real team that answers, so your site and systems keep working when you are busiest.",
    to: "/services",
  },
];

const metrics = [
  { value: "24/7", label: "always on", desc: "Calls answered nights, weekends and peak season." },
  { value: "<1h", label: "support response", desc: "Quick answers from a real support team." },
  { value: "US", label: "operations focus", desc: "United States of America, our home base." },
  { value: "AI", label: "automation ready", desc: "Set up for AI-driven tools and workflows." },
];

const stack = [
  "Missed-call text back",
  "Map Pack",
  "Local Services Ads",
  "ServiceTitan",
  "Review requests",
  "Booked jobs",
  "AI receptionist",
  "Websites",
];

function Home() {
  return (
    <SiteLayout>
      {/* One continuous hero background behind the whole page so the sections
          below share the hero's tint instead of the flat page background.
          The -mt-24 that used to sit on <Hero> lives here now so the gradient
          starts under the navbar. */}
      <div className="relative -mt-24 bg-gradient-hero">
        <Hero />
        <span id="hero-end" hidden />
        <SignalStrip />
        {/* Seasonal, and self-retiring: renders only inside its campaign
            window, so there is no stale sale band to remember to remove.
            See lib/promo.ts. */}
        <ChristmasPromo />
        <Services />
        <TradeProof />
        <ServiceCatalogTeaser />
        {/* The placeholder holds the section's measured height (the smallest
            in each breakpoint's range) while its code loads. With no
            placeholder the section was 0px tall until then, and on a slow
            phone it could pop in at ~1,800px and shove everything below it
            down mid-scroll. */}
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="min-h-[1750px] sm:min-h-[2040px] md:min-h-[2140px] lg:min-h-[1460px] xl:min-h-[1525px]"
            />
          }
        >
          <GlobalNetwork />
        </Suspense>
        <Testimonials />
        <OperatingSystem />
        <Proof />
        <PartnerTeaser />
        <CTA />
      </div>
    </SiteLayout>
  );
}

/** Below lg, HeroWebVisual becomes a low-opacity backdrop sitting behind the
 * text (see Hero below) instead of its own side-by-side column - the value-
 * prop badges ("More booked jobs" etc.) are only meant to float in open space
 * next to the text, not overlap on top of it, so they're hidden in that mode
 * and only shown once a desktop-width (lg) viewport is confirmed. Defaults to
 * false so mobile (the more common first paint) never flashes overlapping
 * badges before this can check; a brief absence of badges on desktop before
 * hydration confirms the width is the safer direction to default. */
function useShowHeroBadges() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setShow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return show;
}

function Hero() {
  const showBadges = useShowHeroBadges();
  return (
    <section className="relative overflow-hidden pb-4 pt-20 sm:pb-28 sm:pt-36 lg:pt-40">
      <div className="absolute inset-0 grid-bg opacity-30" />
      <GlowBlob
        size="md"
        color="primary"
        className="left-1/2 top-0 -translate-x-1/2 opacity-60"
      />

      <Container className="relative grid items-center gap-14 pt-4 sm:pt-12 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative z-10">
          <Reveal>
            <PageTag items={["HVAC", "Plumbing", "Home services"]} />
          </Reveal>
          {/* Not wrapped in <Reveal>: this h1 is the page's LCP element, and
              Reveal's composited opacity/transform transition leaves a
              corrupted, non-self-healing paint of its background-clip:text
              gradient in real Chromium and WebKit alike once the transition
              ends - reproducible every time, not Safari-specific (see the
              [data-reveal] stale-paint note below for the same mechanism
              on other cards). Skipping the animation on this element
              avoids the bug entirely and is better for perceived load
              performance anyway - the LCP heading shouldn't fade in. */}
          <h1 className="mt-7 max-w-5xl pb-2 text-[clamp(2.61rem,6.34vw,6.16rem)] font-extrabold leading-[0.9] text-gradient">
            We run the{" "}
            <span className="tech-3d relative inline-block" data-text="tech.">
              tech.
            </span>
            <br />
            You run the{" "}
            <span
              className="accent-shimmer relative inline-block bg-clip-text text-transparent"
              data-text="business."
              style={{
                backgroundImage: "linear-gradient(135deg, #D13A40 0%, #B32228 50%, #8A181C 100%)",
                // Tailwind's text-transparent only sets `color`; some older
                // WebKit builds need -webkit-text-fill-color too or glyphs
                // render partially opaque/white over the gradient.
                WebkitTextFillColor: "transparent",
              }}
            >
              business.
            </span>
          </h1>
          <Reveal delay={0.16}>
            <p className="mt-7 max-w-2xl text-lg font-medium leading-8 text-foreground/75 sm:text-xl">
              We answer your missed calls, get you into the Google Map Pack and keep the schedule
              full, with websites, ads and AI built for the trades.
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/contact"
                className="btn-primary relative group inline-flex min-w-[200px] items-center justify-center gap-2 rounded-full border border-transparent px-7 py-3.5 font-bold"
              >
                Get more booked jobs
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <SnowCap />
              </Link>
              <Link
                to="/our-work"
                className="btn-secondary group inline-flex min-w-[200px] items-center justify-center gap-2 rounded-full px-7 py-3.5 font-bold"
              >
                See contractor results
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.3}>
            <Link
              to="/hvac-plumbing-marketing"
              className="group mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-text hover:underline"
            >
              See how it works for HVAC & plumbing
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:rotate-45" />
            </Link>
          </Reveal>
        </div>

        {/* Below lg, this becomes a low-opacity full-bleed backdrop sitting behind
         * the text (one cohesive block) instead of a separate stacked section -
         * at lg: and up it reverts to the original side-by-side grid column.
         *
         * The `absolute inset-0` div is deliberately OUTSIDE <Reveal>, not
         * wrapping it: Reveal's own pre-revealed state applies a CSS
         * `transform`, and `transform` on an element creates a new containing
         * block for any absolutely-positioned descendant. With inset-0
         * nested inside Reveal, it was resolving against Reveal's own
         * wrapper - whose auto-height collapses to 0 since its only child is
         * itself absolutely positioned (out of flow, contributes nothing to
         * auto-height). That 0-height window (from first paint until Reveal
         * fires and drops the transform) was a real, measured mobile CLS:
         * the whole hero visual rendered at 0 height, then snapped to its
         * real ~390x537 box once revealed. Keeping inset-0 outside Reveal
         * means it always resolves against the actual positioned section,
         * so it's correctly sized from first paint regardless of Reveal's
         * animation state - Reveal now only fades/slides the content inside
         * an already-correctly-sized box. */}
        <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-25 lg:pointer-events-auto lg:static lg:opacity-100 lg:-ml-8">
          {/* Reveal's plain wrapper div has no size classes of its own, so as a
              flex item under items-center (not stretch) it would otherwise
              shrink-to-fit instead of filling this box the way the old
              inset-0-direct-parent arrangement did - w-full/h-full restores
              that. */}
          <Reveal delay={0.18} className="h-full w-full">
            <HeroWebVisual showBadges={showBadges} assembleEmblem />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

function SignalStrip() {
  return (
    <div className="signal-strip overflow-hidden border-y py-7">
      <div className="flex gap-14 whitespace-nowrap animate-marquee">
        {[...stack, ...stack, ...stack].map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex items-center gap-14 text-xl font-extrabold uppercase tracking-[0.32em] text-muted-foreground/70"
          >
            {item}
            <span className="h-2 w-2 rounded-full bg-primary" />
          </span>
        ))}
      </div>
    </div>
  );
}

/** The home service projects, in the order a contractor relates to them. */
const TRADE_PROOF_SLUGS = ["all-phase-plumbing", "preventive-home-solutions", "garys-pipeline"];

/** Proof from the trades, early on the homepage. Everything here comes from
 * lib/portfolio-data.ts, which only holds real client facts: the headline,
 * the lead metric and the shipped site's screenshot. Nothing is written for
 * this strip, so it cannot claim more than the case studies do. */
function TradeProof() {
  const studies = TRADE_PROOF_SLUGS.map((slug) => CASE_STUDIES.find((c) => c.slug === slug)).filter(
    (c): c is (typeof CASE_STUDIES)[number] => Boolean(c),
  );
  return (
    <section className="relative py-16 sm:py-20">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.24em] text-primary-text">
                Proof from the trades
              </p>
              <h2 className="pb-1 text-4xl font-extrabold leading-tight text-gradient sm:text-5xl">
                Plumbing, drain and HVAC companies we rebuilt.
              </h2>
              {/* The one place the homepage body says where the work is, so
                  search engines tie the brand to Seattle as well as to the
                  trades, and visitors can reach the service-area pages. */}
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                From Tukwila and greater Seattle to Northern Utah. We are based in Washington and
                work with contractors across the US.{" "}
                <Link to="/locations" className="font-semibold text-foreground hover:text-primary">
                  See our service areas
                </Link>
                .
              </p>
            </div>
            <Link
              to="/our-work"
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-primary-text hover:underline"
            >
              See every case study
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
            </Link>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {studies.map((study, i) => {
            const lead = study.metrics[0];
            return (
              <Reveal key={study.slug} delay={i * 0.06} className="h-full">
                <Link
                  to="/our-work/$slug"
                  params={{ slug: study.slug }}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-foreground/[0.02] transition-colors duration-300 hover:border-primary/40"
                >
                  {study.image && (
                    <div className="relative aspect-[16/9] overflow-hidden border-b border-border">
                      <img
                        src={study.image.src}
                        alt={study.image.alt}
                        width={study.image.width}
                        height={study.image.height}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-text">
                      {study.industry}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-bold leading-snug">
                      {study.client}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {study.headline}
                    </p>
                    {lead && (
                      <div className="mt-5 flex items-baseline gap-2 border-t border-border pt-4">
                        <span className="font-display text-2xl font-extrabold text-foreground">
                          {lead.value}
                        </span>
                        <span className="text-xs text-muted-foreground">{lead.label}</span>
                      </div>
                    )}
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

function Services() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-24">
      <GlowBlob size="lg" color="brand" className="left-0 top-1/4 opacity-70" />
      <Container className="relative">
        <Reveal>
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.24em] text-primary-text">
              Built for the trades
            </p>
            <h2 className="pb-1 text-6xl font-extrabold leading-tight text-gradient">
              Everything that keeps your{" "}
              <RotatingText
                texts={["phones ringing.", "schedule full.", "trucks busy.", "reviews coming."]}
                mainClassName="align-bottom"
                elementLevelClassName="text-primary"
                rotationInterval={3500}
                transition={{ type: "spring", damping: 28, stiffness: 380 }}
              />
            </h2>
          </div>
        </Reveal>
        <div className="mt-16 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {services.map((service, index) => (
            <Reveal key={service.title} delay={index * 0.04}>
              <div className="relative h-full">
                <div
                  onMouseMove={trackWebSpotlight}
                  className="group premium-card relative h-full overflow-hidden rounded-2xl p-7 cursor-default"
                >
                  <div className="absolute -right-16 -top-16 h-36 w-36 rounded-full bg-primary/0 blur-3xl" />
                  <WebSpotlight />
                  <service.icon className="h-7 w-7 text-primary/60" strokeWidth={1.7} />
                  <h3 className="mt-7 text-xl font-bold text-foreground">{service.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-foreground/75">{service.desc}</p>
                </div>
                <SnowCap outside shake={false} />
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

function ServiceCatalogTeaser() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-24">
      <GlowBlob size="lg" color="brand" className="right-0 bottom-0 opacity-60" />
      <Container className="relative">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.24em] text-primary-text">
                Full service catalog
              </p>
              <h2 className="pb-1 text-5xl font-extrabold leading-tight text-gradient sm:text-6xl">
                {SERVICE_CATALOG_TOTAL} services, one accountable team.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                From website builds to AI receptionists, ad campaigns, reporting, accessibility, and
                ongoing support - every capability we run, grouped by category.
              </p>
            </div>
            <Link
              to="/services"
              hash="what-we-offer"
              className="btn-secondary group inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 font-bold"
            >
              See all {SERVICE_CATALOG_TOTAL} services
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {SERVICE_CATALOG.map((category, index) => (
            <Reveal key={category.title} delay={(index % 3) * 0.05} className="relative h-full">
              <Link
                to="/services"
                hash="what-we-offer"
                className="group premium-card relative isolate flex h-full -translate-y-1.5 flex-col overflow-hidden rounded-2xl p-7 shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <category.icon
                  aria-hidden="true"
                  strokeWidth={1}
                  className="pointer-events-none absolute -bottom-6 -right-6 h-32 w-32 scale-110 text-primary/[0.08]"
                />

                <div className="relative flex items-center gap-3.5">
                  <span className="flex h-12 w-12 shrink-0 scale-105 items-center justify-center overflow-hidden rounded-2xl bg-primary text-primary-foreground shadow-glow ring-1 ring-white/15">
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent" />
                    <category.icon className="relative h-5 w-5" strokeWidth={2} />
                  </span>
                  <h3 className="font-display text-xl font-bold text-foreground">
                    {category.title}
                  </h3>
                  <span className="ml-auto shrink-0 rounded-full border border-white/10 bg-background/40 px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                    {category.items.length} services
                  </span>
                </div>

                <p className="relative mt-4 flex-1 text-sm leading-6 text-foreground/75">
                  {category.teaser}
                </p>

                <span className="relative mt-6 inline-flex items-center gap-1.5 border-t border-white/10 pt-5 text-sm font-semibold text-primary">
                  See services
                  <ArrowUpRight className="h-3.5 w-3.5 translate-x-0.5 -translate-y-0.5" />
                </span>
              </Link>
              {/* The card is lifted 6px; its drift goes with it. */}
              <SnowCap outside shake={false} className="-translate-y-1.5" />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

const OS_ROWS = [
  {
    icon: ShieldCheck,
    title: "Trustworthy systems",
    desc: "Secure, reliable setups that keep working through your busiest season.",
  },
  {
    icon: Layers3,
    title: "Layered execution",
    desc: "Website, ads, SEO, AI and support under one roof, so nothing falls between vendors.",
  },
  {
    icon: Megaphone,
    title: "Growth connected",
    desc: "Ads, calls, reviews and your CRM tied together around booked jobs and revenue.",
  },
];

function OperatingSystem() {
  return (
    <section className="py-12 sm:py-20">
      <Container>
        <Reveal>
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.24em] text-primary-text">
              How we work
            </p>
            <h2 className="pb-1 text-6xl font-extrabold leading-tight text-gradient">
              Built like your own marketing team.
            </h2>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              One senior team runs your website, ads, Map Pack and AI receptionist, and reports on
              calls and booked jobs, not clicks.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-16">
            <PipelineDiagram stages={OS_ROWS} />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

function Proof() {
  return (
    <section className="py-10 sm:py-20">
      <Container className="grid grid-cols-2 items-stretch gap-5 lg:grid-cols-4">
        {metrics.map((metric, index) => (
          <Reveal key={metric.label} delay={index * 0.05} className="h-full">
            <div className="premium-card web-card metric-flip rounded-2xl p-4 sm:p-6 text-center h-full flex flex-col items-center justify-center transition hover:bg-white/6">
              <div className="metric-flip-inner relative w-full">
                <div className="metric-flip-face flex flex-col items-center justify-center">
                  <div className="text-xl sm:text-4xl font-extrabold text-gradient whitespace-nowrap">
                    {metric.value}
                  </div>
                  <div className="mt-2 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    {metric.label}
                  </div>
                </div>
                <div className="metric-flip-face metric-flip-back absolute inset-0 flex items-center justify-center px-2">
                  <p className="text-xs sm:text-sm font-semibold leading-snug text-foreground/90">
                    {metric.desc}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </Container>
    </section>
  );
}

function CTA() {
  return (
    <section className="px-4 py-12 xs:px-6 sm:py-24 lg:px-8">
      <Reveal>
        <Container className="relative overflow-hidden rounded-4xl bg-card shadow-lg lg:aspect-25/12">
          <div className="grid grid-cols-1 items-center gap-8 px-8 py-14 sm:px-12 sm:py-16 lg:h-full lg:grid-cols-[1.13fr_1fr] lg:items-stretch lg:gap-2 lg:px-0 lg:py-0">
            <div className="relative z-10 flex flex-col justify-center text-center lg:pl-20 lg:pr-6 lg:text-left">
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-primary-text sm:text-sm">
                For HVAC, plumbing & home services
              </p>
              <h2 className="mt-4 font-display text-[2.75rem] font-extrabold leading-[1.05] tracking-tight text-card-foreground sm:text-6xl lg:text-[5rem]">
                Ready for a
                <br />
                fuller <span className="text-primary">schedule?</span>
              </h2>
              <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground sm:text-xl lg:text-xl lg:mx-0">
                Tired of being account #200 at a big agency? Work with a senior team that knows the
                trades, and knows your business by name.
              </p>
              <Link
                to="/contact"
                className="btn-primary relative mt-9 inline-flex items-center gap-2 rounded-full px-8 py-4 font-bold"
              >
                Book a free call <ArrowUpRight className="h-4 w-4" />
                <SnowCap />
              </Link>
            </div>

            <div
              // Tall enough that the pentagon's top/bottom cards (positioned
              // by percentage, symmetric around the 50% hub) clear the
              // container's own edge at every chip-height tier - see
              // SystemShift.tsx's width/min-height breakpoints. Growing
              // height only (not width) keeps the hub exactly centered
              // without touching the radius or card spacing.
              className="relative mx-auto h-[500px] w-full max-w-[340px] overflow-hidden min-[360px]:h-[440px] sm:h-[480px] sm:max-w-[420px] lg:h-full lg:max-w-none"
            >
              <SystemShift />
            </div>
          </div>
        </Container>
      </Reveal>
    </section>
  );
}
