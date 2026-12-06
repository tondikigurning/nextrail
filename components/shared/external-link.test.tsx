import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ExternalLink } from "./external-link";

describe("ExternalLink", () => {
  it.each(["http://example.test/source", "https://example.test/source"])(
    "renders %s with the required rel",
    (href) => {
      const props = { href: ` ${href} `, rel: "opener" };
      const html = renderToStaticMarkup(
        <ExternalLink {...props} className="underline">
          Source
        </ExternalLink>,
      );
      expect(html).toBe(
        `<a href="${href}" rel="noopener noreferrer" class="underline">Source</a>`,
      );
    },
  );

  it.each([
    "javascript:alert(1)",
    "data:text/plain,hello",
    "ftp://example.test",
    "//example.test",
    "/relative",
    "https://",
  ])("renders nothing for %s", (href) => {
    expect(
      renderToStaticMarkup(<ExternalLink href={href}>Source</ExternalLink>),
    ).toBe("");
  });
});
