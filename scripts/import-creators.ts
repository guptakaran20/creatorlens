import { readFileSync } from "node:fs";
import { importCreators, parseNdjson } from "../lib/services/import";

async function main() {
  const file = process.argv[2];
  if (!file) { console.error("usage: npm run import:creators -- <file.ndjson>"); process.exit(1); }
  const res = await importCreators(parseNdjson(readFileSync(file, "utf8")), `cli:${file.split("/").pop()}`);
  console.log(JSON.stringify({ ...res, errorDetails: res.errorDetails.slice(0, 10) }, null, 2));
  process.exit(res.errors && !res.created && !res.updated ? 1 : 0);
}
main();
