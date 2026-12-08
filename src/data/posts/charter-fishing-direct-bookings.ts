import type { Post } from "./types";

const IMG = "/images/blog/charter-fishing-direct-bookings";

const srcSet = (name: string) =>
  `${IMG}/${name}-640w.webp 640w, ${IMG}/${name}-1024w.webp 1024w, ${IMG}/${name}.webp 1456w`;

const post: Post = {
  slug: "charter-fishing-direct-bookings",
  title: "Why Direct Bookings Beat OTA Commissions for Captains",
  metaTitle: "Charter Fishing Bookings: Direct vs OTA Fees | Ethixweb",
  metaDescription:
    "Charter fishing bookings on FishingBooker cost 10 to 30 percent in commission. See what a captain actually keeps when the same trip books direct instead.",
  category: "Growth",
  readMinutes: 6,
  published: "2026-12-08",
  excerpt:
    "On a $900 trip, an app can take $90 to $270 before fuel, bait or a mate is paid. What captains really keep, and how to win more direct bookings.",
  heroImage: {
    src: `${IMG}/hero.webp`,
    srcSet: srcSet("hero"),
    width: 1456,
    height: 819,
    alt: "A $900 charter booked through an app: at 10 percent commission the captain keeps $810 and the platform takes $90, at 30 percent the captain keeps $630 and the platform takes $270.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "A charter captain wraps up a $900 half-day trip booked through a fishing app and feels good about the payday. Then the payout clears $180 short, gone to the platform before fuel, bait, or a mate's cut comes out.",
    },
    {
      p: "That is not a one-time surprise. It happens on every charter fishing booking that comes in through an online travel agency, OTA for short, a platform that lists a captain's trips for a cut of the price. That cut is not going away, and more of every season's bookings arrive through the platforms that charge it.",
    },
    { h2: "What an OTA Commission Actually Takes Off a Charter Fishing Booking" },
    {
      p: "Xola, a booking platform built for tour and activity operators, puts OTA commission at 15 to 40 percent of the trip price, depending on the platform.",
    },
    {
      p: "FishingBooker, which calls itself the world's largest online platform for booking fishing trips, works differently from a flat-rate OTA. A captain sets their own commission between 10 and 30 percent, in 5 percent steps, with no listing fee or subscription, and can change it anytime. On a $900 half-day trip, the low end sends $90 to the platform and leaves the captain $810. The high end sends $270 and leaves $630.",
    },
    {
      figure: {
        src: `${IMG}/same-trip-three-ways.webp`,
        srcSet: srcSet("same-trip-three-ways"),
        width: 1456,
        height: 819,
        alt: "The same $900 trip three ways: the captain keeps $630 at 30 percent commission, $720 at 20 percent, and $900 minus card fees when booked direct.",
      },
    },
    { h2: "What Captains Who Book the Most Trips Actually Pay FishingBooker" },
    {
      p: "FishingBooker's own guidance says the captains who land the most bookings typically settle in the middle of that range, around 15 to 20 percent, not at either end.",
    },
    {
      p: "At 20 percent on that $900 trip, the platform takes $180. Across a season of 50 app bookings, as an illustration and not a stated average, that is $9,000 in commission.",
    },
    { h2: "A Higher Commission Doesn't Reliably Buy a Better Spot" },
    {
      p: "It is easy to assume that paying more buys better placement. FishingBooker's own blog pushes back on that directly. It says commission can help a listing rank higher, but \"often it's not the strongest factor,\" and that a captain's reliability score and past reviews count for more. The company also states that it promotes every captain's listing with the same effort, regardless of the commission chosen.",
    },
    {
      p: "The fee is not pay-to-play marketing with a guaranteed return. It is the cost of using someone else's booking page, charged either way.",
    },
    {
      figure: {
        src: `${IMG}/app-share-of-bookings.webp`,
        srcSet: srcSet("app-share-of-bookings"),
        width: 1456,
        height: 819,
        alt: "OTA share of tours and activities bookings rising from 28 percent in 2023 to 33 percent in 2024 and 37 percent in 2025, while direct website bookings fell from 29 to 25 percent. Source: Arival, reported by PhocusWire.",
      },
    },
    { h2: "More Charter Fishing Bookings Are Moving Through Apps, Not Fewer" },
    {
      p: "Across the wider tours and activities industry charter fishing sits inside, Arival's State of Experiences research, reported by PhocusWire, found OTA bookings climbed from 28 percent of the market in 2023 to 33 percent in 2024 and 37 percent in 2025. Over that last year, direct bookings on an operator's own website fell from 29 percent to 25 percent.",
    },
    {
      p: "That is the opposite of what a lot of captains assume. Apps are not losing ground to direct booking, so more charter fishing bookings, not fewer, are paying a commission on the way in.",
    },
    { h2: "What a Direct Charter Fishing Booking Actually Keeps" },
    {
      p: "None of this means dropping FishingBooker is the right call. Those apps put a charter in front of anglers who would never otherwise find it, and that discovery is worth something real. The question is what happens to the trips a captain could book directly anyway.",
    },
    {
      p: "The gap on that same $900 trip, using FishingBooker's own range as an illustration, not a quoted average:",
    },
    {
      ul: [
        "**At a 30 percent commission:** the platform keeps $270, and the captain keeps $630.",
        "**At a 20 percent commission:** the platform keeps $180, and the captain keeps $720.",
        "**Booked direct, with no commission:** the captain keeps the full $900, minus only normal card-processing fees.",
      ],
    },
    { p: "Across a season, that gap is real money." },
    {
      figure: {
        src: `${IMG}/direct-booking-pieces.webp`,
        srcSet: srcSet("direct-booking-pieces"),
        width: 1456,
        height: 819,
        alt: "Three pieces behind a direct booking page: Booking Engine Integration, Catch of the Day SEO and Website Redesign.",
      },
    },
    { h2: "Building a Charter Fishing Booking Channel That Can Compete With the Apps" },
    {
      p: '[A captain\'s own website](/blog/fishing-guide-website-design-catching-chrome) usually does not lose to an app because anglers prefer the app. It loses because the app is faster to book on, ranks higher in search, or has more reviews in one place already. Closing that gap takes a few real pieces, not just a "Book Now" button on an existing page.',
    },
    {
      ul: [
        "**A booking engine wired into the site itself.** Ethixweb's Booking Engine Integration service manages FareHarbor, Peek Pro, and Bókun on a charter's own site, so dates stay in one place and trips are not double-booked.",
        "**Search visibility built around how anglers actually search.** That is Ethixweb's Catch of the Day SEO for fishing and charter clients, local search built around a charter's own catch reports and fishing logs.",
        "**A site actually built to get a trip booked.** Ethixweb's [redesign of Catching Chrome Guide Service's site](/our-work) is a real example, with a Book Now button in the header on every page rather than a passive brochure site.",
      ],
    },
    {
      p: "None of this replaces a FishingBooker listing, and it does not have to. It runs alongside one, so fewer of next season's trips pay a 20 percent toll just to get booked.",
    },
    {
      note: "Ethixweb builds the booking engine integration, charter-specific SEO, and trip-ready websites behind a captain's own site, the direct channel that keeps a trip's full price in the business. See what is included for [fishing and charter clients](/industries), browse [the full range of services](/services), or [book a free call](/contact) to see what that setup would look like for your own season.",
    },
  ],
  faqs: [
    {
      q: "How much commission does FishingBooker actually charge?",
      a: "Captains choose their own rate, anywhere between 10 and 30 percent, adjustable in 5 percent steps at any time. There is no separate listing fee or subscription cost.",
    },
    {
      q: "Does choosing a lower commission mean fewer bookings?",
      a: "Not reliably. FishingBooker's own guidance says captains with the most bookings tend to settle around 15 to 20 percent, not the maximum. Reviews and reliability score carry real weight too.",
    },
    {
      q: "Should a captain just drop FishingBooker and other apps?",
      a: "Usually not. These platforms bring in anglers who would not otherwise find the business. The goal is building a direct channel for the bookings that do not need an app's help, not replacing the apps outright.",
    },
    {
      q: "What does it actually take to get more direct charter fishing bookings?",
      a: "A booking engine tied into the captain's own site, search visibility built for the charter fishing audience specifically, and a site designed to get a trip booked on the first visit instead of just describing the business.",
    },
  ],
  related: [
    { label: "Fishing and charter clients", to: "/industries" },
    {
      label: "Fishing guide website design",
      to: "/blog/fishing-guide-website-design-catching-chrome",
    },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
