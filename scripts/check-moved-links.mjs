// Flags listings whose domain now redirects to another host or serves a
// domain-parking page. Unreachable sites are left to the regular link checker.
import { readdir, readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const parkedPattern =
  /buy this domain|this domain (?:name )?(?:is|may be) (?:available )?for sale/i;
const bareHost = (url) => new URL(url).hostname.replace(/^www\./, "");

export function findProblem(listedUrl, finalUrl, body) {
  if (parkedPattern.test(body)) return "looks like a parked domain";
  if (bareHost(listedUrl) !== bareHost(finalUrl)) {
    return `redirects to another host (${new URL(finalUrl).hostname})`;
  }
  return undefined;
}

async function check(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    return findProblem(url, response.url, await response.text());
  } catch {
    return undefined;
  }
}

async function main() {
  const directory = new URL("../src/content/sites/", import.meta.url);
  const files = (await readdir(directory)).filter((f) => f.endsWith(".md"));
  const results = await Promise.all(
    files.map(async (file) => {
      const source = await readFile(new URL(file, directory), "utf8");
      const url = source.match(/^url:\s*(\S+)/m)?.[1];
      const problem = url && (await check(url));
      return problem ? `* ${file}: <${url}> ${problem}` : undefined;
    }),
  );
  const problems = results.filter(Boolean);

  console.log("## Parked or moved domains\n");
  console.log(problems.length ? problems.join("\n") : "None found.");
  process.exitCode = problems.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
