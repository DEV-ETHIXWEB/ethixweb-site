import type { Post } from "./types";

const IMG = "/images/blog/website-security-small-business";

const post: Post = {
  slug: "website-security-small-business",
  title: "Your Website Got Hacked. Here's What That Actually Costs.",
  metaTitle: "Website Security for Small Business: What a Hack Really Costs",
  metaDescription:
    "Website security for small business usually gets ignored until a hack hits. Here is what it actually costs, and what keeps it from happening again.",
  category: "Engineering",
  readMinutes: 6,
  published: "2026-11-27",
  excerpt:
    "A hacked small business website rarely looks broken. It keeps loading while it quietly works for someone else. What a hack actually costs, and the ordinary habits that keep one from happening.",
  heroImage: {
    src: `${IMG}/hero.webp`,
    srcSet: `${IMG}/hero-640w.webp 640w, ${IMG}/hero-1024w.webp 1024w, ${IMG}/hero.webp 1512w`,
    width: 1512,
    height: 794,
    alt: "A mock Google search result for a small business site carrying a This site may be hacked warning, beside three quiet signs an owner notices first.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "A customer mentions something strange. They say a pop-up tried to open before they could even find the contact page. A few days later, Google starts showing a warning next to the site in search results: \"This site may be hacked.\" Calls that used to come in from the website have quietly stopped.",
    },
    {
      p: "None of this looked like a break-in. The site still loaded. Nothing crashed. That is usually how it goes, which is exactly why website security for small business matters most before anything looks broken, not after. A hacked small business website keeps working, just not for the business anymore.",
    },
    {
      figure: {
        src: `${IMG}/how-it-happens.webp`,
        srcSet: `${IMG}/how-it-happens-640w.webp 640w, ${IMG}/how-it-happens-1024w.webp 1024w, ${IMG}/how-it-happens.webp 1440w`,
        width: 1440,
        height: 840,
        alt: "Diagram of how a site gets hacked: an automated scan finds one outdated plugin, then spam is injected, visitors are redirected, contact forms are harvested, and the site attacks others.",
      },
    },
    { h2: "What Actually Happens When a Small Site Gets Hacked" },
    {
      p: "Almost none of these hacks involve a person sitting down and typing commands into a terminal. They are automated. A bot scans thousands of sites a day for an outdated plugin, theme, or CMS version with a known security hole, finds one, and lets itself in. From there, a few things typically happen:",
    },
    {
      ul: [
        "**Spam gets injected into the site.** Hidden pages or links for payday loans, counterfeit goods, or pharmaceuticals get added, often invisible to a normal visitor but fully visible to Google.",
        "**Visitors get quietly redirected.** Some percentage of traffic gets bounced to another site entirely, without the business ever noticing anything looked different.",
        "**Contact forms get harvested.** Whatever a customer types into a quote request or booking form gets copied out before it ever reaches the business.",
        "**The site gets used to attack somebody else.** A compromised site becomes a launchpad for sending spam email or attacking other sites, all under the business's own domain name.",
      ],
    },
    {
      figure: {
        src: `${IMG}/what-it-costs.webp`,
        srcSet: `${IMG}/what-it-costs-640w.webp 640w, ${IMG}/what-it-costs-1024w.webp 1024w, ${IMG}/what-it-costs.webp 1440w`,
        width: 1440,
        height: 840,
        alt: "Website security for small business breach costs: one in four businesses breached, 57 percent losing $10,000 to $100,000, 40 percent saying $100,000 could end them, and 181 days before detection.",
      },
    },
    { h2: "What Getting Hacked Actually Costs" },
    {
      p: "Proton AG's 2026 SMB Cybersecurity Report found that hackers breached one in four small and medium businesses in the past year. Of the businesses that were breached, 57 percent lost between $10,000 and $100,000.",
    },
    {
      p: "A separate VikingCloud survey of SMB owners and cyber leaders found that 40 percent said a cyberattack costing $100,000 or less could put their business out of business entirely. That is not a worst-case outlier. That is what a mid-range breach costs against what a small operation can actually absorb.",
    },
    {
      p: "IBM data cited in SonicWall's 2026 Cyber Protect Report puts the average time a breach goes undetected at 181 days, nearly six months of a site quietly working against its own owner before anyone catches it. The same report found that a single SMB breach can exceed $4.91 million in downtime and recovery costs alone, which is reason enough that \"it's just a website\" is the wrong way to think about it.",
    },
    { h2: "Why Small Business Websites Are an Easy Target" },
    {
      p: "Most small business sites run on a content management system like WordPress with a handful of plugins installed for forms, booking, or SEO. That is a perfectly normal setup. It is also exactly what makes these sites an easy target, for a few plain reasons:",
    },
    {
      ul: [
        "**Plugins and themes sit unpatched for months.** Nobody logs in regularly enough to notice an update is available, let alone install it.",
        "**One weak or reused password is all it takes.** A single admin login is often the only thing standing between a bot and full control of the site.",
        "**Nobody is watching.** A busy owner or a small office has no one whose actual job is to check for an unexpected file, a new admin user, or a sudden batch of spam pages.",
      ],
    },
    {
      figure: {
        src: `${IMG}/what-prevents-it.webp`,
        srcSet: `${IMG}/what-prevents-it-640w.webp 640w, ${IMG}/what-prevents-it-1024w.webp 1024w, ${IMG}/what-prevents-it.webp 1512w`,
        width: 1512,
        height: 794,
        alt: "Four website maintenance habits that prevent a hack: updating the CMS and plugins, watching for unauthorized changes, backups that restore, and a real person who answers.",
      },
    },
    { h2: "What Actually Keeps a Site From Getting Hacked" },
    {
      p: "None of this requires anything exotic. It requires the same handful of things done consistently, which is exactly what most small sites never get:",
    },
    {
      ul: [
        "**Keeping the CMS, theme, and plugins updated.** Most security updates exist to close one specific, already-known hole. Skipping them leaves that hole open indefinitely.",
        "**Watching for changes nobody made.** A flagged file change, an unexpected new admin account, or a sudden spike in outbound traffic gets caught early instead of six months later.",
        "**Backups that actually restore.** A backup stored somewhere the hack itself cannot reach turns a disaster into an afternoon of cleanup.",
        "**A real person who answers when something looks off.** Not a support ticket that sits unread for a week.",
      ],
    },
    {
      p: "This is the kind of work Ethixweb's own website maintenance and support covers for the sites it builds: continuous updates, security monitoring, and technical support to keep a site running smoothly and securely, rather than leaving it to quietly rot until something breaks.",
    },
    {
      note: "Ethixweb builds and maintains websites for home service and other small businesses in Seattle, SeaTac, Tukwila, Bellevue, Tacoma, Kent, and across the US, with ongoing maintenance and support built in rather than sold as an afterthought. See what is included in [Ethixweb's website maintenance and support](/web-development), browse [the full range of services](/services), or [book a free call](/contact) to find out whether your current site is actually being watched or just left running.",
    },
  ],
  faqs: [
    {
      q: "How do I know if my website has been hacked?",
      a: "The most common signs are a warning from Google Search Console or directly in search results, visitors reporting strange redirects or pop-ups, a sudden drop in organic traffic, or pages and links on the site that nobody on the team created.",
    },
    {
      q: "Does regular web hosting include security monitoring?",
      a: "Usually not. Most hosting plans guarantee the site stays online, not that it stays secure. Keeping the CMS and plugins updated, watching for unauthorized changes, and maintaining clean backups is typically a separate service layered on top of hosting.",
    },
    {
      q: "How much does ongoing website security monitoring cost compared to recovering from a hack?",
      a: "Ongoing maintenance and monitoring runs as a small, predictable monthly cost. Recovering from a breach is a different story: 57 percent of breached SMBs reported losses of $10,000 to $100,000, per Proton AG's 2026 data.",
    },
    {
      q: "Can a hacked website hurt my Google ranking?",
      a: "Yes. A hacked site can get a \"This site may be hacked\" warning in Google's search results, and it can rank lower or drop out of the results entirely, which cuts off exactly the local search visibility a small business depends on.",
    },
  ],
  related: [
    { label: "Websites for home service businesses", to: "/web-development" },
    { label: "All Ethixweb services", to: "/services" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
