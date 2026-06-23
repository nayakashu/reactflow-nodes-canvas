import { describe, it, expect } from "vitest";
import {
  makeNodeData,
  nodeTypeList,
  getNodeSpec,
} from "./nodeSchema.ts";

describe("makeNodeData", () => {
  it("seeds select fields to their first option", () => {
    const data = makeNodeData("send");
    expect(data.type).toBe("send");
    // send has a "channel" select; it should seed to the first option.
    const spec = getNodeSpec("send")!;
    const channel = spec.fields.find((f) => f.key === "channel")!;
    expect(data.values.channel).toBe(channel.options?.[0]);
  });

  it("leaves text and number fields empty so required checks fire", () => {
    const data = makeNodeData("send");
    // "template" is a required text field with no default.
    expect(data.values.template).toBeUndefined();
  });

  it("produces data for every node type in the palette", () => {
    for (const spec of nodeTypeList) {
      const data = makeNodeData(spec.type as never);
      expect(data.type).toBe(spec.type);
    }
  });
});
