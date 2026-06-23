import type { ValidationIssue } from "../schema/validation.ts";

export interface ValidationPanelProps {
  issues: readonly ValidationIssue[];
}

// Renders the output of the validation layer. The panel knows nothing about the
// rules; it only displays what the validator reports.
export function ValidationPanel({ issues }: ValidationPanelProps) {
  const errors = issues.filter((i) => i.level === "error");
  const warnings = issues.filter((i) => i.level === "warning");

  return (
    <aside className="panel">
      <h2 className="panel__title">Validation</h2>
      {issues.length === 0 ? (
        <p className="panel__ok">The campaign is well formed.</p>
      ) : (
        <ul className="panel__list">
          {errors.map((issue, i) => (
            <li key={`e${i}`} className="panel__item panel__item--error">
              {issue.message}
            </li>
          ))}
          {warnings.map((issue, i) => (
            <li key={`w${i}`} className="panel__item panel__item--warning">
              {issue.message}
            </li>
          ))}
        </ul>
      )}
      <p className="panel__hint">
        Connections only join ports of the same type. Drag from a node edge to
        try one.
      </p>
    </aside>
  );
}
