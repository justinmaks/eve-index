import { describe, expect, it } from "vitest";
import { findProblem } from "../../scripts/check-moved-links.mjs";

describe("parked and moved domain detection", () => {
  it("accepts same-site redirects", () => {
    expect(
      findProblem("https://example.com/", "https://www.example.com/home", "ok"),
    ).toBeUndefined();
  });

  it("flags redirects to another host", () => {
    expect(
      findProblem("https://example.com/", "https://ww38.example.com/", ""),
    ).toContain("ww38.example.com");
  });

  it("flags parking pages served from the listed host", () => {
    expect(
      findProblem(
        "https://example.com/",
        "https://example.com/",
        "Best links for example.com. Buy this domain.",
      ),
    ).toContain("parked");
  });
});
