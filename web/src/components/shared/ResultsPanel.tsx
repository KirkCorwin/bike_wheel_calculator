export default function ResultsPanel({
  title,
  lines,
  color,
}: {
  title: React.ReactNode;
  lines: string[];
  color?: string;
}) {
  return (
    <aside className="results-panel">
      <h4 className="results-title">
        {color ? <span className="chip" style={{ backgroundColor: color }} /> : null}
        {title}
      </h4>
      <ul>
        {lines.map((line) =>
          line.startsWith("__SECTION__ ") ? (
            <li key={line} className="results-section-break">
              {line.replace("__SECTION__ ", "")}
            </li>
          ) : (
            <li key={line}>{line}</li>
          ),
        )}
      </ul>
    </aside>
  );
}
