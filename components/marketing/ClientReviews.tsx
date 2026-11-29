import { CLIENT_REVIEWS } from "@/lib/schema";
import "./client-reviews.css";

/**
 * Visible client reviews. Renders the same CLIENT_REVIEWS list the structured data
 * uses, so what Google reads is exactly what a visitor can read on the page.
 */
export function ClientReviews() {
  return (
    <section className="cl-shell cl-section" id="reviews" aria-labelledby="client-reviews-title">
      <p className="cl-kicker">CLIENT WORDS</p>
      <h2 id="client-reviews-title">What clients say about working with COAI.</h2>
      <ul className="cr-grid">
        {CLIENT_REVIEWS.map((review) => (
          <li key={review.author} className="cr-card">
            <blockquote>
              <p>&ldquo;{review.body}&rdquo;</p>
              <footer>{review.author}</footer>
            </blockquote>
          </li>
        ))}
      </ul>
    </section>
  );
}
