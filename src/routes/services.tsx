import { createFileRoute, Link } from "@tanstack/react-router";
import { jsonLdStringify } from "@/lib/json-ld";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Container } from "@/components/shared/Container";
import { Reveal } from "@/components/shared/Reveal";
import { GlowBlob } from "@/components/shared/GlowBlob";
import { HeroWebVisual } from "@/components/shared/HeroWebVisual";
import { MarqueeBand } from "@/components/shared/MarqueeBand";
import { EditorialHeader } from "@/components/shared/EditorialHeader";
import { EngagementRhythm } from "@/components/shared/EngagementRhythm";
import { SERVICE_CATALOG, SERVICE_CATALOG_TOTAL } from "@/lib/services-catalog";
import {
  ArrowUpRight,
  Hammer,
  Map,
  Telescope,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { OG_IMAGE, siteUrl } from "@/lib/site";
import { PageTag } from "@/components/shared/PageTag";
import { FaqList, faqSchema } from "@/components/shared/FaqList";
import { SnowCap } from "@/components/snow/SnowCap";
import { POSTS } from "@/data/posts";
import { SOLUTIONS } from "@/data/solutions";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Marketing Services for HVAC & Plumbing Contractors | Ethixweb" },
      {
        name: "description",
        content:
          "Websites, Google Ads, Local Services Ads, SEO, conversion tracking and lead gen for US home service businesses.",
      },
      { property: "og:title", content: "Ethixweb Services" },
      {
        property: "og:description",
        content: "Marketing services for plumbing, HVAC and electrical contractors.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:url", content: siteUrl("/services") },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Ethixweb Services" },
      {
        name: "twitter:description",
        content:
          "Websites, Google Ads, Local Services Ads, SEO, conversion tracking and lead gen for US home service businesses.",
      },
      { name: "twitter:image", content: OG_IMAGE },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: siteUrl("/services") }],
    scripts: [
      faqSchema(FAQS),
      {
        type: "application/ld+json",
        children: jsonLdStringify({
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Ethixweb Services",
          url: siteUrl("/services"),
          description:
            "Websites, Google Ads, Local Services Ads, SEO, conversion tracking and lead gen for US home service businesses.",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Website Design & Development",
              url: siteUrl("/web-development"),
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "AI & Workflow Automation",
              url: siteUrl("/ai-automation"),
            },
            {
              "@type": "ListItem",
              position: 3,
              name: "Social Media Marketing",
              url: siteUrl("/marketing"),
            },
            {
              "@type": "ListItem",
              position: 4,
              name: "Graphic Design & Branding",
              url: siteUrl("/graphic-design"),
            },
          ],
        }),
      },
    ],
  }),
  component: Services,
});

const ENGAGEMENT_STEPS = [
  {
    icon: Telescope,
    t: "Audit",
    d: "We tear down your current site, ads and tracking, and show you exactly where leads leak.",
  },
  {
    icon: Map,
    t: "Plan",
    d: "A prioritized roadmap with expected impact per item - you approve what we build, and why.",
  },
  {
    icon: Hammer,
    t: "Build",
    d: "Senior hands ship the site, campaigns and integrations in weeks, not quarters.",
  },
  {
    icon: TrendingUp,
    t: "Optimize",
    d: "Weekly iteration on real data: calls, bookings and revenue - not vanity dashboards.",
  },
];

const FAQS = [
  {
    q: "Do you only work with home service businesses?",
    a: "It's our specialty, not a limit. Most of our playbooks were sharpened on plumbing, HVAC and electrical contractors - but we also run systems for charter operators, healthcare providers and DTC brands. If your business lives on leads and bookings, the system fits.",
  },
  {
    q: "Can you work with my existing website?",
    a: "Usually, yes. We audit what you have first - if the foundation is solid we improve it instead of rebuilding for the sake of it. If a rebuild genuinely pays for itself, we'll show you the math before touching anything.",
  },
  {
    q: "How do you price projects?",
    a: "Fixed scope, fixed price for builds; a flat monthly rate for ongoing marketing and management. No percentage-of-ad-spend games, and no surprise invoices - every engagement starts with a written scope you approve.",
  },
  {
    q: "How fast can we start?",
    a: "The audit starts within a few business days of a signed scope. Most websites launch in 2-4 weeks; campaigns typically go live in the first two weeks alongside tracking setup.",
  },
  {
    q: "Who actually does the work?",
    a: "The senior team you talk to. No account managers relaying messages, no outsourced production line - the people on your kickoff call are the people building your system.",
  },
];

