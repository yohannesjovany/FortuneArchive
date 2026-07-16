import React from 'react';
import type { Category } from '../services/api';

interface Props {
  categories: Category[];
  active: string;
  onSelect: (cat: string) => void;
}

const CategoryBar: React.FC<Props> = ({ categories, active, onSelect }) => {
  return (
    <div className="category-bar" role="navigation" aria-label="Filter by category">
      <button
        id="cat-all"
        className={`category-pill ${active === '' ? 'active' : ''}`}
        onClick={() => onSelect('')}
      >
        All Posts
        <span className="count">
          {categories.reduce((acc, c) => acc + c.count, 0)}
        </span>
      </button>

      {categories.map((cat) => (
        <button
          key={cat.name}
          id={`cat-${cat.name.replace(/\s+/g, '-').toLowerCase()}`}
          className={`category-pill ${active === cat.name ? 'active' : ''}`}
          onClick={() => onSelect(cat.name)}
        >
          {cat.name}
          <span className="count">{cat.count}</span>
        </button>
      ))}
    </div>
  );
};

export default CategoryBar;
