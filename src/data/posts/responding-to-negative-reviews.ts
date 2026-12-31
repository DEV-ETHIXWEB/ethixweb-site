import type { Post } from "./types";

const IMG = "/images/blog/responding-to-negative-reviews";

const srcSet = (name: string) =>
  `${IMG}/${name}-640w.webp 640w, ${IMG}/${name}-1024w.webp 1024w, ${IMG}/${name}.webp 1456w`;

const post: Post = {
  slug: "responding-to-negative-reviews",
  title: "Responding to Negative Reviews Without Making It Worse",
  metaTitle: "Responding to Negative Reviews Without Making It Worse",
  metaDescription:
    "Responding to negative reviews? See what to say, what to leave out and when to pick up the phone, with 4 sample replies for HVAC and plumbing companies.",
  category: "Local SEO",
  readMinutes: 7,
  published: "2026-12-31",
  excerpt:
    "A 1-star review lands on a Tuesday night. Here is what to say, what to leave out, when to pick up the phone and when to report it instead, with 4 sample replies.",
  heroImage: {
    src: `${IMG}/cover.webp`,
    srcSet: srcSet("cover"),
    width: 1456,
    height: 819,
    alt: "Cover graphic for the post on responding to negative reviews, with 3 parts: what to say, what to leave out and when to call.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "It is Tuesday night and your phone buzzes. A new 1-star review. The customer says your tech showed up hours late and nobody called. You remember it differently, and you already know what you want to type.",
    },
    {
      p: "Leave it until morning. When you are responding to negative reviews, the person who wrote it is only 1 of your readers. The next homeowner looking for a plumber or HVAC company can read your reply too.",
    },
    { h2: "Who Reads Your Reply" },
    {
      p: "Google posts your reply under the review, where anyone can see it. It shows your business name, not your own. The reviewer is notified and can still change the review.",
    },
    {
      p: "BrightLocal, which sells review tools, surveyed 1,002 US adults for its 2026 report on local business reviews. Of those, 80 percent said they are likely to use a business that replies to all of its reviews, and 42 percent said they are unlikely to use one that never replies.",
    },
    {
      p: "Generic replies put off 50 percent of the people surveyed. The survey covered local businesses in general, not home services.",
    },
    {
      figure: {
        src: `${IMG}/survey-numbers.webp`,
        srcSet: srcSet("survey-numbers"),
        width: 1456,
        height: 819,
        alt: "BrightLocal 2026 survey of 1,002 US adults: 80 percent are likely to use a business that replies to all reviews, 42 percent are unlikely to use one that never replies and 50 percent are put off by generic replies.",
      },
    },
    { h2: "Before You Type Anything" },
    {
      ul: [
        "**Wait, but not for long.** Draft it, then read it again in the morning. In the BrightLocal survey, 32 percent wanted a reply by the next day and 81 percent within a week.",
        "**Look up the job.** Read the invoice and messages, then ask your tech what happened.",
        "**Check that it is your customer.** The review may be meant for another company.",
      ],
    },
    { h2: "Responding to Negative Reviews: 5 Parts of a Good Reply" },
    {
      p: "Google's own tips cover most of this.",
    },
    {
      ol: [
        "**Use their name and name the problem.** It shows you read the review.",
        "**Own your part.** Google says to admit mistakes, but not to take the blame for things outside your control.",
        "**Say sorry if you should.** Keep it to 1 plain sentence.",
        "**Give 1 next step.** Name a person to ask for.",
        "**Sign it.** Your name or initials are enough.",
      ],
    },
    {
      p: "Keep it short and leave out promotions. Google advises both.",
    },
    { h2: "4 Sample Replies You Can Adapt" },
    {
      p: "These reviews, names and jobs are made up. Change each reply to fit what really happened, and only promise what you will do.",
    },
    {
      p: "**1. You were late.** The review: \"Said 10 to 12, showed up at 3. Nobody called.\"",
    },
    {
      p: "\"Hi Dana, we told you 10 to 12, got there at 3 and did not call. That is on us, and I am sorry. I have spoken to our office about it. If you want to talk it through, please call and ask for me. Mike, owner\"",
    },
    {
      figure: {
        src: `${IMG}/reply-example.webp`,
        srcSet: srcSet("reply-example"),
        width: 1456,
        height: 819,
        alt: "Illustrative example of 2 replies to the same late arrival review: one argues and shares private details, the other admits the mistake and gives a person to call.",
      },
    },
    {
      p: "**2. They think you charged too much.** The review: \"Way too much money for 20 minutes of work.\"",
    },
    {
      p: "\"Hi Chris, I can see why that bill was a surprise after a short visit. I would like to go through it with you line by line and fix anything we got wrong. Please call the office and ask for me. Mike, owner\"",
    },
    {
      p: "This reply does not say what Chris paid or argue about what the work is worth.",
    },
    {
      p: "**3. The repair did not hold.** The review: \"Leak came back 2 days later.\"",
    },
    {
      p: "\"Hi Sam, I am sorry you are dealing with this leak twice. I want to come back and look at it myself. Please call and ask for me, and we will find the soonest time that works for you. Mike, owner\"",
    },
    {
      p: "If water is still leaking, call Sam before you reply.",
    },
    {
      p: "**4. You cannot find the job.** The review: \"Terrible company. Avoid.\"",
    },
    {
      p: "\"Hi, I would like to look into this, but I cannot find a job under this name. Please call the office with the address or invoice number and ask for me. Mike, owner\"",
    },
    {
      p: "This reply does not call the reviewer a liar. The job may be under someone else's name.",
    },
    { h2: "What Never to Put in a Reply" },
    {
      ul: [
        "**Private details.** Leave out the address, the bill and what you saw in the home. Google says to never share a reviewer's private information.",
        "**An accusation you cannot back up.** The Federal Trade Commission (FTC) says a federal rule, in effect since October 2024, bans false accusations about a reviewer if you know they are false or do not care whether they are true.",
        "**A threat.** The FTC says a reply should not use physical threats or intimidation to get a review removed or changed. The same rule bans legal threats with no real basis. If a review makes false claims that hurt your business, talk to a lawyer first.",
        "**Money for a better review.** Google strictly prohibits offering discounts or free work to get a review changed or removed. If you owe a refund, pay it, but do not tie it to the review.",
      ],
    },
    {
      p: "This is general information, not legal advice.",
    },
    { h2: "When to Move It to a Phone Call" },
    {
      p: "Google suggests asking the reviewer to call or email when the situation is complex. We would keep it to 1 short public reply, then call in these cases.",
    },
    {
      ul: [
        "**It is about money.** They want a refund or dispute the bill.",
        "**Something was damaged or someone got hurt.** Speak to your insurer first, before you reply or call.",
        "**They are still angry after your reply.** Do not argue it out in public.",
      ],
    },
    {
      p: "On the call, let them finish first. Then agree on 1 next step with a date and send it in writing. If your phone often goes to voicemail, read [how to stop missing calls](/blog/missed-calls-ai-receptionist).",
    },
    {
      p: "Once it is fixed, you can ask if they would like to update the review. The FTC says its rule does not stop you from asking a satisfied customer to do that. Ask once, with nothing offered in return.",
    },
    { h2: "When to Report the Review Instead" },
    {
      p: "You can report a review that breaks Google's policies, such as spam or profanity. Google will not remove one just because you disagree with it, and it stays out of disputes between a business and a customer. A decision usually takes several days. If Google says no, you can appeal 1 time.",
    },
    {
      p: "Watch for a sudden run of 1-star and 2-star reviews, then a message asking for money to remove them. Google calls this an extortion scam. Do not pay or reply to the sender. Save screenshots and send them through Google's report form.",
    },
    {
      figure: {
        src: `${IMG}/reply-call-or-report.webp`,
        srcSet: srcSet("reply-call-or-report"),
        width: 1456,
        height: 819,
        alt: "When to reply, call or report a bad review: reply to a fair complaint, call about money or damage, report a review that breaks Google's policies and never pay a scammer.",
      },
    },
    { h2: "Need Help Getting More Reviews?" },
    {
      note: "Ethixweb sets up review requests that go out after every job, as part of our [SEO for plumbers](/plumber-seo) and [SEO for HVAC companies](/hvac-seo). We work with companies in Seattle, SeaTac, Tukwila, Bellevue, Tacoma, Kent and across the US. See our [HVAC and plumbing marketing](/hvac-plumbing-marketing), or [book a free call](/contact) and we will review your website, Google profile and ads.",
    },
  ],
  faqs: [
    {
      q: "Should you reply to good reviews as well?",
      a: "Yes. In the BrightLocal survey, 47 percent were likely to use a business that replies only to negative reviews, against 80 percent for one that replies to all of them. Google suggests adding something useful, not the same thank you each time. Our post on getting more Google reviews has short examples for both.",
    },
    {
      q: "Can you change a reply after you post it?",
      a: "Yes. You can edit or delete it from your Business Profile. Google checks each reply before it goes live. That usually takes up to 10 minutes but can take up to 30 days.",
    },
    {
      q: "Can your contract stop customers from leaving bad reviews?",
      a: "Not if they are honest. The Consumer Review Fairness Act makes it illegal to use a form contract that bans or penalizes honest reviews. If your terms include that, remove it.",
    },
  ],
  related: [
    { label: "How to get more Google reviews", to: "/blog/get-more-google-reviews" },
    { label: "Missed calls and AI receptionists", to: "/blog/missed-calls-ai-receptionist" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
