import { assertEquals } from "jsr:@std/assert@^1";
import { relative } from "node:path";
import { importHubs } from "./graph.ts";
import { sizeReport } from "./size.ts";

const absolute = import.meta.dirname!;
const typed = `./${relative(Deno.cwd(), absolute)}`;

const hubFiles = (root: string) =>
  importHubs([`${root}/*.ts`], root).map((h) => h.file).sort();
const sizeFiles = (root: string) =>
  sizeReport([`${root}/*.ts`], root).map((f) => f.file).sort();

Deno.test("importHubs: a relative root gives the same file names as an absolute one", () => {
  const files = hubFiles(typed);
  assertEquals(files.includes("graph.ts"), true);
  assertEquals(files, hubFiles(absolute));
});

Deno.test("sizeReport: a relative root gives the same file names as an absolute one", () => {
  const files = sizeFiles(typed);
  assertEquals(files.includes("size.ts"), true);
  assertEquals(files, sizeFiles(absolute));
});
