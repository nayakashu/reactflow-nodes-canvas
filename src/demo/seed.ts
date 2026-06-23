import type { Edge } from "@xyflow/react";
import type { CampaignFlowNode } from "../canvas/CampaignNode.tsx";

// A small, valid campaign to open the canvas with. Audience enters, waits,
// splits on a condition, sends on the matching branch, and exits.
export const initialNodes: CampaignFlowNode[] = [
  {
    id: "entry-1",
    type: "campaign",
    position: { x: 0, y: 120 },
    data: { type: "entry", values: { segment: "Trial signups" } },
  },
  {
    id: "wait-1",
    type: "campaign",
    position: { x: 220, y: 120 },
    data: { type: "wait", values: { hours: "24" } },
  },
  {
    id: "split-1",
    type: "campaign",
    position: { x: 440, y: 120 },
    data: { type: "split", values: { attribute: "opened_last_email" } },
  },
  {
    id: "send-1",
    type: "campaign",
    position: { x: 680, y: 40 },
    data: { type: "send", values: { channel: "email", template: "Onboarding tips" } },
  },
  {
    id: "exit-1",
    type: "campaign",
    position: { x: 920, y: 40 },
    data: { type: "exit", values: {} },
  },
];

export const initialEdges: Edge[] = [
  { id: "e1", source: "entry-1", target: "wait-1", animated: true },
  { id: "e2", source: "wait-1", target: "split-1", animated: true },
  {
    id: "e3",
    source: "split-1",
    sourceHandle: "yes",
    target: "send-1",
    animated: true,
  },
  { id: "e4", source: "send-1", target: "exit-1", animated: true },
];
