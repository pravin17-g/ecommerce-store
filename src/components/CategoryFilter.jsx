function CategoryFilter({ categories, selected, onChange }) {
  return (
    <div className="filter-field">
      <label htmlFor="category-filter">Category</label>
      <select
        id="category-filter"
        value={selected}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">All Categories</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </div>
  );
}

export default CategoryFilter;