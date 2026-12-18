import type { Post } from "./types";

const IMG = "/images/blog/hvac-business-kpis-weekly-dashboard";

const srcSet = (name: string) =>
  `${IMG}/${name}-640w.webp 640w, ${IMG}/${name}-1024w.webp 1024w, ${IMG}/${name}.webp 1456w`;

const post: Post = {
  slug: "hvac-business-kpis-weekly-dashboard",
  title: "HVAC Business KPIs: The 3 Numbers to Check Every Monday",
  metaTitle: "HVAC Business KPIs: The 3 Numbers to Check Every Monday",
  metaDescription:
    "Most HVAC business KPIs report what already happened. These 3 numbers move before revenue does, and all 3 can be checked on a Monday in under 5 minutes.",
  category: "Growth",
  readMinutes: 7,
  published: "2026-12-18",
  excerpt:
    "Most HVAC business KPIs report what already happened. Booking rate, average ticket and open estimates move before the money does, so a bad week is still fixable.",
  heroImage: {
    src: `${IMG}/cover.webp`,
    srcSet: srcSet("cover"),
    width: 1456,
    height: 819,
    alt: "Cover graphic for the post, naming the 3 HVAC business KPIs to check each Monday: booking rate, average ticket, and open estimates.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "A Monday morning starts with a dashboard full of tiles. Revenue month to date, jobs completed, calls by source. Chart after chart, the same color as last Monday.",
    },
    {
      p: "The problem is not bad data. It is that most **HVAC business KPIs** report what already happened, and by the time a revenue tile looks wrong the month is mostly spent. These 3 behave differently. They move before the money does, so a bad week is still fixable.",
    },
    { h2: "Why Most HVAC Business KPIs Only Tell You What Already Happened" },
    {
      p: "Revenue, job count and month-to-date totals are lagging numbers. They are the score at the end, not the plays that produced it, so there is nothing in them to act on this week.",
    },
    {
      p: "A leading number changes before the money does. In a residential service business the money follows a short path. A call becomes a scheduled job, or it does not. That job produces an invoice. Some visits produce a quote, and that quote either closes or sits. That is 3 checkpoints and 3 numbers.",
    },
    {
      figure: {
        src: `${IMG}/sample-monday-dashboard.webp`,
        srcSet: srcSet("sample-monday-dashboard"),
        width: 1456,
        height: 819,
        alt: "Example Monday dashboard showing the 3 HVAC business KPIs with a 4 week trend: booking rate, average ticket and open estimates. Figures are illustrative.",
      },
    },
    { h2: "Number 1: What Share of Calls Actually Become Jobs" },
    {
      p: "Booking rate is the share of inbound calls that turn into a scheduled job. It is the first place revenue leaks, and the quietest. A call that never books leaves no trace in any revenue report.",
    },
    {
      p: "ServiceTitan published booking rate data from June 2022 covering more than 3,000 trade businesses in the US and Canada. A typical shop booked 42 percent of its calls. Plumbing came in highest at 43 percent, electrical at 41 percent, and HVAC at 38 percent.",
    },
    {
      p: "Size moved the number more than trade did. Shops with 25 or more technicians booked 59 percent of their calls, while shops with fewer than 5 booked 24 percent. Time of day mattered too, with large businesses running from 61 percent at the morning peak down to 21 percent after 6 p.m.",
    },
    {
      p: "Those booking figures are from June 2022. Newer ServiceTitan data shows why evening cover still matters. In June 2025, 14.1 percent of inbound calls to residential HVAC shops arrived outside business hours, with the largest share in the evening, especially between 5 and 9 p.m. That figure comes from ServiceTitan customer data, which ServiceTitan notes is not nationally representative.",
    },
    { p: "The weekly read is useful in 2 ways:" },
    {
      ul: [
        "Compare to your own last 4 weeks. A benchmark from someone else's 3,000 businesses is context, not a target.",
        "Count the calls nobody answered. A call that rings out is not a low booking rate, it is a missing denominator, and it stays invisible unless [call tracking](/blog/call-tracking-for-contractors) is wired in.",
      ],
    },
    {
      p: "Ethixweb's [Missed Call Revenue Calculator](/tools/missed-call-calculator) puts a dollar figure on that gap, since it runs on missed calls per week, booking rate and average job value.",
    },
    {
      figure: {
        src: `${IMG}/booking-rate.webp`,
        srcSet: srcSet("booking-rate"),
        width: 1456,
        height: 819,
        alt: "Chart of ServiceTitan booking rate data, showing 42 percent across all trades, 43 percent plumbing, 41 percent electrical and 38 percent HVAC, plus 59 percent at shops with 25 or more technicians against 24 percent at shops with fewer than 5.",
      },
    },
    { h2: "Number 2: What an Average Job Is Worth" },
    {
      p: "Booking rate tells you how many jobs. Average ticket tells you what each was worth. Either can fall while the other looks healthy.",
    },
    {
      p: "The Air Conditioning Contractors of America and Farmington Consulting Group surveyed more than 1,000 contractors for their Contractor of the Future study, reported by The ACHR News in February 2026. Contractors reported an average service ticket of $422 overall, $390 residential and $516 commercial.",
    },
    {
      p: "Treat that as a reference point, not a goal. Average ticket moves with job mix more than with pricing: a week of diagnostics reads low, a week with 2 replacements reads high.",
    },
    {
      p: "What it does show is drift. If the 4 week trend slides and the job mix has not changed, something upstream has: options stopped being presented, the price book has gone stale, or the work coming in has shifted toward cheaper calls.",
    },
    {
      figure: {
        src: `${IMG}/average-ticket.webp`,
        srcSet: srcSet("average-ticket"),
        width: 1456,
        height: 819,
        alt: "Panel comparing average HVAC service ticket figures of $422 overall, $390 residential, and $516 commercial from the ACCA Contractor of the Future survey.",
      },
    },
    { h2: "Number 3: The Quotes Nobody Followed Up" },
    {
      p: "This one rarely gets a dashboard tile of its own, and the money behind it is not small. The lead was paid for, a truck rolled, a technician spent time in the home, and the answer was not yet.",
    },
    {
      p: "ServiceTitan's second annual Residential Services Report, published in March 2025 and run by Thrive Analytics across more than 1,000 US residential contractors, found that 47 percent of contractors with annual revenue of $10 million or more said following up on estimates produces 11 to 15 percent of their income. That covers that revenue band specifically, not every size of contractor.",
    },
    {
      p: "The ACCA survey points at why some quotes close. Contractors who offered 4 or more options had a 52 percent close rate, against 42 percent for those offering 1 to 3. Only 10 percent offered 4 or more.",
    },
    { p: "The Monday read is a count and a dollar total, not a percentage:" },
    {
      ul: [
        "How many estimates are open. If the count grows week over week, quotes are going in and nothing is coming back out.",
        "What they add up to in dollars. Pipeline that already exists and has been paid for.",
        "How many have had no contact in over a week. That is the actionable list.",
      ],
    },
    {
      p: "The steps before a quote ever gets written are covered separately in [HVAC Leads Not Converting](/blog/hvac-leads-not-converting).",
    },
    { h2: "Reading the 3 Together" },
    { p: "A single number rarely tells you what to do on its own. The combination does." },
    {
      ul: [
        "Booking rate down, the other 2 steady. The problem is at the phone, not in the field. Check answer rate, hold times and evening cover.",
        "Booking rate steady, ticket down. The problem is job mix or what gets presented in the home.",
        "Both steady, open estimates piling up. The selling is working and the follow-up is not. Fixing it needs no new leads.",
        "All 3 flat for a month. Nothing is broken. Growth has to come from more calls at the top, which is a [marketing budget](/blog/hvac-plumbing-marketing-budget) question rather than an operations one.",
      ],
    },
    {
      figure: {
        src: `${IMG}/reading-the-three.webp`,
        srcSet: srcSet("reading-the-three"),
        width: 1456,
        height: 819,
        alt: "Graphic showing how to read the 3 HVAC business KPIs together: what a drop in booking rate, average ticket or open estimates points to.",
      },
    },
    { h2: "Making This a 5 Minute Check" },
    {
      p: "None of this works if pulling the 3 numbers takes an afternoon of exports. The raw data usually exists already, in the field software, in Google Analytics, in the ads account and in the phone system. Those 4 rarely talk to each other.",
    },
    {
      p: "That is what [Ethixweb's Data services](/services) cover. The Dashboard service puts every channel's performance in a single live view. Analytics connects website, ads and lead tracking. Monthly Reporting covers what happened, why, and what to do next.",
    },
    {
      note: "Ethixweb builds the dashboards, analytics and reporting behind these 3 numbers for HVAC and plumbing companies, so a Monday check takes 5 minutes. Browse [the full range of services](/services), [see how call tracking connects a call to the job it became](/blog/call-tracking-for-contractors), or [book a free call](/contact).",
    },
  ],
  faqs: [
    {
      q: "What is a good booking rate for an HVAC company?",
      a: "ServiceTitan's June 2022 data put a typical shop at 42 percent and HVAC at 38 percent, with size mattering more than trade: 59 percent at the largest shops, 24 percent at shops with fewer than 5 technicians. Compare against your own recent weeks first.",
    },
    {
      q: "How often should these numbers be checked?",
      a: "Weekly. Monthly reporting tells you what a month turned out to be. A weekly read gives you 3 more chances to change it.",
    },
    {
      q: "Why track average ticket instead of just revenue?",
      a: "Revenue mixes 2 things with different fixes. If it falls, you cannot tell whether fewer jobs were booked or each job was smaller.",
    },
    {
      q: "Is a dashboard worth it for a small shop?",
      a: "It matters more at a small shop, not less. In ServiceTitan's June 2022 data, shops with fewer than 5 technicians booked 24 percent of calls, against 59 percent at shops with 25 or more.",
    },
  ],
  related: [
    { label: "Missed Call Revenue Calculator", to: "/tools/missed-call-calculator" },
    { label: "Call tracking for contractors", to: "/blog/call-tracking-for-contractors" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
