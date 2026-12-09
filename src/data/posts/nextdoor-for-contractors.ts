import type { Post } from "./types";

const IMG = "/images/blog/nextdoor-for-contractors";

const srcSet = (name: string) =>
  `${IMG}/${name}-640w.webp 640w, ${IMG}/${name}-1024w.webp 1024w, ${IMG}/${name}.webp 1672w`;

const post: Post = {
  slug: "nextdoor-for-contractors",
  title: "Nextdoor for Contractors: How to Become the Name Neighbors Recommend",
  metaTitle: "Nextdoor for Contractors: How to Earn Local Recommendations",
  metaDescription: "Learn how HVAC and plumbing contractors can use Nextdoor to earn honest recommendations, build local trust, and turn neighborhood referrals into booked jobs.",
  category: "Local SEO",
  readMinutes: 5,
  published: "2026-12-09",
  excerpt: "When a neighbor asks for a plumber they trust, you want your name in the replies. Here is how HVAC and plumbing contractors can earn Nextdoor recommendations without turning the feed into an ad.",
  heroImage: {
    src: `${IMG}/hero.webp`,
    srcSet: srcSet("hero"),
    width: 1672,
    height: 941,
    alt: "How a local recommendation becomes a customer: a homeowner needs help, asks nearby neighbors, neighbors recommend a trusted plumbing company, and the business receives an inquiry.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    { p: "It is 7:40 on a Tuesday morning. A homeowner in Kent spots a damp patch spreading across the garage ceiling. Instead of opening Google, she asks her neighborhood on Nextdoor: \"Anyone have a plumber they trust?\"" },
    { p: "Three neighbors respond. Two mention the same company. By lunchtime, that contractor has a call." },
    { p: "That is word-of-mouth marketing in a digital setting. For plumbing and HVAC businesses, Nextdoor offers a way to join local conversations where homeowners exchange recommendations. The goal is not to turn the neighborhood feed into an advertisement. It is to become a business people feel comfortable recommending." },
    { h2: "Why Nextdoor Works Differently From Google" },
    { p: "Google helps homeowners discover businesses through search results, listings, and reviews. Nextdoor adds a local perspective: recommendations from people who live nearby." },
    { p: "That familiarity can matter when homeowners choose someone to enter their home, particularly for urgent repairs. Nextdoor complements search; it does not replace it." },
    { h2: "Step 1: Complete Your Business Page" },
    { p: "Nextdoor offers free Business Pages where companies can share information, photos, and collect recommendations. Start with its Business Page setup guide." },
    {
      ul: [
        "**Use accurate details.** Keep your business name, phone number, and website consistent with other listings.",
        "**Set a realistic service area.** Name only the cities and neighborhoods your team serves.",
        "**Add real photos.** Show technicians, vehicles, equipment, or completed work rather than unrelated stock images.",
        "**Describe your services clearly.** Explain which plumbing or HVAC jobs you handle and whether emergency service is available, if applicable.",
      ],
    },
    { p: "Make it easy to see whether you serve the area and handle the job." },
    {
      figure: {
        src: `${IMG}/trustworthy-contractor-profile.webp`,
        srcSet: srcSet("trustworthy-contractor-profile"),
        width: 1672,
        height: 941,
        alt: "The elements of a trustworthy contractor profile: a clear business identity, authentic project photos, a defined service area, and services with contact details.",
      },
    },
    { h2: "Step 2: Ask for Recommendations Without Pressure" },
    { p: "Ask after a job goes well whether the customer would be comfortable recommending your business. A brief personal message feels more natural than a mass campaign. Share your page link if requested." },
    { p: "Let customers decide freely. Never write a recommendation while pretending to be a customer, and do not offer a reward in exchange for a positive recommendation." },
    { p: "Nextdoor explains the process in its recommendations FAQ. Check platform requirements. The FTC addresses fake reviews and incentives tied to positive sentiment in its consumer reviews guidance." },
    { p: "The aim is to make it easy for real customers to share honest experiences, not to manufacture social proof." },
    { h2: "Step 3: Join Conversations Without Selling" },
    { p: "A neighborhood feed is not a billboard. Offer practical information instead of promoting your services in every reply. If someone asks about a rising water bill or an unevenly heated room, share general guidance. Do not diagnose a problem you cannot inspect." },
    { p: "Share seasonal reminders, such as disconnecting outdoor hoses before winter or checking air-conditioning systems before summer. Keep advice accurate and relevant." },
    { p: "Nextdoor supports business updates through its Business Posts tools. Ask whether the post would help a neighbor who never hires you. If not, rethink it." },
    {
      figure: {
        src: `${IMG}/helpful-participation-vs-promotion.webp`,
        srcSet: srcSet("helpful-participation-vs-promotion"),
        width: 1672,
        height: 941,
        alt: "Helpful participation versus constant promotion: a contractor who answers a neighbor's question builds trust, while repeated sales posts push people away.",
      },
    },
    { h2: "Step 4: Handle Complaints Professionally" },
    { p: "A negative comment can feel personal, but a defensive reply can make matters worse. Read the concern carefully, acknowledge the frustration, and invite the person to contact your office privately. Investigate and follow through. Never reveal customer addresses or appointment details publicly. Professionalism matters most when a conversation is uncomfortable." },
    { h2: "Step 5: Connect Nextdoor to Your Website and Lead Tracking" },
    { p: "Your website and response process turn recommendations into opportunities. Make services, service areas, phone number, and booking options easy to find. Use a dedicated landing page or call tracking to identify Nextdoor inquiries and measure whether they produce worthwhile leads." },
    { p: "Ethixweb helps plumbing and HVAC companies connect [website design, SEO, advertising, and lead tracking](/hvac-plumbing-marketing). That helps connect local visibility to actual inquiries. Answer the phone, too: a recommendation loses value if nobody responds." },
    {
      figure: {
        src: `${IMG}/local-visibility-to-booked-jobs.webp`,
        srcSet: srcSet("local-visibility-to-booked-jobs"),
        width: 1672,
        height: 941,
        alt: "From local visibility to booked jobs in five steps: local recommendation, website visit, incoming inquiry, fast follow-up and tracking results.",
      },
    },
    { h2: "A Simple Weekly Routine" },
    { p: "Check recommendations, answer a useful question, and share a seasonal tip when relevant. Review inquiries weekly to see which came from Nextdoor. Note the questions people ask most often; they can reveal useful topics for future posts. Consistency beats constant, unfocused promotional posting." },
    { h2: "Become the Business Neighbors Remember" },
    { note: "A genuinely strong Nextdoor presence grows from reliable work and helpful conversations, not constant promotion. If your plumbing or HVAC company needs to turn local attention into qualified inquiries, [talk to the Ethixweb team](/contact) about connecting your website, marketing, and lead tracking." },
  ],
  faqs: [
    {
      q: "Is Nextdoor free for contractors?",
      a: "Nextdoor offers free Business Pages. Paid advertising options are also available. Check its Business Page details for current features.",
    },
    {
      q: "Can HVAC and plumbing companies advertise on Nextdoor?",
      a: "Yes. Contractors can create business pages, post updates, engage with neighbors, and explore paid advertising.",
    },
    {
      q: "How can contractors get more recommendations?",
      a: "Deliver dependable service, invite customers to share honest experiences without pressure, and make your business page easy to find.",
    },
    {
      q: "Is Nextdoor better than Google?",
      a: "Neither replaces the other. Google supports search discovery; Nextdoor builds neighborhood familiarity and recommendations. Both can help local visibility.",
    },
  ],
  related: [
    { label: "HVAC and plumbing marketing", to: "/hvac-plumbing-marketing" },
    { label: "Local SEO for contractors", to: "/blog/local-seo-contractors-page-zero" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
