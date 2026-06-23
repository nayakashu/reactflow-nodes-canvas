// The validation layer. It reads the graph and the schema, and reports problems.
// It is deliberately separate from the rendering layer: the canvas can draw an
// invalid graph, and this module decides whether that graph is well formed.
// Every rule derives from the schema, so adding a node type cannot silently
// bypass validation.

import {
  getNodeSpec,
  type CampaignNodeData,
  type NodeTypeSpec,
} from "./nodeSchema.ts";

export interface GraphNode {
  id: string;
  data: CampaignNodeData;
}

export interface GraphEdge {
  id: string;
  source: string;
  sourceHandle?: string | null;
  target: string;
  targetHandle?: string | null;
}

export interface Graph {
  nodes: readonly GraphNode[];
  edges: readonly GraphEdge[];
}

export type IssueLevel = "error" | "warning";

export interface ValidationIssue {
  level: IssueLevel;
  nodeId?: string;
  message: string;
}

function portType(spec: NodeTypeSpec, handle: string | null | undefined, side: "outputs" | "inputs") {
  const ports = spec[side];
  const port = handle ? ports.find((p) => p.id === handle) : ports[0];
  return port?.type;
}

// A single connection is valid when the source output type matches the target
// input type. This is the rule the canvas asks before allowing a new edge.
export function isConnectionValid(
  graph: Graph,
  source: { nodeId: string; handle?: string | null },
  target: { nodeId: string; handle?: string | null },
): boolean {
  if (source.nodeId === target.nodeId) return false;

  const sourceNode = graph.nodes.find((n) => n.id === source.nodeId);
  const targetNode = graph.nodes.find((n) => n.id === target.nodeId);
  if (!sourceNode || !targetNode) return false;

  const sourceSpec = getNodeSpec(sourceNode.data.type);
  const targetSpec = getNodeSpec(targetNode.data.type);
  if (!sourceSpec || !targetSpec) return false;

  const outType = portType(sourceSpec, source.handle, "outputs");
  const inType = portType(targetSpec, target.handle, "inputs");
  if (!outType || !inType) return false;

  return outType === inType;
}

// Validates the whole graph: required fields, cardinality from the schema, and
// reachability of terminal nodes. Returns a flat list of issues.
export function validateGraph(graph: Graph): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const incoming = new Map<string, number>();
  const outgoing = new Map<string, number>();

  for (const edge of graph.edges) {
    outgoing.set(edge.source, (outgoing.get(edge.source) ?? 0) + 1);
    incoming.set(edge.target, (incoming.get(edge.target) ?? 0) + 1);
  }

  for (const node of graph.nodes) {
    const spec = getNodeSpec(node.data.type);
    if (!spec) {
      issues.push({ level: "error", nodeId: node.id, message: `Unknown node type "${node.data.type}".` });
      continue;
    }

    for (const field of spec.fields) {
      if (field.required && !node.data.values[field.key]?.trim()) {
        issues.push({
          level: "error",
          nodeId: node.id,
          message: `${spec.label}: "${field.label}" is required.`,
        });
      }
    }

    const inCount = incoming.get(node.id) ?? 0;
    const outCount = outgoing.get(node.id) ?? 0;

    if (spec.maxIncoming !== undefined && inCount > spec.maxIncoming) {
      issues.push({
        level: "error",
        nodeId: node.id,
        message: `${spec.label} accepts at most ${spec.maxIncoming} incoming connection(s).`,
      });
    }
    if (spec.maxOutgoing !== undefined && outCount > spec.maxOutgoing) {
      issues.push({
        level: "error",
        nodeId: node.id,
        message: `${spec.label} accepts at most ${spec.maxOutgoing} outgoing connection(s).`,
      });
    }

    // A non-entry node with no incoming edge is unreachable.
    if (spec.inputs.length > 0 && inCount === 0) {
      issues.push({
        level: "warning",
        nodeId: node.id,
        message: `${spec.label} is not reachable. It has no incoming connection.`,
      });
    }
    // A non-exit node with no outgoing edge is a dead end.
    if (spec.outputs.length > 0 && outCount === 0) {
      issues.push({
        level: "warning",
        nodeId: node.id,
        message: `${spec.label} is a dead end. It has no outgoing connection.`,
      });
    }
  }

  const hasEntry = graph.nodes.some((n) => n.data.type === "entry");
  if (graph.nodes.length > 0 && !hasEntry) {
    issues.push({ level: "warning", message: "The campaign has no audience entry." });
  }

  return issues;
}
