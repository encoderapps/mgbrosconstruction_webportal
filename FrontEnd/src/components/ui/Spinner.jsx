export default function Spinner({ size = 46 }) {
  return (
    <span
      className="inline-block animate-spin rounded-full border-[3px] border-brand-100 border-r-brand-700"
      style={{ width: size, height: size }}
    />
  );
}
