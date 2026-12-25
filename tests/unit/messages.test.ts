import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import es from "@/messages/es.json";

type Leaf = [path: string, value: unknown];
const leaves = (node: unknown, path = ""): Leaf[] =>
  node && typeof node === "object" ? Object.entries(node).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k)) : [[path, node]];

const PLACEHOLDER = /\b(TODO|TBD|FIXME|XXX)\b|\b[Ll]orem ipsum\b|\[[^\]]*\]|__/;
/** ICU arguments such as {count}, which both languages must use alike. */
const args = (s: string) => (s.match(/\{\w+/g) ?? []).sort();

describe("messages", () => {
  const a = new Map(leaves(en)), b = new Map(leaves(es));

  it("have the same keys in both languages", () => {
    expect([...b.keys()].sort()).toEqual([...a.keys()].sort());
  });

  it.each([["en", a], ["es", b]] as const)("%s has no empty or placeholder text", (_, map) => {
    const bad = [...map].filter(([, v]) => typeof v !== "string" || !v.trim() || PLACEHOLDER.test(v));
    expect(bad).toEqual([]);
  });

  it("use the same arguments", () => {
    for (const [key, value] of a) expect(args(String(b.get(key))), key).toEqual(args(String(value)));
  });

  it("say that FlowSim's validation at real sites is pending", () => {
    expect(en.geo.flowsim.body).toMatch(/pending/i);
    expect(es.geo.flowsim.body).toMatch(/pendiente/i);
  });
});
