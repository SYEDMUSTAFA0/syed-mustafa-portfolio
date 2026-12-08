// Rebuilds the assistant knowledge index from CMS content.
// Usage: npm run ai:index
import { ingestKnowledge } from "../lib/rag/ingest";

async function main() {
  console.log("Ingesting portfolio knowledge…");
  const result = await ingestKnowledge();
  console.log(`Documents: ${result.documents}`);
  console.log(`Chunks created: ${result.chunks}`);
  console.log(`Stale chunks removed: ${result.removed}`);
  if (result.errors.length) {
    console.log("Errors:");
    for (const e of result.errors) console.log(`  - ${e}`);
  }
  process.exit(result.errors.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
