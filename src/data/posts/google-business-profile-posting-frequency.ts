import type { Post } from "./types";

const IMG = "/images/blog/google-business-profile-posting-frequency";

const srcSet = (name: string) =>
  `${IMG}/${name}-640w.webp 640w, ${IMG}/${name}-1024w.webp 1024w, ${IMG}/${name}.webp 1456w`;

const post: Post = {
  slug: "google-business-profile-posting-frequency",
  title: "Does Google Business Profile Posting Frequency Matter?",
  metaTitle: "Does Google Business Profile Posting Frequency Matter?",
  metaDescription:
    "Google Business Profile posting frequency gets a lot of attention. See what a 9 week test and 16,098 profiles say about ranking, and what to do instead.",
  category: "Local SEO",
  readMinutes: 6,
  published: "2026-12-25",
  excerpt:
    "Posting more often does not move map rankings in the evidence we found. Keep enough posts live, then give the rest of the time to reviews and photos.",
  heroImage: {
    src: `${IMG}/cover.webp`,
    srcSet: srcSet("cover"),
    width: 1456,
    height: 819,
    alt: "Cover graphic for the post on Google Business Profile posting frequency, naming its 3 sources: a 9 week test, 16,098 profiles and 47 local SEO experts.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "Picture a Friday afternoon when someone in the office notices that nobody has posted on Google this week. So up goes a stock photo of a faucet with a line about calling for all your plumbing needs. On Monday the map ranking looks the same as it did before.",
    },
    {
      p: "You may have been told the fix is to post more often, as if **Google Business Profile posting frequency** decides who sits at the top of the map. The evidence below does not support that. It points to keeping enough posts live, then giving the rest of the time to reviews and photos.",
    },
    { h2: "What a Google Post Does, and Who Sees It" },
    {
      p: "A Google post is a short update, offer or event you publish on your Business Profile. Google's help page on posts says customers can find them under the Updates or Overview tabs on a phone, and in the From the owner section on a computer. All of those sit on your profile, so a homeowner sees a post once your profile is open.",
    },
    {
      p: "Ranking is a separate question, and Google's page on local ranking covers it. It explains 3 things: relevance (how well your profile matches the search), distance (how far you are from the person searching) and prominence (how well known the business is). Its tips include verifying the business, keeping details current, replying to reviews and adding photos. Posts are not mentioned.",
    },
    { h2: "Does Posting More Often Help You Rank?" },
    {
      p: "Sterling Sky, a local SEO agency, tested it and published the results in July 2021. It took 3 inactive listings, added 1 post a week for 9 weeks and tracked 441 keywords per location.",
    },
    {
      p: 'One listing showed no noticeable change. The other 2 did move, and the agency traced both to something else. For one, Google was showing another listing at the same address instead. For the other, a block of job results kept coming and going. Its conclusion was that posting "had no measurable impact on rankings in the local pack," meaning the group of map results Google shows for a local search.',
    },
    {
      p: "That was a small test and it is now more than 5 years old, so it should not carry the argument alone.",
    },
    {
      figure: {
        src: `${IMG}/nine-week-test.webp`,
        srcSet: srcSet("nine-week-test"),
        width: 1456,
        height: 819,
        alt: "What happened to 3 inactive listings in the 9 week Sterling Sky test of weekly Google posts: 1 did not noticeably change, 1 fell and 1 went up and down, with both moves put down to other causes.",
      },
    },
    { h2: "What 16,098 Profiles Show About Posting Frequency" },
    {
      p: "Localo, a local marketing software company, published data in September 2026 covering 16,098 Google Business Profiles and more than 111,000 posts.",
    },
    {
      p: "Profiles posting fewer than once a month held a top 3 ranking 73.0 percent of the time. For profiles posting 8 or more times a month it was 70.5 percent. Localo's own summary is that the pace makes no difference.",
    },
    {
      p: "The total did line up with ranking. Profiles with 10 or more active posts held a top 3 ranking 73.0 percent of the time, against 66.0 percent with 1 to 9 posts and 63.7 percent with none. Localo also says this is correlation, not cause.",
    },
    {
      p: "Reviews showed the widest gap of anything Localo measured. Profiles with 1 to 5 reviews held a top 3 ranking 39.3 percent of the time, against 73.0 percent for those with 201 to 500.",
    },
    {
      p: "Expert opinion lands in a similar place. Whitespark's 2026 ranking factors survey asked 47 local search experts to score 187 factors. For map results, posting frequency came 148th and the main business category came first.",
    },
    {
      figure: {
        src: `${IMG}/posting-pace-vs-reviews.webp`,
        srcSet: srcSet("posting-pace-vs-reviews"),
        width: 1456,
        height: 819,
        alt: "Localo data on how often profiles ranked in the top 3. By posting pace: 73.0 percent under 1 a month, 70.5 percent at 8 or more. By active posts: 63.7 percent with none, 66.0 percent with 1 to 9, 73.0 percent with 10 or more. By reviews: 39.3 percent with 1 to 5, 73.0 percent with 201 to 500.",
      },
    },
    { h2: "What Google Posts Are Good For" },
    {
      p: "Posts do get clicks, though not many. In a separate Sterling Sky study of more than 1,000 posts, offers were clicked on 0.6 percent of views, updates on 0.3 percent and events on 0.2 percent. That is about 6 clicks for every 1,000 views of an offer. The page is dated February 2023 and the data goes back to at least 2021, so read it as a guide.",
    },
    {
      p: "Some kinds of post did much better than others. Sterling Sky did not separate these from each other, so take them as pointers:",
    },
    {
      ul: [
        "**Offers beat plain updates.** Offers averaged 3.06 clicks each, against 0.76 for updates.",
        "**Stock photos did badly.** Posts without a stock photo averaged 2.13 clicks, and posts with one averaged 0.38.",
      ],
    },
    {
      figure: {
        src: `${IMG}/post-clicks.webp`,
        srcSet: srcSet("post-clicks"),
        width: 1456,
        height: 819,
        alt: "Sterling Sky data on Google post clicks: offers 0.6 percent of views, updates 0.3 percent and events 0.2 percent, plus 2.13 average clicks without a stock photo against 0.38 with one.",
      },
    },
    { h2: "A Google Business Profile Posting Frequency That Makes Sense" },
    {
      p: "None of these sources names a perfect pace, but 2 of them give you a number to work back from. The better group in Localo's data had 10 or more active posts. Google archives posts older than 6 months unless they have a date range. So 2 updates a month keeps about 12 live, which clears 10.",
    },
    {
      p: "Weekly posting clears it too. Going faster than that showed no gain in Localo's data, and Sterling Sky's advice is to put quality ahead of frequency.",
    },
    { p: "Good reasons to post:" },
    {
      ul: [
        "**A finished job.** Use your own photo and say what was wrong, what fixed it and which town it was in.",
        "**A real offer.** Google requires a title and dates on these, so set them to match the deal.",
        "**A change customers need to know.** Holiday hours are one example. Update the hours on the profile too.",
      ],
    },
    {
      p: "Keep phone numbers out of the text. Google says a post with a phone number in the description might be rejected if it cannot verify the number is connected to the business.",
    },
    { h2: "Where That Half Hour Does More" },
    {
      p: "Our guide to [getting into the Google Map Pack](/blog/google-map-pack-for-contractors) sets out a weekly profile routine of about 30 minutes. This is the order we would work in, based on the sources above:",
    },
    {
      ol: [
        "**Ask for reviews.** Google says more reviews and positive ratings can help local ranking. See [how to get more Google reviews without begging](/blog/get-more-google-reviews).",
        "**Check your main category.** It should describe the work you do most. Our [Google Business Profile optimization guide](/blog/google-business-profile-optimization-hvac-plumbing) covers it.",
        "**Add photos of real work.** In Localo's data, profiles with no photos held a top 3 ranking 47.8 percent of the time, against 73.2 percent with more than 500. That is correlation again.",
        "**Keep hours current.** Being open at the time of the search came 5th in Whitespark's survey.",
        "**Then post.** The photos you just added give you something real to show.",
      ],
    },
    {
      p: "To see whether any of it brings in work, count calls instead of posts. [Call tracking](/blog/call-tracking-for-contractors) can give your Google profile its own number.",
    },
    {
      figure: {
        src: `${IMG}/where-to-spend-the-time.webp`,
        srcSet: srcSet("where-to-spend-the-time"),
        width: 1456,
        height: 819,
        alt: "A 5 step order for time spent on a Google Business Profile: reviews, main category, photos, hours, then posts.",
      },
    },
    {
      note: "Ethixweb does SEO for HVAC and plumbing companies in Seattle, SeaTac, Tukwila, Bellevue, Tacoma, Kent and across the US. That covers profile categories, service areas, photos, weekly posts and a review request after every job. See [SEO for plumbers](/plumber-seo) or [SEO for HVAC companies](/hvac-seo), or [book a free call](/contact) and we will review your website, your Google profile and your ads.",
    },
  ],
  faqs: [
    {
      q: "Do Google posts help you rank higher?",
      a: "Posting more often does not appear to. Sterling Sky's 9 week test measured no impact, and Localo found the pace made no difference. Profiles with 10 or more active posts did rank better in Localo's data, but that is correlation, not proof.",
    },
    {
      q: "How often should you post on Google Business Profile?",
      a: "About 2 updates a month is enough to keep 10 or more posts live. Add a real offer whenever you have one.",
    },
    {
      q: "How long does a Google post stay up?",
      a: "Google archives posts older than 6 months unless you set a date range.",
    },
    {
      q: "Will your ranking drop if you stop posting?",
      a: "None of these sources tested that directly. Your older posts will be archived over time, so keep reviews, hours and photos going either way.",
    },
  ],
  related: [
    { label: "Google Map Pack for contractors", to: "/blog/google-map-pack-for-contractors" },
    { label: "Get more Google reviews", to: "/blog/get-more-google-reviews" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
