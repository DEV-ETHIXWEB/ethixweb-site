import type { Post } from "./types";

const IMG = "/images/blog/fishing-guide-website-design-catching-chrome";

const post: Post = {
  slug: "fishing-guide-website-design-catching-chrome",
  title: "Fishing Guide Website Design: Making the First Trip Easier to Book",
  metaTitle: "Fishing Guide Website Design: Catching Chrome Case Study",
  metaDescription:
    "See how Ethixweb redesigned Catching Chrome's fishing guide website with mobile-friendly design, clear booking options, and improved SEO for Oregon anglers.",
  category: "Design",
  readMinutes: 5,
  published: "2026-11-27",
  excerpt:
    "How Ethixweb redesigned Catching Chrome's website to help more anglers discover and book guided fishing trips.",
  heroImage: {
    src: `${IMG}/hero.webp`,
    srcSet: `${IMG}/hero-640w.webp 640w, ${IMG}/hero-1024w.webp 1024w, ${IMG}/hero.webp 1774w`,
    width: 1774,
    height: 887,
    alt: "Catching Chrome's redesigned homepage with Captain Ryan's profile, the USCG certified, 40+ years experience and gear included highlights, the Call the Captain number (503) 936-9090 and the signature trips section.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "Planning your first guided fishing trip comes with a few questions. Who will your guide be? What experience do they have? Is the equipment included? What should you expect during the trip? And how do you book a date that works for you?",
    },
    {
      p: "For many anglers, the search for answers starts online. A website should make those answers easy to find while giving visitors a clear picture of the experience ahead.",
    },
    {
      p: "That was the opportunity behind Ethixweb's redesign for Catching Chrome Guide Service, an Oregon-based fishing business led by Captain Ryan. With more than 40 years of fishing experience, USCG certification, and guided salmon and steelhead trips across Oregon's rivers, the business had plenty to offer. Its website needed to communicate that experience more effectively.",
    },
    { h2: "Helping First-Time Anglers Feel Confident" },
    {
      p: "Booking a fishing trip is about more than finding an available date. First-time anglers want to understand who they'll be fishing with, what the trip involves, and what makes the guide worth choosing.",
    },
    {
      p: "The previous Catching Chrome website contained essential business information, but its dated blue template, busy logo treatment, and competing call-to-action buttons made the experience less focused.",
    },
    {
      p: "Ethixweb redesigned the website with a cleaner visual direction, giving the fishing imagery, trip information, and important details more room to stand out. The updated layout creates a more focused experience and helps visitors understand what Catching Chrome offers without having to work through a cluttered interface.",
    },
    { h2: "Making the Booking Process Straightforward" },
    {
      p: "Once visitors decide they're interested, finding the booking option shouldn't become another task.",
    },
    {
      p: "The redesigned website features a **Book Now button that appears in the header as visitors scroll**. This keeps booking accessible while they explore different pages, whether they're comparing excursions, checking pricing, or browsing the gallery.",
    },
    {
      p: "Visitors can explore the information at their own pace without having to return to the homepage to locate the booking option. The booking path stays visible throughout their browsing experience, making it easier to move from exploring trips to making an inquiry.",
    },
    {
      figure: {
        src: `${IMG}/browsing-to-booking.webp`,
        srcSet: `${IMG}/browsing-to-booking-640w.webp 640w, ${IMG}/browsing-to-booking-1024w.webp 1024w, ${IMG}/browsing-to-booking.webp 1649w`,
        width: 1649,
        height: 954,
        alt: "Three Catching Chrome pages in order: the signature trips section to explore, the pricing page to compare, and the plan your excursion booking form.",
      },
    },
    { h2: "Showing the Experience Behind the Guide" },
    {
      p: "For someone booking a fishing trip, knowing who will be guiding them matters. Experience and credentials can make a difference when choosing between available services.",
    },
    {
      p: "Ethixweb brought Captain Ryan's key credentials into the homepage hero, including his USCG certification and more than 40 years of fishing experience. The website also highlights that fishing gear is included, helping visitors understand what's provided before they start planning their trip.",
    },
    {
      p: "These details answer practical questions early in the browsing process and give visitors a better understanding of the guide and the experience they can expect.",
    },
    { h2: "A Mobile-Friendly Experience for Anglers on the Go" },
    {
      p: "Many people research fishing trips from their phones, whether they're planning a weekend away or checking options while traveling.",
    },
    {
      p: "Ethixweb focused on responsive layouts, optimized imagery, and an interface designed to work across smartphones, tablets, and desktop computers. The trip information, pricing, and booking options remain accessible across screen sizes, helping visitors explore the website without being tied to a desktop.",
    },
    {
      p: "Responsive photographs preserve the visual appeal of the fishing experience while optimized image delivery helps avoid unnecessary page weight. The result is a website that balances the imagery fishing businesses rely on with practical navigation.",
    },
    {
      figure: {
        src: `${IMG}/every-screen.webp`,
        srcSet: `${IMG}/every-screen-640w.webp 640w, ${IMG}/every-screen-1024w.webp 1024w, ${IMG}/every-screen.webp 1774w`,
        width: 1774,
        height: 887,
        alt: "The Catching Chrome homepage shown on a phone, a laptop and a tablet, each with the same hero, credentials and Call the Captain button.",
      },
    },
    { h2: "More Ways to Explore and Connect" },
    {
      p: "Visitors may want to explore different trips, compare prices, or learn more about the business before making a decision. The redesigned website organizes this information into dedicated sections for excursions, pricing, commercial services, and a fishing gallery.",
    },
    {
      p: "Rather than placing everything on a single page, the structure gives each area its own space. Visitors can browse the trips, review pricing, explore fishing photographs, or learn about commercial services without navigating through unrelated information.",
    },
    {
      p: "This makes the website easier to explore and helps visitors find the details most relevant to their plans.",
    },
    {
      figure: {
        src: `${IMG}/more-than-booking.webp`,
        srcSet: `${IMG}/more-than-booking-640w.webp 640w, ${IMG}/more-than-booking-1024w.webp 1024w, ${IMG}/more-than-booking.webp 1775w`,
        width: 1775,
        height: 886,
        alt: "Catching Chrome site sections connected around the signature trips page: excursions, pricing, fishing gallery, accommodation and services, order merch, and partners and affiliates.",
      },
    },
    { h2: "Built on a Modern Website Foundation" },
    {
      p: "The website's frontend uses React and Vite, with deployment on Vercel. The foundation supports the site's trip information, pricing, gallery, and contact pages.",
    },
    {
      p: "Descriptive pages help visitors understand the trips available, while accurate business information supports consistency across online listings. Google's local ranking guidance explains how relevance, distance, and prominence influence local search results.",
    },
    { h2: "Supporting Search Visibility and Performance" },
    {
      p: "A well-designed website also needs to be discoverable. As part of the project, Ethixweb refined page titles and meta descriptions across seven important pages: Home, About, Excursions, Pricing, Commercial, Gallery, and Contact.",
    },
    {
      p: "These updates give each page a more descriptive search listing and help visitors understand what they can find before clicking through.",
    },
    {
      p: "The project also recorded a Lighthouse performance score of 99 on desktop, reflecting the focus on delivering a fast and responsive website experience.",
    },
    {
      figure: {
        src: `${IMG}/pagespeed-desktop.webp`,
        srcSet: `${IMG}/pagespeed-desktop-640w.webp 640w, ${IMG}/pagespeed-desktop-1024w.webp 1024w, ${IMG}/pagespeed-desktop.webp 1083w`,
        width: 1083,
        height: 847,
        alt: "PageSpeed Insights desktop report for catchingchromeguideservice.com showing Performance 99, Accessibility 93, Best Practices 92 and SEO 100.",
      },
    },
    { h2: "A Better Online Experience for Every Angler" },
    {
      p: "Captain Ryan and the Catching Chrome team already had the experience, knowledge, and equipment to deliver guided fishing trips across Oregon. The redesign gave that experience a stronger online presence.",
    },
    {
      p: "With clearer trip information, visible credentials, an accessible booking option, and a responsive layout, the new website makes it easier for visitors to explore what Catching Chrome offers and take the next step.",
    },
    { p: "**You focus on the next catch. Let your website handle the next booking.**" },
    {
      note: "At Ethixweb, we build websites that help businesses turn online interest into calls, inquiries, and bookings. [Book a call](/contact) to discuss your website.",
    },
  ],
  faqs: [
    {
      q: "What should a fishing guide website include?",
      a: "A fishing guide website should include information about available trips, pricing, the guide's experience and credentials, what's included, photographs, contact information, and a clear booking option.",
    },
    {
      q: "Why is mobile-friendly design important for fishing guide websites?",
      a: "Many potential customers research trips on their phones. A mobile-friendly website makes it easier to browse excursions, check pricing, view photographs, and contact a guide across different screen sizes.",
    },
    {
      q: "How can a fishing guide website help increase bookings?",
      a: "A clear website can help visitors understand the services, answer common questions, establish trust, and make the booking or inquiry process easier to navigate.",
    },
    {
      q: "What makes a fishing charter website easier to navigate?",
      a: "Organized pages, clear navigation, accessible booking options, readable content, and a logical separation of trip information and pricing help visitors find what they need without unnecessary searching.",
    },
  ],
  related: [
    { label: "Catching Chrome case study", to: "/our-work/catching-chrome" },
    { label: "Websites for home service businesses", to: "/web-development" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
