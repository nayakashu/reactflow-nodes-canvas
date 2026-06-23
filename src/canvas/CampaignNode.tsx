import { useState } from "react";
import {
  Handle,
  Position,
  useReactFlow,
  useNodeId,
  type NodeProps,
  type Node,
} from "@xyflow/react";
import { getNodeSpec, type CampaignNodeData } from "../schema/nodeSchema.ts";

export type CampaignFlowNode = Node<CampaignNodeData, "campaign">;

// The rendering layer. It reads the schema to decide which ports to draw and how
// to label the node, but it owns no rules. Appearance derives from the schema.
// Per-node name and description are user overrides edited in place; the schema
// still owns ports, accent, and field summary.
export function CampaignNode({ data, selected }: NodeProps<CampaignFlowNode>) {
  const id = useNodeId();
  const { setNodes, deleteElements } = useReactFlow();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(data.name ?? "");
  const [description, setDescription] = useState(data.description ?? "");

  const spec = getNodeSpec(data.type);
  if (!spec) {
    return <div className="node node--unknown">Unknown node</div>;
  }

  const summary = spec.fields
    .map((f) => data.values[f.key])
    .filter(Boolean)
    .join(" · ");

  const displayName = data.name?.trim() || spec.label;

  function openEditor() {
    setName(data.name ?? "");
    setDescription(data.description ?? "");
    setEditing(true);
  }

  function save() {
    if (!id) return;
    setNodes((nodes) =>
      nodes.map((node) =>
        node.id === id
          ? {
              ...node,
              data: {
                ...node.data,
                name: name.trim() || undefined,
                description: description.trim() || undefined,
              },
            }
          : node,
      ),
    );
    setEditing(false);
  }

  function remove() {
    if (!id) return;
    void deleteElements({ nodes: [{ id }] });
  }

  return (
    <div
      className="node"
      style={{
        borderColor: selected ? spec.accent : "var(--node-border)",
        boxShadow: selected ? `0 0 0 1px ${spec.accent}` : undefined,
      }}
    >
      <div className="node__bar" style={{ background: spec.accent }} />

      {/* Edit and delete controls. The nodrag class keeps clicks from starting a
          canvas drag. They reveal on hover and when the node is selected. */}
      <div className="node__controls nodrag">
        <button
          type="button"
          className="node__control"
          aria-label="Edit node"
          title="Edit node"
          onClick={openEditor}
        >
          ✎
        </button>
        <button
          type="button"
          className="node__control node__control--danger"
          aria-label="Delete node"
          title="Delete node"
          onClick={remove}
        >
          ×
        </button>
      </div>

      <div className="node__body">
        {editing ? (
          <div className="node__editor nodrag">
            <input
              className="node__input"
              value={name}
              placeholder={spec.label}
              aria-label="Node name"
              autoFocus
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") save();
                if (e.key === "Escape") setEditing(false);
              }}
            />
            <textarea
              className="node__textarea"
              value={description}
              placeholder="Description"
              aria-label="Node description"
              rows={2}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="node__editor-actions">
              <button type="button" className="node__save" onClick={save}>
                Save
              </button>
              <button
                type="button"
                className="node__cancel"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="node__label">{displayName}</div>
            {data.description && (
              <div className="node__description">{data.description}</div>
            )}
            {summary && <div className="node__summary">{summary}</div>}
          </>
        )}
      </div>

      {spec.inputs.map((port, i) => (
        <Handle
          key={port.id}
          id={port.id}
          type="target"
          position={Position.Left}
          style={{ top: portOffset(i, spec.inputs.length) }}
          title={`${port.label} (${port.type})`}
        />
      ))}

      {spec.outputs.map((port, i) => (
        <Handle
          key={port.id}
          id={port.id}
          type="source"
          position={Position.Right}
          style={{ top: portOffset(i, spec.outputs.length) }}
          title={`${port.label} (${port.type})`}
        />
      ))}
    </div>
  );
}

function portOffset(index: number, count: number): string {
  if (count <= 1) return "50%";
  const step = 100 / (count + 1);
  return `${step * (index + 1)}%`;
}
