// Iterative Kosaraju partitions the graph before searching. Every elementary
// cycle has exactly one least vertex. Only that vertex may start the walk.
export function elementaryCycles(
  graph: ReadonlyMap<string, readonly string[]>,
  limit = 1000,
  work = 1_000_000,
): string[][] {
  if (![limit, work].every((n) => Number.isSafeInteger(n) && n >= 0)) {
    throw new RangeError("expected nonnegative integer cycle and work limits");
  }
  const vertices = [...graph.keys()].sort();
  const reverse = new Map(vertices.map((v) => [v, [] as string[]]));
  const edges = new Map<string, string[]>();
  for (const v of vertices) {
    const next = [...new Set(graph.get(v))].filter((w) => graph.has(w)).sort();
    edges.set(v, next);
    for (const w of next) reverse.get(w)!.push(v);
  }

  const order: string[] = [];
  const seen = new Set<string>();
  for (const root of vertices) {
    if (seen.has(root)) continue;
    seen.add(root);
    const stack = [{ v: root, i: 0 }];
    while (stack.length) {
      const top = stack[stack.length - 1];
      const w = edges.get(top.v)![top.i++];
      if (w === undefined) {
        order.push(top.v);
        stack.pop();
      } else if (!seen.has(w)) {
        seen.add(w);
        stack.push({ v: w, i: 0 });
      }
    }
  }

  const component = new Map<string, string>();
  for (const root of order.reverse()) {
    if (component.has(root)) continue;
    component.set(root, root);
    const pending = [root];
    while (pending.length) {
      for (const w of reverse.get(pending.pop()!)!) {
        if (!component.has(w)) {
          component.set(w, root);
          pending.push(w);
        }
      }
    }
  }
  for (const [v, next] of edges) {
    edges.set(v, next.filter((w) => component.get(v) === component.get(w)));
  }

  const cycles: string[][] = [];
  let remaining = 100_000;
  for (const start of vertices) {
    if (!edges.get(start)!.length) continue;
    const active = new Set([start]);
    const stack = [{ v: start, i: 0 }];
    while (stack.length) {
      const top = stack[stack.length - 1];
      const w = edges.get(top.v)![top.i++];
      if (w === undefined) {
        active.delete(top.v);
        stack.pop();
        continue;
      }
      if (--work < 0) throw new RangeError("cycle search work limit exceeded");
      if (w === start) {
        remaining -= stack.length + 1;
        if (cycles.length >= limit || remaining < 0) {
          throw new RangeError("cycle output limit exceeded");
        }
        cycles.push([...active, start]);
      } else if (w > start && !active.has(w)) {
        active.add(w);
        stack.push({ v: w, i: 0 });
      }
    }
  }
  return cycles;
}
