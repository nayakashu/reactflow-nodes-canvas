import type { DragEvent } from "react";
import { nodeTypeList, type NodeTypeKey } from "../schema/nodeSchema.ts";

// The MIME-like key the palette and the canvas agree on for a drag payload.
export const NODE_DRAG_TYPE = "application/campaign-node";

// A palette of draggable node types. Each item carries its node type on the drag
// data transfer. The canvas reads that type on drop and builds a node from the
// schema, so the palette never needs to know how a node is constructed.
export function NodePalette() {
  function onDragStart(event: DragEvent<HTMLButtonElement>, type: NodeTypeKey) {
    event.dataTransfer.setData(NODE_DRAG_TYPE, type);
    event.dataTransfer.effectAllowed = "move";
  }

  return (
    <div className="palette">
      <h2 className="palette__title">Nodes</h2>
      <p className="palette__hint">Drag a node onto the canvas.</p>
      <div className="palette__list">
        {nodeTypeList.map((spec) => (
          <button
            key={spec.type}
            type="button"
            className="palette__item"
            draggable
            onDragStart={(e) => onDragStart(e, spec.type as NodeTypeKey)}
            title={`Add ${spec.label}`}
          >
            <span className="palette__swatch" style={{ background: spec.accent }} />
            {spec.label}
          </button>
        ))}
      </div>
    </div>
  );
}
