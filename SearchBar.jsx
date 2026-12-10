export default function SearchBar({ value, onChange }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search products"
      aria-label="Search products"
      style={{ width: "100%", maxWidth: 400, padding: 10, fontSize: 16 }}
    />
  );
}
