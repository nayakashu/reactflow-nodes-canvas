import { describe, it, expect } from "vitest";
import {
  isConnectionValid,
  validateGraph,
  type Graph,
} from "./validation.ts";

function node(id: string, type: string, values: Record<string, string> = {}) {
  return { id, data: { type: type as never, values } };
}

describe("isConnectionValid", () => {
  const graph: Graph = {
    nodes: [
      node("entry", "entry", { segment: "All" }),
      node("send", "send", { channel: "email", template: "Hi" }),
      node("exit", "exit"),
    ],
    edges: [],
  };

  it("allows audience to audience between matching ports", () => {
    const ok = isConnectionValid(
      graph,
      { nodeId: "entry", handle: "out" },
      { nodeId: "send", handle: "in" },
    );
    expect(ok).toBe(true);
  });

  it("rejects an audience output into an outcome input", () => {
    // send.out is "outcome", exit.in is "outcome" so that pairs; but entry.out
    // is "audience" into exit.in "outcome" must fail.
    const bad = isConnectionValid(
      graph,
      { nodeId: "entry", handle: "out" },
      { nodeId: "exit", handle: "in" },
    );
    expect(bad).toBe(false);
  });

  it("rejects a self connection", () => {
    const bad = isConnectionValid(
      graph,
      { nodeId: "send", handle: "out" },
      { nodeId: "send", handle: "in" },
    );
    expect(bad).toBe(false);
  });
});

describe("validateGraph", () => {
  it("reports a required field that is empty", () => {
    const graph: Graph = {
      nodes: [node("send", "send", { channel: "email" })],
      edges: [],
    };
    const issues = validateGraph(graph);
    expect(issues.some((i) => i.level === "error" && i.message.includes("Template")))
      .toBe(true);
  });

  it("flags a node that exceeds its incoming cardinality", () => {
    const graph: Graph = {
      nodes: [
        node("a", "entry", { segment: "x" }),
        node("b", "entry", { segment: "y" }),
        node("wait", "wait", { hours: "1" }),
      ],
      edges: [
        { id: "1", source: "a", target: "wait" },
        { id: "2", source: "b", target: "wait" },
      ],
    };
    const issues = validateGraph(graph);
    expect(
      issues.some((i) => i.level === "error" && i.message.includes("at most 1 incoming")),
    ).toBe(true);
  });

  it("warns when there is no audience entry", () => {
    const graph: Graph = {
      nodes: [node("exit", "exit")],
      edges: [],
    };
    const issues = validateGraph(graph);
    expect(issues.some((i) => i.message.includes("no audience entry"))).toBe(true);
  });

  it("reports no issues for a well formed linear campaign", () => {
    const graph: Graph = {
      nodes: [
        node("entry", "entry", { segment: "All" }),
        node("send", "send", { channel: "email", template: "Hi" }),
        node("exit", "exit"),
      ],
      edges: [
        { id: "1", source: "entry", target: "send" },
        { id: "2", source: "send", target: "exit" },
      ],
    };
    const issues = validateGraph(graph);
    expect(issues).toHaveLength(0);
  });
});
