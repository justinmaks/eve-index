import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { categories } from "../../src/data/taxonomy";

it("offers every directory category in the suggestion form", async () => {
  const template = await readFile(
    new URL("../../.github/ISSUE_TEMPLATE/suggest-a-tool.yml", import.meta.url),
    "utf8",
  );

  for (const { label } of categories) {
    expect(template).toContain(`        - ${label}\n`);
  }
});