function Services() {
  return (
    <SiteLayout>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative -mt-24 overflow-hidden bg-gradient-hero pb-20 pt-36 sm:pb-24 sm:pt-44">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <GlowBlob
          size="md"
          color="primary"
          className="left-1/2 top-0 -translate-x-1/2 opacity-60"
        />
        <div className="pointer-events-none absolute inset-x-0 top-24 mx-auto w-full max-w-5xl scale-110 opacity-10">
          <HeroWebVisual showBadges={false} />
        </div>

        <Container className="relative">
          <div className="max-w-3xl">
            <Reveal>
              <PageTag items={["Services"]} icon={Wrench} />
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="mt-7 max-w-3xl text-balance pb-1 text-[clamp(2.5rem,5.2vw,4.5rem)] font-extrabold leading-[1.06] text-gradient">
                Everything a home service business needs to{" "}
                <span className="text-primary">grow.</span>
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                Websites, ads, SEO and tracking, handled by a senior team that actually answers the
                phone.
              </p>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  to="/contact"
                  className="btn-primary relative group inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-bold"
                >
                  Start a project
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  <SnowCap />
                </Link>
                <a
                  href="#what-we-offer"
                  className="btn-secondary group inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-bold"
                >
                  Browse services
                  <ArrowUpRight className="h-4 w-4 rotate-90 transition-transform duration-200 group-hover:rotate-[100deg]" />
                </a>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <MarqueeBand
        items={SERVICE_CATALOG.flatMap((category) => category.items.map((item) => item.title))}
        rotate={false}
      />

      {/* ── What we offer ─────────────────────────────────────────────────── */}
      <section id="what-we-offer" className="scroll-mt-24 py-24">
        <Container>
          <Reveal>
            <div className="flex items-baseline gap-5">
              <span
                aria-hidden="true"
                className="select-none font-display text-6xl font-extrabold leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(165,28,34,0.5)] sm:text-7xl"
              >
                {String(SERVICE_CATALOG_TOTAL).padStart(2, "0")}
              </span>
              <div className="h-px flex-1 bg-gradient-to-r from-primary/40 to-transparent" />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="mt-6 max-w-2xl">
              <p className="mb-4 text-sm uppercase tracking-widest text-primary-text">
                What we offer
              </p>
              <h2 className="pb-1 font-display text-4xl font-bold text-gradient sm:text-5xl">
                Everything under one roof.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {SERVICE_CATALOG_TOTAL} services across website, AI, growth, data, accessibility,
                and support - run by one team instead of five disconnected vendors.
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_CATALOG.map((category, i) => {
              const ctaLabel = category.to === "/contact" ? "Get in touch" : "Learn more";
              const CategoryCard = (
                <div className="group/cat premium-card relative isolate flex h-full -translate-y-1.5 flex-col overflow-hidden rounded-3xl p-7 shadow-lg">
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.08] to-transparent" />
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
                    <h3 className="font-display text-lg font-bold tracking-tight">
                      {category.title}
                    </h3>
                    <span className="ml-auto shrink-0 rounded-full border border-border bg-background/40 px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                      {String(category.items.length).padStart(2, "0")}
                    </span>
                  </div>

                  <ul className="relative mt-6 space-y-4 border-t border-border/70 pt-5">
                    {category.items.map((item) => (
                      <li key={item.title} className="flex gap-3">
                        <item.icon
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          strokeWidth={1.75}
                        />
                        <div>
                          <p className="text-sm font-semibold text-foreground">{item.title}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            {item.description}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* mt-auto pins this to the card's bottom edge regardless of how
                      many items sit above it, so every card - 2 items or 6 - ends
                      on the same footer band instead of a variable-length list. */}
                  <span className="relative mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-primary">
                    {ctaLabel}
                    <ArrowUpRight className="h-3.5 w-3.5 translate-x-0.5 -translate-y-0.5" />
                  </span>
                </div>
              );

              return (
                <Reveal key={category.title} delay={(i % 3) * 0.06} className="relative h-full">
                  {category.to ? (
                    <Link
                      to={category.to}
                      className="block h-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                    >
                      {CategoryCard}
                    </Link>
                  ) : (
                    CategoryCard
                  )}
                  {/* The card is lifted 6px; its drift goes with it. */}
                  <SnowCap outside shake={false} className="-translate-y-1.5" />
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ── How an engagement runs - this page's signature strip ─────────── */}
      <section className="border-y border-border bg-foreground/[0.015] py-20">
        <Container>
          <EditorialHeader
            className="mb-12"
            index="04"
            eyebrow="How an engagement runs"
            title="Audit first. Build second. Optimize forever."
            sub="Every service above plugs into the same four-beat operating rhythm, so you always know what happens next."
          />
          <EngagementRhythm steps={ENGAGEMENT_STEPS} />
        </Container>
      </section>

      {/* ── Specialist pages, one per trade and search ─────────────────── */}
      <section className="py-12">
        <Container>
          <EditorialHeader
            className="mb-8"
            index="05"
            eyebrow="By trade"
            title="Built for HVAC and plumbing specifically."
          />
          <ul className="flex flex-wrap gap-3">
            {SOLUTIONS.map((sol) => (
              <li key={sol.slug}>
                <Link
                  to={"/" + sol.slug}
                  className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  {sol.label}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/tools/missed-call-calculator"
                className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                Missed call calculator <span aria-hidden="true">→</span>
              </Link>
            </li>
          </ul>
        </Container>
      </section>

      {/* ── Guides: links the strongest service page to the articles ─────── */}
      <section className="py-20">
        <Container>
          <EditorialHeader
            className="mb-10"
            index="06"
            eyebrow="Free guides"
            title="Learn how the system works before you buy it."
          />
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {POSTS.slice(0, 6).map((p) => (
              <li key={p.slug}>
                <Link
                  to="/blog/$slug"
                  params={{ slug: p.slug }}
                  className="glass group flex h-full flex-col rounded-2xl p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <span className="text-xs font-bold uppercase tracking-widest text-primary-text">
                    {p.category}
                  </span>
                  <span className="mt-2 font-display text-lg font-semibold leading-snug group-hover:text-primary">
                    {p.title}
                  </span>
                  <span className="mt-auto pt-4 text-sm font-semibold text-muted-foreground group-hover:text-foreground">
                    Read the guide →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ── FAQs ─────────────────────────────────────────────────────────── */}
      <section className="py-20">
        <Container>
          <EditorialHeader
            className="mb-10"
            index="?"
            eyebrow="Before you ask"
            title="The questions every new client asks."
          />
          <FaqList faqs={FAQS} />
        </Container>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────────────
          Full-crimson finale panel, matching the careers and portfolio pages.
          Same in both themes, so colors are hardcoded. */}
      <section className="px-4 pb-24 pt-4 xs:px-6 lg:px-8">
        <Reveal>
          <Container className="relative overflow-hidden rounded-4xl bg-[linear-gradient(135deg,#9d1b20_0%,#6b1114_45%,#30090b_100%)] px-6 py-12 text-center shadow-glow ring-1 ring-white/10 sm:px-12 sm:py-14 lg:py-16">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(55%_60%_at_50%_0%,rgba(255,255,255,0.14),transparent_70%)]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(40%_50%_at_90%_100%,rgba(0,0,0,0.35),transparent_70%)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-display text-[16vw] font-extrabold leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.09)] lg:text-[9rem]"
            >
              GROWTH
            </span>
            <div className="relative mx-auto max-w-2xl">
              <h2 className="pb-1 font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                One team for your whole growth system.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-white/75 sm:text-lg">
                Stop stitching together freelancers and point tools. Tell us what growth looks like
                for you - we&apos;ll map the system that gets you there.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/contact"
                  className="magnetic group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-bold text-[#7a1418] shadow-[0_14px_40px_-12px_rgba(0,0,0,0.55)]"
                >
                  Start a project
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
                </Link>
                <Link
                  to="/our-work"
                  className="magnetic inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-bold text-white transition-colors hover:bg-white/10"
                >
                  See the results
                </Link>
              </div>
            </div>
          </Container>
        </Reveal>
      </section>
    </SiteLayout>
  );
}
