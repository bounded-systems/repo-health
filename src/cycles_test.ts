import { assertEquals, assertThrows } from "jsr:@std/assert@^1";
import { elementaryCycles } from "./cycles.ts";

Deno.test("shared paths, self loops, duplicates and disconnected components", () => {
  const graph = new Map([
    ["C", ["A"]],
    ["A", ["C", "B", "C"]],
    ["B", ["C"]],
    ["D", ["D"]],
    ["E", ["A"]],
  ]);
  assertEquals(elementaryCycles(graph, 3), [
    ["A", "B", "C", "A"],
    ["A", "C", "A"],
    ["D", "D"],
  ]);
  assertThrows(() => elementaryCycles(graph, 2), RangeError);
  assertThrows(() => elementaryCycles(graph, 3, 1), RangeError);
});

Deno.test("directed triangle preserves reverse order and skips rotations", () => {
  const graph = new Map([
    ["C", ["A", "B"]],
    ["A", ["C", "B"]],
    ["B", ["A", "C"]],
  ]);
  assertEquals(elementaryCycles(graph).map((c) => c.join("")), [
    "ABA",
    "ABCA",
    "ACA",
    "ACBA",
    "BCB",
  ]);
});

Deno.test("deep acyclic paths need no cycle search budget", () => {
  const graph = new Map<string, string[]>();
  for (let i = 0; i < 20000; i++) graph.set(String(i), [String(i + 1)]);
  assertEquals(elementaryCycles(graph, 0, 0), []);
});
