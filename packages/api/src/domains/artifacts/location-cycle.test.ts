import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { wouldCreateLocationCycle, type LocationGraphNode } from "./location-cycle.js";

function graph(nodes: LocationGraphNode[]): Map<string, LocationGraphNode> {
  return new Map(nodes.map((node) => [node.id, node]));
}

describe("wouldCreateLocationCycle", () => {
  it("rejects self-host", () => {
    const nodes = graph([{ id: "a", locationKind: "space", locationId: "s1" }]);
    assert.equal(wouldCreateLocationCycle(nodes, "a", "a"), true);
  });

  it("allows filing under a space-filed host", () => {
    const nodes = graph([
      { id: "host", locationKind: "space", locationId: "s1" },
      { id: "moving", locationKind: null, locationId: null },
    ]);
    assert.equal(wouldCreateLocationCycle(nodes, "moving", "host"), false);
  });

  it("rejects moving an ancestor under its descendant", () => {
    const nodes = graph([
      { id: "parent", locationKind: "space", locationId: "s1" },
      { id: "child", locationKind: "artifact", locationId: "parent" },
    ]);
    assert.equal(wouldCreateLocationCycle(nodes, "parent", "child"), true);
  });

  it("rejects longer cycles", () => {
    const nodes = graph([
      { id: "a", locationKind: "artifact", locationId: "b" },
      { id: "b", locationKind: "artifact", locationId: "c" },
      { id: "c", locationKind: "space", locationId: "s1" },
    ]);
    assert.equal(wouldCreateLocationCycle(nodes, "c", "a"), true);
  });

  it("treats missing host as no cycle (invalid host handled elsewhere)", () => {
    const nodes = graph([{ id: "moving", locationKind: null, locationId: null }]);
    assert.equal(wouldCreateLocationCycle(nodes, "moving", "missing"), false);
  });
});
