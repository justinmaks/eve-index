import { expect, it } from "vitest";
import { categories, categorySlugs } from "../../src/data/taxonomy";

it("describes every category slug exactly once, in order", () => {
  expect(categories.map(({ slug }) => slug)).toEqual([...categorySlugs]);
});
