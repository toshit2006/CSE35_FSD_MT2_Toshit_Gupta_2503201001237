import { ArrowUpDown, SlidersHorizontal } from 'lucide-react';
import { formatCategoryLabel } from '../utils/formatters';

export default function CategoryFilter({
  categories,
  activeCategory,
  onSelectCategory,
  sortOption,
  onSortChange,
  totalCount,
  isSearchActive,
  searchQuery,
}) {
  return (
    <section className="toolbar" aria-label="Catalog filters">
      <div className="toolbar-top">
        <div className="toolbar-heading">
          <h1>
            {isSearchActive
              ? `Search results for "${searchQuery}"`
              : activeCategory === 'all'
                ? 'All Products'
                : formatCategoryLabel(activeCategory)}
          </h1>
          <span className="results-count">
            {totalCount} {totalCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className="sort-control">
          <ArrowUpDown size={15} aria-hidden="true" />
          <label htmlFor="sort-select" className="sr-only">
            Sort products
          </label>
          <select
            id="sort-select"
            value={sortOption}
            onChange={(e) => onSortChange(e.target.value)}
            disabled={isSearchActive}
            title={
              isSearchActive
                ? 'Clear search to sort full catalog'
                : 'Sort products'
            }
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Highest Rated</option>
            <option value="title-asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {!isSearchActive && categories.length > 0 && (
        <div className="category-strip-wrap">
          <span className="category-strip-label">
            <SlidersHorizontal size={14} aria-hidden="true" />
            Categories
          </span>
          <div className="category-pills" role="tablist" aria-label="Product categories">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              className={`category-pill ${activeCategory === 'all' ? 'active' : ''}`}
              onClick={() => onSelectCategory('all')}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`category-pill ${activeCategory === category ? 'active' : ''}`}
                onClick={() => onSelectCategory(category)}
              >
                {formatCategoryLabel(category)}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
