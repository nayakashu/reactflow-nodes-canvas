# reactflow-nodes-canvas

A free-canvas campaign builder modeled as a directed graph with a typed node schema. React 19, TypeScript, and ReactFlow.

Built as a public sample for [nayakashu.dev](https://www.nayakashu.dev/). It recreates, generically, the kind of visual authoring surface I have architected on product teams.

## The design decision

The canvas is a directed graph. Every node type is defined once in a typed schema, and three concerns derive from it.

- **Appearance.** The renderer reads the schema to decide which ports a node draws, how it is labeled, and its accent color. The rendering layer owns no rules.
- **Connection rules.** A port carries a type. A connection is only valid when a source output type matches a target input type. The canvas asks the validator before it draws a candidate edge.
- **Validation.** Required fields, connection cardinality, reachability, and dead ends are all checked against the schema.

The visual layer is separate from the validation layer. The canvas can draw a graph that is not yet well formed, and the validator decides whether it is. A new node type is added to the schema in one place, and the canvas extends without any change to the rendering core.

```
src/schema/nodeSchema.ts   the typed node vocabulary, the single source of truth
src/schema/validation.ts   connection rules and graph validation, derived from the schema
src/canvas/CampaignNode.tsx the renderer, reads the schema, owns no rules
src/canvas/Canvas.tsx       wires ReactFlow to the validator
```

## The demo

The default canvas opens with a small campaign: an audience enters, waits, splits on a condition, sends on the matching branch, and exits.

- **Add nodes by drag and drop.** The palette on the left lists every node type from the schema. Drag one onto the canvas and it becomes a real node at the drop point, built from the schema with its select fields seeded to a default.
- **Connect nodes.** Drag from a node edge to draw a connection. The canvas refuses connections between mismatched port types.
- **Read the validation panel.** It reports required fields, cardinality breaches, unreachable nodes, and dead ends in real time.

The minimap and controls are themed to the dark canvas, and the minimap colors each node by its schema accent.

## Run

```bash
npm install
npm run dev        # start the canvas
npm test           # Vitest, covering the schema-derived rules
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

## Stack

ReactFlow (`@xyflow/react`), React 19, TypeScript, Vite, Vitest, GitHub Actions.

## License

MIT
