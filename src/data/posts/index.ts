import type { Post } from "@/data/posts/types";
import serviceAreaPages from "@/data/posts/service-area-page-seo";
import negativeReviews from "@/data/posts/responding-to-negative-reviews";
import aiChatbot from "@/data/posts/ai-chatbot-for-small-business";
import charterOffSeason from "@/data/posts/charter-fishing-off-season-bookings";
import gbpPosting from "@/data/posts/google-business-profile-posting-frequency";
import hvacKpis from "@/data/posts/hvac-business-kpis-weekly-dashboard";
import sellingHvac from "@/data/posts/selling-your-hvac-company-leads";
import nextdoor from "@/data/posts/nextdoor-for-contractors";
import gbpSuspended from "@/data/posts/google-business-profile-suspended";
import charterBookings from "@/data/posts/charter-fishing-direct-bookings";
import hvacBlog from "@/data/posts/does-an-hvac-company-need-a-blog";
import pageZero from "@/data/posts/local-seo-contractors-page-zero";
import plumbing11pm from "@/data/posts/plumbing-website-design-11pm-test";
import fishingGuide from "@/data/posts/fishing-guide-website-design-catching-chrome";
import websiteSecurity from "@/data/posts/website-security-small-business";
import winterEmergency from "@/data/posts/winter-emergency-plumbing-hvac";
import gbp from "@/data/posts/google-business-profile-optimization-hvac-plumbing";
import hvacLeads from "@/data/posts/hvac-leads-not-converting";
import fieldServiceSoftware from "@/data/posts/servicetitan-vs-jobber-vs-housecall-pro";
import mapPack from "@/data/posts/google-map-pack-for-contractors";
import lsa from "@/data/posts/local-services-ads-vs-google-ads";
import missedCalls from "@/data/posts/missed-calls-ai-receptionist";
import reviews from "@/data/posts/get-more-google-reviews";
import website from "@/data/posts/contractor-website-that-books-jobs";
import seo from "@/data/posts/seo-for-plumbers-and-hvac";
import budget from "@/data/posts/hvac-plumbing-marketing-budget";
import callTracking from "@/data/posts/call-tracking-for-contractors";
import heatPumps from "@/data/posts/heat-pump-marketing-pacific-northwest";
import guaranteed from "@/data/posts/google-guaranteed-for-contractors";
import seasonal from "@/data/posts/hvac-seasonal-marketing-calendar";
import waterHeaters from "@/data/posts/water-heater-marketing";

export type { Post, PostBlock, PostImage } from "@/data/posts/types";

// Published articles, newest first. A post is one data file plus its import
// here; /blog, /blog/$slug and the sitemap (scripts/generate-sitemap.mjs
// reads this folder) pick it up.
export const POSTS: Post[] = [
  serviceAreaPages,
  negativeReviews,
  aiChatbot,
  charterOffSeason,
  gbpPosting,
  hvacKpis,
  sellingHvac,
  nextdoor,
  gbpSuspended,
  charterBookings,
  hvacBlog,
  pageZero,
  plumbing11pm,
  fishingGuide,
  websiteSecurity,
  winterEmergency,
  gbp,
  hvacLeads,
  fieldServiceSoftware,
  mapPack,
  seo,
  lsa,
  heatPumps,
  budget,
  missedCalls,
  reviews,
  website,
  callTracking,
  guaranteed,
  seasonal,
  waterHeaters,
];

export function getPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}
