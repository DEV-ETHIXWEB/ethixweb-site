import type { Post } from "./types";

const IMG = "/images/blog/plumbing-website-design-11pm-test";

const srcSet = (name: string) =>
  `${IMG}/${name}-640w.webp 640w, ${IMG}/${name}-1024w.webp 1024w, ${IMG}/${name}.webp 1672w`;

const post: Post = {
  slug: "plumbing-website-design-11pm-test",
  title: "The 11 p.m. Test: What Effective Plumbing Website Design Gets Right",
  metaTitle: "Plumbing Website Design: The 11 p.m. Test for All Phase",
  metaDescription:
    "See how Ethixweb redesigned All Phase Plumbing's website to improve mobile usability, service navigation, trust, and local visibility for Seattle homeowners.",
  category: "Design",
  readMinutes: 6,
  published: "2026-11-29",
  excerpt:
    "A pipe bursts at 11 p.m. and the homeowner reaches for a phone. How we redesigned All Phase Plumbing's website around that moment: contact first, clear services, verifiable trust and a phone-first layout.",
  heroImage: {
    src: `${IMG}/hero.webp`,
    srcSet: srcSet("hero"),
    width: 1672,
    height: 941,
    alt: "All Phase Plumbing's mobile site in a hand, with the (206) 309-1088 phone number and Book Now button in the header highlighted.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "A pipe bursts at 11 p.m. Water spreads across the kitchen floor, and the homeowner reaches for a phone. They need to know whether a plumber handles burst pipes, serves their area, and can be reached now.",
    },
    {
      p: "That was the situation we kept in mind while redesigning for [All Phase Plumbing](/our-work/all-phase-plumbing). When someone needs plumbing help, they rarely have time to explore a website. They want answers, reassurance, and a way to get help without unnecessary steps.",
    },
    {
      p: "All Phase Plumbing, a family-run company serving Tukwila and Greater Seattle since 1989, needed a website that made those things easier to find. Our approach to plumbing website design focused on clearer service information, accessible contact options, mobile usability, and local search improvements. Here's what we changed and why.",
    },
    { h2: "1. Making the Main Contact Action Obvious" },
    {
      p: "When someone is dealing with an active leak, finding a phone number shouldn't become another problem. We wanted the contact option to be visible before visitors had to navigate through the website.",
    },
    {
      p: "The redesign prioritizes the phone number and a booking action in the header, giving visitors two clear ways to get in touch without scrolling through service descriptions or searching the footer.",
    },
    {
      p: "The decision was simple: when a homeowner arrives looking for immediate help, contacting the business should be one of the easiest things they can do.",
    },
    { h2: "2. Organizing Services Around Customer Problems" },
    {
      p: "Homeowners search for the problem in front of them: a leaking pipe, blocked drain, failing water heater, or sewer issue. We structured the service information around the actual work customers need.",
    },
    {
      p: "We created dedicated pages for important plumbing services, including drain cleaning, emergency plumbing, water heaters, leak detection, pipe repair, and sewer work. Each service has its own space to explain what the work involves, when a homeowner might need it, and how to request help.",
    },
    {
      p: "Instead of relying on repetitive pages that simply replace a service or city name, we wanted each page to provide information relevant to that specific problem.",
    },
    { h2: "3. Making Trust Specific and Verifiable" },
    {
      p: "Plumbing work often involves inviting someone into a home to handle an expensive or urgent problem. We wanted the website to communicate credibility through details visitors could verify, rather than generic claims.",
    },
    {
      p: "The redesign brings important trust information into view, including Washington contractor licensing, licensed-and-insured credentials, availability, years in business, and customer reviews. As displayed on November 23, the live website showed a 4.8 rating from 53 Google reviews.",
    },
    {
      p: "These details help visitors understand who they are hiring and what to expect. Genuine reviews, accurate credentials, clear availability, and real photographs communicate more than broad marketing statements.",
    },
    {
      figure: {
        src: `${IMG}/trust.webp`,
        srcSet: srcSet("trust"),
        width: 1672,
        height: 941,
        alt: "All Phase Plumbing trust details: licensed and insured with Washington contractor licence ALLPHPS793PE, 24/7 availability, family-run since 1989, and a 4.8 Google rating from 53 reviews dated November 23, 2026.",
      },
    },
    { h2: "4. Designing for the Phone, Not Just the Desktop" },
    {
      p: "The phone is often the first device a homeowner uses to find help. That made mobile usability an important part of the redesign, rather than something we addressed after the desktop layout was complete.",
    },
    {
      p: "Our rebuild focuses on accessible contact options, keeping the phone number easy to find, and presenting service information in a way that is easier to scan on smaller screens. The design also considers persistent contact access, accessible booking, and scannable service-area information.",
    },
    {
      figure: {
        src: `${IMG}/every-screen.webp`,
        srcSet: srcSet("every-screen"),
        width: 1672,
        height: 941,
        alt: "The All Phase Plumbing website shown on a desktop monitor, a tablet and a phone, each with the phone number and contact options in view.",
      },
    },
    {
      p: "The goal isn't simply to make the desktop website shrink to fit a phone. We want the experience to work naturally for someone searching for a plumber while dealing with a problem at home.",
    },
    { h2: "5. Choosing Technology That Fit the Business" },
    {
      p: "The original website relied on a generic WordPress theme. For the redesign, we used Vite and React to build a more customized experience, with the website hosted on Vercel.",
    },
    {
      p: "This approach gives us greater control over the website's structure, design, and functionality without being constrained by the existing theme. It also allows the interface to be developed around the specific experience we want customers to have.",
    },
    {
      figure: {
        src: `${IMG}/foundation.webp`,
        srcSet: srcSet("foundation"),
        width: 1672,
        height: 941,
        alt: "Diagram of the new foundation: a generic WordPress theme replaced by a custom website built with Vite and React, alongside Google Business Profile, local service information, website service pages and URL mapping for redirects.",
      },
    },
    { h2: "6. Protecting Local Visibility During a Redesign" },
    {
      p: "Redesigning a website isn't just about changing how it looks. We also considered how customers find All Phase Plumbing through local searches.",
    },
    {
      p: "The project includes on-page SEO improvements, a content refresh, and Google Business Profile improvements. We focused on keeping business information consistent and improving how the website presents its services and service areas.",
    },
    {
      p: "Google explains that local results are primarily influenced by relevance, distance, and prominence, in its official local ranking guidance for Google Business Profile.",
    },
    {
      p: "We also considered the technical side of moving to a new website. When URLs change, important pages need to be mapped to relevant destinations, permanent redirects set up where appropriate, internal links updated, and the sitemap reviewed. Our aim is to improve the website without unnecessarily disrupting existing visibility. Google's site-move guidance for Search explains the process.",
    },
    { h2: "What the 11 p.m. Test Reveals" },
    {
      p: "The All Phase Plumbing redesign is about more than a new visual design. We brought contact access, credibility, mobile usability, service clarity, and local search considerations together to make the website more useful to homeowners.",
    },
    {
      p: "If someone arrives in a hurry, can they find the service they need, confirm the company serves their area, understand why they can trust it, and get in touch without friction? That's the experience we want to create.",
    },
    { h2: "Giving Your Website a Clearer Job" },
    {
      p: "At 11 p.m., a homeowner shouldn't have to work out how your website works. They should recognize the service they need, see why your company is credible, and reach your business easily.",
    },
    {
      p: "That's the thinking behind our All Phase Plumbing redesign, and it's the same principle we bring to home-service websites: design around the person who needs help, not just the business that needs a website.",
    },
    {
      note: "Ready to rethink how your website works for your customers? [Book a call](/contact) to discuss your website.",
    },
  ],
  faqs: [
    {
      q: "What should a plumbing website include?",
      a: "Our All Phase Plumbing redesign focuses on visible contact details, clear service pages, accurate service-area information, credentials, genuine reviews, and mobile-friendly navigation.",
    },
    {
      q: "Does every plumbing service need its own page?",
      a: "We created dedicated pages for services that require their own explanations, rather than relying on repetitive content with service or city names changed.",
    },
    {
      q: "Is WordPress suitable for a plumbing company website?",
      a: "Yes. WordPress works well for many businesses with standard website requirements. For All Phase Plumbing, we chose custom development based on the project's requirements and direction.",
    },
    {
      q: "Can a website redesign improve local SEO?",
      a: "Our redesign includes content, on-page SEO, and Google Business Profile improvements. These can support local visibility, but a redesign alone cannot guarantee higher rankings.",
    },
  ],
  related: [
    { label: "All Phase Plumbing case study", to: "/our-work/all-phase-plumbing" },
    { label: "Websites for home service businesses", to: "/web-development" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
