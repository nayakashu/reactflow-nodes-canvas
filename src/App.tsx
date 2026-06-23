import { useState, useCallback } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { Canvas } from "./canvas/Canvas.tsx";
import { NodePalette } from "./canvas/NodePalette.tsx";
import { ValidationPanel } from "./demo/ValidationPanel.tsx";
import { initialNodes, initialEdges } from "./demo/seed.ts";
import { validateGraph, type Graph, type ValidationIssue } from "./schema/validation.ts";

export function App() {
  const [issues, setIssues] = useState<ValidationIssue[]>([]);

  const handleGraphChange = useCallback((graph: Graph) => {
    setIssues(validateGraph(graph));
  }, []);

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Campaign canvas</h1>
        <p className="app__subtitle">
          A free-canvas builder modeled as a directed graph with a typed node
          schema. The visual layer is separate from the validation layer.
        </p>
      </header>
      <main className="app__main">
        <ReactFlowProvider>
          <NodePalette />
          <div className="app__canvas">
            <Canvas
              initialNodes={initialNodes}
              initialEdges={initialEdges}
              onGraphChange={handleGraphChange}
            />
          </div>
        </ReactFlowProvider>
        <ValidationPanel issues={issues} />
      </main>
    </div>
  );
}
