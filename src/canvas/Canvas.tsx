import { useCallback, useEffect, useMemo, useState, type DragEvent } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type Connection,
  type Edge,
  type IsValidConnection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { CampaignNode, type CampaignFlowNode } from "./CampaignNode.tsx";
import { NODE_DRAG_TYPE } from "./NodePalette.tsx";
import { isConnectionValid, type Graph } from "../schema/validation.ts";
import {
  getNodeSpec,
  makeNodeData,
  type NodeTypeKey,
} from "../schema/nodeSchema.ts";

export interface CanvasProps {
  initialNodes: CampaignFlowNode[];
  initialEdges: Edge[];
  onGraphChange?: (graph: Graph) => void;
}

const nodeTypes = { campaign: CampaignNode };

// The minimap colors each dot by the node's schema accent, so the map carries
// the same legend as the canvas instead of rendering as a blank pane.
function miniMapNodeColor(node: { data?: unknown }): string {
  const data = node.data as { type?: string } | undefined;
  const spec = data?.type ? getNodeSpec(data.type) : undefined;
  return spec?.accent ?? "#5b6472";
}

let dropCounter = 0;

export function Canvas({ initialNodes, initialEdges, onGraphChange }: CanvasProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { screenToFlowPosition } = useReactFlow();

  // Interactivity is controlled here so the Controls lock toggle has a clear,
  // visible effect: when locked, nodes stop dragging, connecting, and selecting.
  const [interactive, setInteractive] = useState(true);

  const toGraph = useCallback(
    (graphNodes: CampaignFlowNode[], graphEdges: Edge[]): Graph => ({
      nodes: graphNodes.map((n) => ({ id: n.id, data: n.data })),
      edges: graphEdges.map((e) => ({
        id: e.id,
        source: e.source,
        sourceHandle: e.sourceHandle,
        target: e.target,
        targetHandle: e.targetHandle,
      })),
    }),
    [],
  );

  // The canvas asks the validation layer before drawing a candidate edge. The
  // rule lives in the schema-driven validator, not in the rendering layer.
  const isValidConnection: IsValidConnection = useCallback(
    (connection) =>
      isConnectionValid(
        toGraph(nodes, edges),
        { nodeId: connection.source, handle: connection.sourceHandle },
        { nodeId: connection.target, handle: connection.targetHandle },
      ),
    [nodes, edges, toGraph],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, animated: true }, eds));
    },
    [setEdges],
  );

  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  // A node dropped from the palette becomes a real node at the drop point. The
  // type comes off the drag payload, and the node data comes from the schema.
  const onDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData(NODE_DRAG_TYPE) as NodeTypeKey;
      if (!type || !getNodeSpec(type)) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: CampaignFlowNode = {
        id: `${type}-${Date.now()}-${dropCounter++}`,
        type: "campaign",
        position,
        data: makeNodeData(type),
      };
      setNodes((nds) => [...nds, newNode]);
    },
    [screenToFlowPosition, setNodes],
  );

  // Report the graph after each committed change. Kept in an effect so it never
  // runs during render.
  const graph = useMemo(() => toGraph(nodes, edges), [toGraph, nodes, edges]);
  useEffect(() => {
    onGraphChange?.(graph);
  }, [graph, onGraphChange]);

  return (
    <div className="canvas-wrapper" onDragOver={onDragOver} onDrop={onDrop}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        nodesDraggable={interactive}
        nodesConnectable={interactive}
        elementsSelectable={interactive}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={16} color="#2b313b" />
        <Controls onInteractiveChange={setInteractive} />
        <MiniMap
          pannable
          zoomable
          nodeColor={miniMapNodeColor}
          nodeStrokeWidth={2}
          maskColor="rgba(11, 13, 16, 0.7)"
          bgColor="#161a20"
        />
      </ReactFlow>
    </div>
  );
}
