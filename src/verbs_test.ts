import { assertEquals, assertRejects } from "jsr:@std/assert@^1";
import { cyclesVerb, godFilesVerb, hubsVerb } from "./verbs.ts";

const root = import.meta.dirname!;
const missing = { root, include: "no-such-folder" };
const budget = { maxLoc: 400, maxExports: 25 };
const NO_FILES = "no source file matches";

Deno.test("cycles: a scan that matches no file is an error", async () => {
  await assertRejects(
    async () => await cyclesVerb.run({ ...missing, gate: true }),
    Error,
    NO_FILES,
  );
});

Deno.test("god-files: a scan that matches no file is an error", async () => {
  await assertRejects(
    async () => await godFilesVerb.run({ ...missing, ...budget, gate: true }),
    Error,
    NO_FILES,
  );
});

Deno.test("hubs: a scan that matches no file is an error", async () => {
  await assertRejects(
    async () => await hubsVerb.run({ ...missing, top: 10 }),
    Error,
    NO_FILES,
  );
});

Deno.test("cycles: a scan that matches files without a cycle passes the gate", async () => {
  const out = await cyclesVerb.run({ root, include: ".", gate: true });
  assertEquals(out.ok, true);
  assertEquals(out.total, 0);
});
