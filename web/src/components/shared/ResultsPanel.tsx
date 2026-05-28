export default function ResultsPanel({
  title,
  lines,
  color,
}: {
  title: string;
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
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </aside>
  );
}
