function SearchBar({ value, onChange }) {
  return (
    <div className="filter-field">
      <label htmlFor="product-search">Search</label>
      <input
        id="product-search"
        type="search"
        placeholder="Search products by name..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default SearchBar;