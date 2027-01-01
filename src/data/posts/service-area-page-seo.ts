import type { Post } from "./types";

const IMG = "/images/blog/service-area-page-seo";

const srcSet = (name: string) =>
  `${IMG}/${name}-640w.webp 640w, ${IMG}/${name}-1024w.webp 1024w, ${IMG}/${name}.webp 1456w`;

const post: Post = {
  slug: "service-area-page-seo",
  title: "Service Area Page SEO: Do You Need a Page Per City?",
  metaTitle: "Service Area Page SEO: Do You Need a Page Per City?",
  metaDescription:
    "Service area page SEO without the copy and paste. See which towns deserve their own page, what to write on each one and how to fix copies you already have.",
  category: "Local SEO",
  readMinutes: 7,
  published: "2027-01-01",
  excerpt:
    "An email offers you 40 city pages, all live by Friday. Here is which towns deserve their own page, what to write on each one and what to do with copies you already have.",
  heroImage: {
    src: `${IMG}/cover.webp`,
    srcSet: srcSet("cover"),
    width: 1456,
    height: 819,
    alt: "Cover graphic for the post on service area page SEO, with 3 parts: pick towns you work in, write what is different there and skip copies with a new name.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "An email offers you 40 city pages for your website, all live by Friday. Every page has the same text with a different town name. You do drive to those towns, so it sounds like an easy yes.",
    },
    {
      p: "Look closer first. Service area page SEO works when each page helps someone in that town decide whether to call you. Copies do not do that, and they can break Google's spam rules. Here is how to pick the towns, what to write and what to do if you already have a pile of copies.",
    },
    { h2: "What a City Page Can and Cannot Do" },
    {
      p: "A service area page is a page on your website about 1 town you travel to. When someone searches for furnace repair in Kent, it gives Google a page about your work in Kent to show them.",
    },
    {
      p: "Whitespark, which sells local SEO tools and services, asked 47 local SEO experts what helps a business rank in Google's regular results. A separate page for each service came 1st. Content that fits the city or neighborhood came 2nd. The report came out in November 2025, and it is expert opinion, not data from Google.",
    },
    {
      p: "The map is a different story. Google says local results are mainly based on relevance, distance and popularity. A new page does not move your shop any closer to the person searching. Whitespark's own guide says these pages cannot make up for poor visibility on the map. For that, start with our [Map Pack guide](/blog/google-map-pack-for-contractors), which covers the 3 businesses Google shows with the map. City pages are 1 step of several, and our [plain English SEO guide](/blog/seo-for-plumbers-and-hvac) covers the rest.",
    },
    { h2: "Where City Pages Go Wrong" },
    {
      p: "Google calls the bad version doorway abuse. Its examples include pages aimed at certain cities that send everyone to 1 page, and pages that are nearly the same as each other. Listing city after city in a block of text falls under a separate rule, on keyword stuffing. Sites that break these rules may rank lower or not show up at all.",
    },
    {
      p: "In 2019 someone planned to build about 1,300 city pages. Google's John Mueller replied: \"That sounds like doorway pages, not something I'd recommend.\"",
    },
    {
      p: "Some repeated text is fine. Google says a certain amount of duplicate content is normal and not against its spam rules. Your phone number, license and list of services can be the same on every page. The trouble starts when nothing else is different.",
    },
    {
      figure: {
        src: `${IMG}/copy-vs-useful.webp`,
        srcSet: srcSet("copy-vs-useful"),
        width: 1456,
        height: 819,
        alt: "Illustrative example of 2 city pages for the search plumber in Kent: one is copied text with the town name swapped, the other names local work, the permit office and visit days.",
      },
    },
    { h2: "Which Towns Should Get a Page" },
    {
      p: "Whitespark suggests starting with the most important towns in your service area. To find yours, ask 4 questions about each town.",
    },
    {
      ul: [
        "**Do you already work there?** Count the jobs from the last 12 months.",
        "**Do you want more work there?** A long drive for small jobs may not be worth a page.",
        "**Do you have proof?** You need at least 1 real job photo or review from that town.",
        "**Do you have something to say about it?** BrightLocal, which also sells local SEO tools, suggests asking if the page would still be useful if search engines did not exist.",
      ],
    },
    {
      p: "If all 4 answers are yes, the town earns its own page. If not, list the town on your main service areas page until you have more to say. That cutoff is ours, not Google's.",
    },
    {
      figure: {
        src: `${IMG}/which-towns.webp`,
        srcSet: srcSet("which-towns"),
        width: 1456,
        height: 819,
        alt: "4 questions to decide if a town gets its own service area page: you work there, you want more work there, you have proof and you have something to say.",
      },
    },
    { h2: "Service Area Page SEO: What to Write on Each Page" },
    {
      p: "BrightLocal's guide to location pages suggests making more than half of each page unique to its location. We use the same target for town pages. Here is where that half comes from.",
    },
    {
      ul: [
        "**The homes and the work.** Our [Kent page](/locations/kent-wa) talks about valley warehouses and hillside homes, many built in the 1970s through the 1990s. Our [Tacoma page](/locations/tacoma-wa) talks about early 1900s homes with cast iron drains and old boilers. Swap the names and both pages would be wrong.",
        "**Local rules.** In King County, Washington, Public Health issues plumbing permits for Seattle, Clyde Hill and unincorporated areas. For any other city in the county, you go to that city's building department. So a plumber's Seattle page and Kent page should not say the same thing about permits.",
        "**Reviews from that town.** Whitespark says no other content is more influential on these pages. Use real ones and leave out the customer's address. Our post on [getting more Google reviews](/blog/get-more-google-reviews) shows how to ask.",
        "**Photos of jobs you did there.** A short caption is enough: the town, the problem and what you fixed.",
        "**Visit details.** Say which days you are in the area and whether there is a travel fee.",
        "**A clear next step.** Put a tap-to-call button near the top.",
      ],
    },
    {
      p: "Not sure what to write? Ask the tech who works that town most.",
    },
    {
      figure: {
        src: `${IMG}/what-to-write.webp`,
        srcSet: srcSet("what-to-write"),
        width: 1456,
        height: 819,
        alt: "What changes on each service area page and what can repeat: homes, local rules, reviews, photos and visit details change, while the list of services, phone number and license can repeat.",
      },
    },
    { h2: "Link the Pages So People Can Find Them" },
    {
      p: "Google says every page you care about should have a link from at least 1 other page on your site. Make 1 main service areas page and link each town from it. Then link each town page to the services you offer there. Our own [service areas page](/locations) does this for 9 Puget Sound cities.",
    },
    { h2: "What to Do If You Already Have Copies" },
    {
      ul: [
        "**Find out which ones get visits.** Open the Performance report in Google Search Console, which is free, and filter by page to see the clicks for each one.",
        "**Rewrite the ones worth keeping.** Start with towns where you already have jobs, photos and reviews.",
        "**Retire the rest.** Send each old address to your main service areas page with a permanent redirect, so old links still work.",
      ],
    },
    {
      p: "Then check that the new pages bring in calls, not just visits. Our post on [call tracking for contractors](/blog/call-tracking-for-contractors) explains how.",
    },
    { h2: "Get City Pages That Help, Not Hurt" },
    {
      note: "Ethixweb builds [city and neighborhood pages for HVAC companies](/hvac-seo) and [area pages for plumbers](/plumber-seo) with real local detail on each one. We work with companies in Seattle, SeaTac, Tukwila, Bellevue, Tacoma, Kent and across the US. Not sure if your city pages are helping or hurting? [Book a free call](/contact) and we will review your website, Google profile and ads.",
    },
  ],
  faqs: [
    {
      q: "How many city pages do you need?",
      a: "Google's spam rules do not give a number. We would start with your home city and the 3 to 5 towns where you do the most work. Add 1 at a time as you collect photos and reviews.",
    },
    {
      q: "Do you need a page for every service in every town?",
      a: "Usually not. Whitespark calls that overkill for most small businesses. Keep 1 good page per service and 1 per main town, and link them to each other.",
    },
    {
      q: "Can you just add the towns to your Google profile?",
      a: "Add them, but it does not replace a page. Google allows up to 20 service areas and says your overall area should stay within about 2 hours of driving from where you are based. In the Whitespark survey, setting service areas came 152nd for map rankings.",
    },
    {
      q: "Can you use AI to write city pages?",
      a: "It can help you tidy up your notes. But Google's spam examples include using AI tools to make many pages that add no value, so the local details have to come from you.",
    },
  ],
  related: [
    { label: "Google Map Pack for contractors", to: "/blog/google-map-pack-for-contractors" },
    { label: "Our service areas", to: "/locations" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
