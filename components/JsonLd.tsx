import type { Graph, Thing, WithContext } from "schema-dts";

type JsonLdProps = {
  /** Typed schema.org data from lib/schema.ts, or a plain object for one-off blocks. */
  data: WithContext<Thing> | Graph | Record<string, unknown>;
};

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
