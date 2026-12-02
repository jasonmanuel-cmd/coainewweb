import { CLIENT_REVIEWS } from "./schema";
import { GOOGLE_BUSINESS_PROFILE_URL } from "./site";

/**
 * Public testimonial surface.
 *
 * The written quotes are the same CLIENT_REVIEWS used in the work showcase, so a quote cannot
 * drift between the home page and /reviews. Video entries stay empty until a real file exists:
 * a placeholder card promising a video that does not exist is worse than no section.
 */
export type VideoReview = {
  /** Client name as it should appear. */
  client: string;
  /** File under /public/reviews, e.g. "/reviews/aspen-ii.mp4". */
  src: string;
  /** Poster frame, e.g. "/reviews/aspen-ii.jpg". */
  poster: string;
  /** One short line to sit under the player. */
  line: string;
};

export const VIDEO_REVIEWS: VideoReview[] = [];

export const WRITTEN_REVIEWS = CLIENT_REVIEWS;

/** Where a client goes to leave a Google review. Opens the Business Profile. */
export const GOOGLE_REVIEWS_URL = GOOGLE_BUSINESS_PROFILE_URL;

/**
 * What a client is told before they submit one, kept here so the page, the form copy and the
 * follow-up email can never disagree about the rules.
 */
export const REVIEW_RULES: [string, string][] = [
  [
    "Nothing is published without your yes",
    "You tick a box on the form. If that box is not ticked, the words stay in Jason's inbox and go no further."
  ],
  [
    "You see the exact wording first",
    "If we want to shorten a quote to fit a card, we send you the shortened version to approve before it appears."
  ],
  [
    "You can withdraw it later",
    "Email or call at any time and the quote comes off the page. No explanation needed, no hard feelings."
  ],
  [
    "We do not edit meaning",
    "Typos yes, opinions no. A testimonial that we rewrote would not be a testimonial."
  ]
];
