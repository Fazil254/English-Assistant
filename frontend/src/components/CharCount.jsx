export default function CharCount({ text }) {
  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <span className="count-meta">
      {words} words · {chars} characters
    </span>
  );
}
