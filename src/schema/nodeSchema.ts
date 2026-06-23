// The typed node schema. This is the single source of truth for the graph.
// Node behavior, connection rules, and validation all derive from this schema.
// The rendering layer reads the schema but never defines it, so a new node type
// is added here and the canvas extends without touching the rendering core.

export type PortType = "audience" | "control" | "outcome";

export interface PortSpec {
  id: string;
  label: string;
  // The data type that flows through this port. A connection is only valid when
  // a source port type matches a target port type.
  type: PortType;
}

export interface NodeFieldSpec {
  key: string;
  label: string;
  kind: "text" | "number" | "select";
  options?: readonly string[];
  required?: boolean;
}

export interface NodeTypeSpec {
  type: string;
  label: string;
  // Visual hint consumed by the renderer. The schema owns it so node appearance
  // stays declarative.
  accent: string;
  // A node may produce zero connections (a terminal) or many.
  inputs: readonly PortSpec[];
  outputs: readonly PortSpec[];
  fields: readonly NodeFieldSpec[];
  // Cardinality constraints used by the validation layer.
  maxIncoming?: number;
  maxOutgoing?: number;
}

// A small campaign-design vocabulary. Each entry is one node type.
export const nodeTypes = {
  entry: {
    type: "entry",
    label: "Audience entry",
    accent: "#6aa3ff",
    inputs: [],
    outputs: [{ id: "out", label: "Members", type: "audience" }],
    fields: [
      { key: "segment", label: "Segment", kind: "text", required: true },
    ],
    maxIncoming: 0,
  },
  wait: {
    type: "wait",
    label: "Wait",
    accent: "#f59e0b",
    inputs: [{ id: "in", label: "In", type: "audience" }],
    outputs: [{ id: "out", label: "Out", type: "audience" }],
    fields: [
      { key: "hours", label: "Wait hours", kind: "number", required: true },
    ],
    maxIncoming: 1,
  },
  split: {
    type: "split",
    label: "Condition split",
    accent: "#a78bfa",
    inputs: [{ id: "in", label: "In", type: "audience" }],
    outputs: [
      { id: "yes", label: "Meets", type: "audience" },
      { id: "no", label: "Does not", type: "audience" },
    ],
    fields: [
      {
        key: "attribute",
        label: "Attribute",
        kind: "select",
        options: ["opened_last_email", "is_subscribed", "high_value"],
        required: true,
      },
    ],
    maxIncoming: 1,
  },
  send: {
    type: "send",
    label: "Send message",
    accent: "#22c55e",
    inputs: [{ id: "in", label: "In", type: "audience" }],
    outputs: [{ id: "out", label: "Sent", type: "outcome" }],
    fields: [
      {
        key: "channel",
        label: "Channel",
        kind: "select",
        options: ["email", "push", "sms"],
        required: true,
      },
      { key: "template", label: "Template", kind: "text", required: true },
    ],
    maxIncoming: 1,
  },
  exit: {
    type: "exit",
    label: "Exit",
    accent: "#5b6472",
    inputs: [{ id: "in", label: "In", type: "outcome" }],
    outputs: [],
    fields: [],
    maxOutgoing: 0,
  },
} as const satisfies Record<string, NodeTypeSpec>;

export type NodeTypeKey = keyof typeof nodeTypes;

export function getNodeSpec(type: string): NodeTypeSpec | undefined {
  return (nodeTypes as Record<string, NodeTypeSpec>)[type];
}

// The data carried by a single node instance on the canvas.
// The index signature satisfies ReactFlow's Node data constraint.
// name and description are per-node overrides set through the node editor. When
// name is absent the node falls back to the schema label for its type.
export interface CampaignNodeData {
  type: NodeTypeKey;
  values: Record<string, string>;
  name?: string;
  description?: string;
  [key: string]: unknown;
}

export const nodeTypeList = Object.values(nodeTypes) as NodeTypeSpec[];

// Builds the initial data for a new node of a given type. Select fields seed to
// their first option so a dropped node is closer to valid; text and number
// fields start empty and surface as required-field warnings.
export function makeNodeData(type: NodeTypeKey): CampaignNodeData {
  const spec = nodeTypes[type];
  const values: Record<string, string> = {};
  for (const field of spec.fields) {
    if (field.kind === "select" && field.options?.length) {
      values[field.key] = field.options[0];
    }
  }
  return { type, values };
}
