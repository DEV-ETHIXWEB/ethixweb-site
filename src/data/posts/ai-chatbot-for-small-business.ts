import type { Post } from "./types";

const IMG = "/images/blog/ai-chatbot-for-small-business";

const srcSet = (name: string) =>
  `${IMG}/${name}-640w.webp 640w, ${IMG}/${name}-1024w.webp 1024w, ${IMG}/${name}.webp 1456w`;

const post: Post = {
  slug: "ai-chatbot-for-small-business",
  title: "AI Chatbot for Small Business: Which Type Do You Need?",
  metaTitle: "AI Chatbot for Small Business: Which Type Do You Need?",
  metaDescription:
    "Choosing an AI chatbot for small business use? See the 2 main types, what each one can answer, where each goes wrong and which fits the questions you get.",
  category: "AI",
  readMinutes: 7,
  published: "2026-12-30",
  excerpt:
    "2 very different tools are both called chatbots. One gives answers you wrote, the other writes its own from your information. Here is how each works and how to pick.",
  heroImage: {
    src: `${IMG}/cover.webp`,
    srcSet: srcSet("cover"),
    width: 1456,
    height: 819,
    alt: "Cover graphic for the post on choosing an AI chatbot for small business, naming the 2 types, knowledge chatbot and LLM chatbot, and a person to take over.",
  },
  socialImage: `${IMG}/og.png`,
  body: [
    {
      p: "It is 8pm. Someone is on your website asking if you work on tankless water heaters in their town. The office is closed, so nobody answers, and they go back to Google.",
    },
    {
      p: "An AI chatbot for small business can answer that question while you are at dinner. The trouble is that 2 very different tools are both called chatbots. One gives answers you wrote. The other writes its own answers from your information. Here is how each works, where each goes wrong and how to pick.",
    },
    { h2: "The 2 Types of AI Chatbot for Small Business" },
    {
      p: "Our [services page](/services) calls them a knowledge chatbot and an LLM chatbot. Other companies use other names, so ask how the bot comes up with its answers.",
    },
    {
      ul: [
        "**Knowledge chatbot.** It gives fixed answers from a script or a list of common questions. IBM calls this a rule-based chatbot and compares it to an interactive FAQ page. It may not use AI at all, because not all chatbots do.",
        "**LLM chatbot.** LLM is short for large language model, the kind of AI that can read and write everyday language. This bot reads the question, looks through the information you gave it and writes a reply.",
      ],
    },
    {
      figure: {
        src: `${IMG}/how-each-type-answers.webp`,
        srcSet: srcSet("how-each-type-answers"),
        width: 1456,
        height: 819,
        alt: "Illustrative example of 1 customer question answered 2 ways: a knowledge chatbot matches it to a saved answer, and an LLM chatbot looks in your information and writes a reply.",
      },
    },
    {
      p: "Some products combine the 2. IBM calls those hybrid chatbots.",
    },
    { h2: "What a Knowledge Chatbot Does Well" },
    {
      p: "You wrote every answer, so you know what it will say. That suits questions with 1 right answer: your hours, the towns you cover, the work you do and how to book.",
    },
    {
      p: "The weak spot is the question nobody planned for. IBM says these bots can get stuck on a question they were not set up for. If there is no way through to a person, the customer is left at a dead end. \"My heat pump is iced over and blowing cold\" may not match anything on your list.",
    },
    { h2: "What an LLM Chatbot Does Well, and Where It Goes Wrong" },
    {
      p: "IBM says AI chatbots can understand a question however it is phrased. So you do not need a saved answer for each way a customer might ask.",
    },
    {
      p: "The risk is a wrong answer that sounds right. The US standards agency NIST calls this confabulation. The common name is hallucination. Having the bot look in your own information first makes it less likely. IBM is clear that this cannot make a model error-proof.",
    },
    {
      p: "A wrong answer can also become your problem. In 2022, Air Canada's website chatbot told a customer they could claim a lower bereavement fare within 90 days of buying the ticket. Another page on its site said claims were not allowed after the trip. In February 2024 a tribunal in British Columbia sided with the customer and said the airline is responsible for everything on its website, chatbot included. Air Canada had to pay $812.02 in Canadian dollars, including interest and fees.",
    },
    {
      p: "It is not clear which type of bot it was, and this was a small Canadian claim, not US law. The lesson holds for either type: check what your bot tells people.",
    },
    { h2: "Which Type Fits Your Business?" },
    {
      p: "Write down the last 20 questions customers asked you by phone, email or form. Then see which of these sounds like your list. This is our own rule of thumb.",
    },
    {
      ul: [
        "**The same few questions, each with 1 right answer.** Start with a knowledge chatbot. IBM says a simpler chatbot may be enough for a smaller company with a few common questions.",
        "**Lots of different questions, or long descriptions of a problem.** Look at an LLM chatbot.",
        "**Nothing written down yet.** Do that first. Both types depend on what you give them.",
        "**Most people call and few of them type.** A website chatbot will not pick up the phone. Read how [an AI receptionist answers missed calls](/blog/missed-calls-ai-receptionist), and use our [missed call calculator](/tools/missed-call-calculator) to see what those calls may be costing you.",
      ],
    },
    {
      figure: {
        src: `${IMG}/which-type-fits.webp`,
        srcSet: srcSet("which-type-fits"),
        width: 1456,
        height: 819,
        alt: "Which chatbot type fits: a knowledge chatbot for the same few questions, an LLM chatbot for varied questions, your answers in writing first if you have none, and an AI receptionist if people call.",
      },
    },
    { h2: "What to Keep Away From the Bot" },
    {
      p: "Whichever type you choose, some questions need a person.",
    },
    {
      ul: [
        "**Anything dangerous.** If someone types that they smell gas, the bot should not troubleshoot. Puget Sound Energy tells people to leave the area immediately and call the utility or 911, and not from a landline, which may cause a spark. Have the bot give your own gas utility's steps and nothing else.",
        "**Firm prices.** Let it share price wording you have approved. A quote should come from you.",
        "**Upset customers.** Pass them to a person right away.",
      ],
    },
    {
      p: "Customers expect that way out. Gartner surveyed 3,566 customers in February and March 2026. Of those, 87 percent said a way to reach a person is essential when a company uses generative AI for customer service. Only 27 percent would try a chatbot again after a bad experience. The survey covered business and consumer customers in general, not home services.",
    },
    {
      figure: {
        src: `${IMG}/customers-want-a-person.webp`,
        srcSet: srcSet("customers-want-a-person"),
        width: 1456,
        height: 819,
        alt: "Gartner 2026 survey of 3,566 customers: 87 percent say a way to reach a person is essential when a company uses generative AI, and 27 percent would try a chatbot again after a bad experience.",
      },
    },
    {
      p: "So put a \"talk to a person\" option in every chat. After hours, have the bot take a name and number and say when you will call back.",
    },
    { h2: "Get 5 Things Ready Before It Goes Live" },
    {
      ul: [
        "**Your facts in writing.** List what you do, what you do not do, your towns and your hours.",
        "**Your price wording.** Decide what the bot may say about cost, word for word.",
        "**A name for the handoff.** Pick who gets the chat during the day and who gets it at night.",
        "**A home for each lead.** A chat nobody reads is a lost job. Our posts on [giving every lead an owner](/blog/hvac-leads-not-converting) and [connecting your website to ServiceTitan, Jobber or Housecall Pro](/blog/servicetitan-vs-jobber-vs-housecall-pro) cover this.",
        "**Someone to update it.** Hours, prices and services change. IBM says the information behind an LLM chatbot must be continually updated. A fixed script goes out of date too.",
      ],
    },
    {
      figure: {
        src: `${IMG}/before-it-goes-live.webp`,
        srcSet: srcSet("before-it-goes-live"),
        width: 1456,
        height: 819,
        alt: "5 jobs to finish before a chatbot goes live: write the facts, agree on the price wording, name who takes over, decide where leads go and set who updates it.",
      },
    },
    {
      p: "Then test it with your 20 questions. Add 1 about a job you do not do and 1 about a town you do not serve. If it says yes to either, it is not ready.",
    },
    {
      note: "Ethixweb builds both types of chatbot, plus AI receptionists and human handoff. We work with companies in Seattle, SeaTac, Tukwila, Bellevue, Tacoma, Kent and across the US. See [our AI automation work](/ai-automation) or [all of our services](/services). Not sure which type you need? Bring your 20 questions and [book a free call](/contact). We go through your website before we talk.",
    },
  ],
  faqs: [
    {
      q: "Is a chatbot the same as an AI receptionist?",
      a: "No. A website chatbot answers typed questions on your site. An AI receptionist answers phone calls, asks what is wrong and can book the job.",
    },
    {
      q: "Does a chatbot have to say it is not a person?",
      a: "In some states, yes. Maine requires a clear notice if a customer could think they are talking to a human. Utah requires a business using generative AI to say so when a customer clearly asks. Rules differ by state, so the simple answer is to say it in the first message. This is general information, not legal advice.",
    },
    {
      q: "Can you start with a knowledge chatbot and change later?",
      a: "Yes. The answers you write for the first one can become part of the information an LLM chatbot draws on, so the work is not wasted.",
    },
    {
      q: "What should you ask before you buy one?",
      a: "Ask where the answers come from, what it does when it does not know, how a customer reaches a person, and what setup, running and updates each cost.",
    },
  ],
  related: [
    { label: "Missed calls and AI receptionists", to: "/blog/missed-calls-ai-receptionist" },
    { label: "Missed Call Revenue Calculator", to: "/tools/missed-call-calculator" },
    { label: "Book a free call", to: "/contact" },
  ],
};

export default post;
