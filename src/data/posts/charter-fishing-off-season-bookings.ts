import type { Post } from "./types";

const IMG = "/images/blog/charter-fishing-off-season-bookings";

const srcSet = (name: string) =>
  `${IMG}/${name}-640w.webp 640w, ${IMG}/${name}-1024w.webp 1024w, ${IMG}/${name}.webp 1456w`;

const post: Post = {
  slug: "charter-fishing-off-season-bookings",
  title: "Charter Fishing Off-Season Bookings: What Fills the Calendar",
  metaTitle: "Charter Fishing Off-Season Bookings: What Fills the Calendar",
  metaDescription:
    "Charter fishing off-season bookings start with past guests, gift trips and open dates. See what 3 captains do in slow months and what to set up in January.",
  category: "Growth",
  readMinutes: 7,
  published: "2026-12-28",
  excerpt:
    "Off-season bookings start with people who have already been on your boat. Here is what 3 captains do in slow months, how to sell gift trips and what to fix on Google.",
  heroImage: {
    src: `${IMG}/cover.webp`,
    srcSet: srcSet("cover"),
    width: 1456,
    height: 819,
    alt: "Cover graphic for the post on charter fishing off-season bookings, naming 3 places to work: past guests, gift trips, and Google and booking.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "The busy season is over. The boat is on the trailer, the phone has gone quiet and the next full week on the calendar is months away.",
    },
    {
      p: "Getting **charter fishing off-season bookings** does not have to start with ads. It can start with people who have already been on your boat. This post covers what 3 captains do in their slow months, how to sell a gift trip without trouble later, and what to fix on Google while it is quiet.",
    },
    { h2: "Charter Fishing Off-Season Bookings Come in 2 Kinds" },
    { p: "Some anglers want to fish this week. Others are planning a trip for June." },
    {
      ul: [
        "**Short-notice trips.** In a 2022 post on holiday bookings, FishingBooker said its customers generally book 0 to 7 days ahead. A 2025 FishingBooker post on Instant Book and advance notice says over 40 percent book less than 3 days ahead.",
        "**Planned trips.** Arival, a tours and attractions research firm, found that 17 percent of tour bookers in 2025 bought at least a month ahead. That covers tours in general, not fishing charters.",
      ],
    },
    {
      p: "So if you run winter trips, keep your notice period short and your calendar current. If you do not, use January to sell spring and summer dates.",
    },
    {
      figure: {
        src: `${IMG}/how-far-ahead-anglers-book.webp`,
        srcSet: srcSet("how-far-ahead-anglers-book"),
        width: 1456,
        height: 819,
        alt: "2 kinds of booking: over 40 percent of FishingBooker customers book less than 3 days ahead, and 17 percent of tour bookers in 2025 booked at least a month ahead.",
        caption: "2 different groups of customers, so do not compare 1 number with the other.",
      },
    },
    {
      p: "Your slow months also depend on where you fish. In FishingBooker's interviews with captains, Naples, Florida, where Brian Smith fishes, is busiest from January to May, and his slow season is late summer. Galveston, Texas, where Michael Regan fishes, is busiest from May to August. Check your own last 2 years of trips before you copy anyone.",
    },
    { h2: "Start With the Guests Who Already Fished With You" },
    {
      p: "Those interviews are from October 2019, so read them as experience, not fresh data. All 3 captains said repeat customers matter in the slower months.",
    },
    {
      ul: [
        "**Patrick Heretick, Outer Banks, North Carolina.** He keeps past customers on a mailing list. When the fishing is good and he has open spots, he tells them, and that brings in bookings.",
        "**Michael Regan, Galveston.** He tells guests which fish come in at other times of year. When those fish arrive, he sends a photo from a recent trip. His reason: \"If you don't talk to them about coming back, they won't come back.\"",
        "**Brian Smith, Naples.** He puts the work in on the day. He says guests who have a good time come back for years.",
      ],
    },
    {
      figure: {
        src: `${IMG}/what-3-captains-do.webp`,
        srcSet: srcSet("what-3-captains-do"),
        width: 1456,
        height: 819,
        alt: "What 3 charter captains do in slow months: Patrick Heretick uses a mailing list, Michael Regan sends catch photos, and Brian Smith gives guests a good time so they come back.",
        caption: "Each works in a different place, and all 3 say repeat customers matter.",
      },
    },
    {
      p: "To do the same, list each guest's name, email and what they fished for. If someone first came through an app, check the app's terms before you contact them. Then keep the email short: 1 recent photo, what is coming into season, your open dates and a link to book.",
    },
    {
      p: "Marketing email has rules, even when it goes to former customers. The FTC's CAN-SPAM compliance guide asks for an honest subject line and your postal address. It also says to make clear the message is an ad and explain how to opt out. You have 10 business days to honor an opt-out.",
    },
    { h2: "Give People a Reason to Fish in the Slow Months" },
    {
      p: "A slow-season trip needs a reason to go now. On FishingBooker, Smith almost always lists a special deal. He says putting the word special in the title gets people to book. He also hands out brochures at local beaches and real estate offices.",
    },
    {
      p: "Regan works with a local boatmen's association on fishing rodeos with cash prizes outside the busy season.",
    },
    {
      p: "Your trip page matters too, since a customer may not know what a winter trip is like. Say what you target, how cold it gets, what to wear and how long you stay out. Check the current season and limits with your state agency before you name a fish.",
    },
    {
      p: "A short catch report after each trip gives you something real to send your list. If you share it on Google as well, our post on [how often to post on a Google Business Profile](/blog/google-business-profile-posting-frequency) covers how much is enough.",
    },
    { h2: "Sell Gift Trips With Clear Terms" },
    {
      p: "A gift trip brings in money now for a day on the water later. It works for birthdays and Father's Day, not just the holidays.",
    },
    {
      p: "Write the terms before you sell the first one. Under the federal gift card rules in 12 CFR 1005.20, the wording makes a difference:",
    },
    {
      ul: [
        "**A dollar amount.** A card for $500 toward any trip is issued in a set amount, so the rules generally apply. The money has to last at least 5 years.",
        "**A named trip.** A card for 1 half-day trip for 2, with no dollar amount on it, generally falls outside those rules. A 2013 federal court ruling in Minnesota applied the same reading to prepaid yoga class packs.",
      ],
    },
    {
      p: "Cards issued only on paper are excluded as well. The Consumer Financial Protection Bureau notes that your state may add its own protections, so check those before you print an expiration date. This is general information, not legal advice.",
    },
    {
      figure: {
        src: `${IMG}/gift-trip-terms.webp`,
        srcSet: srcSet("gift-trip-terms"),
        width: 1456,
        height: 819,
        alt: "2 ways to write a gift trip: a $500 card, where the money has to last at least 5 years, and a named half-day trip, where state rules should be checked.",
        caption: "The wording can change whether federal gift card rules apply.",
      },
    },
    { h2: "Fix Google and Your Booking Page While It Is Quiet" },
    { p: "Do these 4 checks before the first email goes out." },
    {
      ul: [
        '**Say you are closed only if you are.** Google\'s Business Profile help says to use "Temporarily closed" if you shut for the off-season or for more than 7 days. It also says closed businesses can rank below open ones in broad searches. If you still run winter trips, stay open and correct your hours.',
        "**Open next season's dates now.** FishingBooker's Booking Window caps how far ahead customers can book you, and you choose how many months it covers. If the window is short, someone looking in early January cannot book June.",
        "**Send past guests to your own site.** They already know you. Our post on [direct bookings and app commissions](/blog/charter-fishing-direct-bookings) shows what each booking leaves you with.",
        "**Try to book a trip on your phone.** Dates, price and the booking button should be easy to find. Our [Catching Chrome website redesign](/blog/fishing-guide-website-design-catching-chrome) shows how we did it for an Oregon guide.",
      ],
    },
    { h2: "A 4 Week Plan for January" },
    { p: "This is the order we would work in, with 1 job a week." },
    {
      ol: [
        "**Week 1.** Set the right status and hours on Google, and open next season on your booking calendar.",
        "**Week 2.** Put your past guests into 1 list.",
        "**Week 3.** Send the first email, with a photo, your open dates and a booking link.",
        "**Week 4.** Put gift trips on your site with the terms. Then count replies, calls and bookings. Our [call tracking guide](/blog/call-tracking-for-contractors) was written for trades companies, but the idea is the same.",
      ],
    },
    {
      figure: {
        src: `${IMG}/4-week-plan.webp`,
        srcSet: srcSet("4-week-plan"),
        width: 1456,
        height: 819,
        alt: "A 4 week January plan for charter captains: Google and dates, guest list, first email, then gift trips.",
        caption: "Small jobs, in the order we would do them.",
      },
    },
    {
      note: "For fishing charters, Ethixweb offers booking engine integration (FareHarbor, Peek Pro and Bókun), local SEO built on your catch reports, and email marketing. We serve Seattle, SeaTac, Tukwila, Bellevue, Tacoma, Kent and clients across the US. See what we do for [fishing charters](/industries) or [all of our services](/services), or [book a free call](/contact) and we will review your website, your Google profile and your ads.",
    },
  ],
  faqs: [
    {
      q: "How do charter captains get bookings in the off-season?",
      a: "Past guests are a good place to start. All 3 captains quoted here said repeat customers matter in slower months. Patrick Heretick gets bookings by telling his mailing list when he has open spots.",
    },
    {
      q: "Should you mark a charter as temporarily closed on Google?",
      a: "Yes, if you are closed for the off-season or for more than 7 days. If you still run trips, stay open and correct your hours instead.",
    },
    {
      q: "Do fishing trip gift cards expire?",
      a: "If the card is for a dollar amount, federal rules generally say the money has to last at least 5 years. A card for a named trip generally falls outside that rule. State rules can differ, so check yours.",
    },
  ],
  related: [
    { label: "Direct bookings vs app commissions", to: "/blog/charter-fishing-direct-bookings" },
    { label: "Fishing and charter clients", to: "/industries" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
