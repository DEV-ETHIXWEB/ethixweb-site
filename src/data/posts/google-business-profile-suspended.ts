import type { Post } from "./types";

const IMG = "/images/blog/google-business-profile-suspended";

const srcSet = (name: string) =>
  `${IMG}/${name}-640w.webp 640w, ${IMG}/${name}-1024w.webp 1024w, ${IMG}/${name}.webp 1672w`;

const post: Post = {
  slug: "google-business-profile-suspended",
  title: "Google Business Profile Suspended? How HVAC and Plumbing Companies Can Get Reinstated",
  metaTitle: "Google Business Profile Suspended? HVAC & Plumbing Guide",
  metaDescription:
    "Google Business Profile suspended? Learn why HVAC and plumbing listings get suspended, how to prepare evidence, and how to appeal for reinstatement.",
  category: "Local SEO",
  readMinutes: 5,
  published: "2026-12-08",
  excerpt:
    "Your company vanished from Google Maps. Before you appeal, find the issue, correct it and gather evidence. Here is how HVAC and plumbing companies can get a suspended profile back.",
  heroImage: {
    src: `${IMG}/hero.webp`,
    srcSet: srcSet("hero"),
    width: 1672,
    height: 941,
    alt: "What happened to your profile? Profile suspended, account restricted or edit rejected. Identify the issue before you appeal.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "A homeowner's air conditioner stops working on a hot afternoon. They search Google for a nearby HVAC contractor, but your company is missing from Maps. A Google Business Profile suspended notice may be the reason your listing has disappeared from local search results.",
    },
    {
      p: "For HVAC and plumbing companies, that can interrupt an important way customers find services and make contact. Don't create another listing or send repeated appeals. First identify the issue, correct it, and prepare supporting evidence.",
    },
    { h2: "What does a suspension mean?" },
    {
      p: "A suspension makes a Business Profile unavailable to the public and prevents owners and managers from managing it. It differs from a rejected edit, which affects one update, and a Google Account restriction, which can affect multiple profiles.",
    },
    { p: "Check Google's appeals tool to identify the action and relevant policy." },
    { h2: "7 issues HVAC and plumbing companies should check" },
    {
      p: "Google does not publish one universal list of suspension reasons. Review these risk areas against its Business Profile guidelines.",
    },
    {
      p: '**1. Keyword-stuffed business name.** Use the name customers recognize. Do not add services, locations, slogans, or phone numbers. "Smith Plumbing – 24/7 Emergency Plumber Seattle" is an inappropriate keyword-expanded name.',
    },
    {
      p: "**2. Ineligible address.** P.O. boxes, remote mailboxes, and virtual offices where the business does not operate are ineligible. Shared offices require permanent signage, customer access during business hours, and the business's own staff.",
    },
    {
      p: "**3. Visible home address.** Contractors who travel to customers can generally qualify as service-area businesses. If customers do not visit the residence, hide its address and enter the areas served.",
    },
    {
      p: "**4. Unrealistic service area.** List places your team genuinely serves. Google generally recommends keeping the area within about two hours' driving time from the business base, although exceptions may apply.",
    },
    {
      figure: {
        src: `${IMG}/storefront-vs-service-area.webp`,
        srcSet: srcSet("storefront-vs-service-area"),
        width: 1672,
        height: 941,
        alt: "Storefront business versus service-area business: customers visit a storefront, a service-area business travels to customers. Hide a residential address when customers are not served there.",
      },
    },
    {
      p: "**5. Duplicate listings.** Google generally permits one profile per business location. Do not create a replacement because the original is suspended or inaccessible.",
    },
    {
      p: "**6. Incorrect categories or contact details.** Choose the fewest categories needed to describe your core business. Use a company-controlled phone number and a website that represents your business.",
    },
    {
      p: "**7. Managing-account restrictions.** A restriction on the Google Account managing profiles can affect associated listings. Check whether Google restricted the profile, the account, or both.",
    },
    { h2: "How to appeal a suspended profile" },
    { h3: "1. Read the decision" },
    {
      p: "Sign in to Google's Business Profile appeals tool. Review the stated reason, relevant policy, and available appeal option.",
    },
    {
      figure: {
        src: `${IMG}/reinstatement-process.webp`,
        srcSet: srcSet("reinstatement-process"),
        width: 1672,
        height: 941,
        alt: "The reinstatement process in five steps: identify, correct, prepare, appeal and monitor. Correct first, appeal second.",
      },
    },
    { h3: "2. Correct the issue" },
    {
      p: "Check the business name, address visibility, service areas, categories, phone number, website, and duplicate listings. Make changes only where needed to reflect how the business operates.",
    },
    { h3: "3. Prepare evidence" },
    {
      p: "Google may request business registration, a license, tax certificates, or utility bills. Ensure the name and address support the details on the profile. Gather documents before opening the evidence form.",
    },
    { h3: "4. Submit a complete appeal" },
    {
      p: "Explain what the company does, how it meets eligibility requirements, and what you corrected. Keep it factual and attach relevant evidence. Review everything before submitting.",
    },
    { h3: "5. Monitor the decision" },
    {
      p: "Check the appeals tool and associated email. Google provides guidance on appeal reviews and profile restrictions. If the managing account is restricted, resolve that through Google Account restrictions before appealing the profile.",
    },
    { h2: "What to do while you wait" },
    {
      p: "Keep other customer contact channels working. Check that your website, service pages, phone number, and contact forms are accurate, and make sure inquiries are answered.",
    },
    {
      p: "If you run Google Local Services Ads, check that account separately. Participating advertisers need an affiliated, public, verified Business Profile, so a suspension may affect advertising eligibility. See Google's Local Services Ads guidance.",
    },
    { p: "Do not create another profile to fill the gap." },
    { h2: "How to reduce the risk of another suspension" },
    {
      p: "Keep your real-world business name and online details consistent. Review address and service-area settings when operations change. Avoid duplicate listings and unnecessary category changes. Limit profile access to authorized people and keep business documents organized.",
    },
    {
      p: "No posting schedule or optimization service can guarantee that a profile will never be suspended. Keep the listing eligible, accurate, and aligned with Google's policies.",
    },
    {
      figure: {
        src: `${IMG}/keep-your-business-visible.webp`,
        srcSet: srcSet("keep-your-business-visible"),
        width: 1672,
        height: 941,
        alt: "Keep your business visible while your profile appeal is pending: website, phone, lead forms and other marketing.",
      },
    },
    { h2: "Keep your local visibility moving" },
    {
      p: "A suspended profile can disrupt discovery on Google, but your website, service pages, local SEO, and lead-handling process still matter.",
    },
    {
      p: "Ethixweb helps HVAC and plumbing businesses strengthen their online presence through industry-focused SEO and local search strategy. Explore our [HVAC SEO services](/hvac-seo) or [plumber SEO services](/plumber-seo) to build visibility beyond a single listing.",
    },
    {
      note: "Need help strengthening your online presence? [Contact Ethixweb](/contact) to discuss your website and explore how a stronger digital presence can help your HVAC or plumbing business attract more local customers.",
    },
  ],
  faqs: [
    {
      q: "Why was my HVAC or plumbing Business Profile suspended?",
      a: "Possible issues include an inaccurate name, ineligible address, misleading service area, duplicate listing, incorrect categories, or a managing-account restriction. Check the specific reason in Google's appeals tool.",
    },
    {
      q: "How long does reinstatement take?",
      a: "Google says appeal reviews can take up to five business days. This does not guarantee reinstatement within that period.",
    },
    {
      q: "Can I create a new profile while mine is suspended?",
      a: "No. Google advises against creating another profile for the same business. Appeal the existing listing instead.",
    },
    {
      q: "Can a home-based contractor have a Business Profile?",
      a: "An eligible contractor who travels to customers can generally use a service-area profile. If customers are not served at the home address, hide it from public view.",
    },
  ],
  related: [
    { label: "HVAC SEO", to: "/hvac-seo" },
    { label: "Plumber SEO", to: "/plumber-seo" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
