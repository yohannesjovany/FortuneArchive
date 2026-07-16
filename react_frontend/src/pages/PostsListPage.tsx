import React, { useEffect, useState, useCallback } from 'react';
import PostCard from '../components/PostCard';
import CategoryBar from '../components/CategoryBar';
import Pagination from '../components/Pagination';
import { fetchPosts, fetchCategories } from '../services/api';
import type { Post, PaginatedPosts, Category } from '../services/api';

interface Props {
  initialSearch: string;
  onPostClick: (post: Post) => void;
}

const PostsListPage: React.FC<Props> = ({ initialSearch, onPostClick }) => {
  const [posts, setPosts] = useState<PaginatedPosts | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load categories once
  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => {/* non-critical */});
  }, []);

  // Load posts whenever deps change
  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string | number> = { page, per_page: 12 };
      if (initialSearch) params.search = initialSearch;
      if (activeCategory) params.category = activeCategory;
      const data = await fetchPosts(params);
      setPosts(data);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load posts. Is the Laravel server running?');
    } finally {
      setLoading(false);
    }
  }, [page, initialSearch, activeCategory]);

  useEffect(() => {
    setPage(1);
  }, [initialSearch, activeCategory]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleCategorySelect = (cat: string) => {
    setActiveCategory(cat);
  };

  return (
    <div>
      {/* Hero */}
      {!initialSearch && !activeCategory && (
        <div className="hero">
          <div className="hero-badge">📰 Addis Fortune Archive</div>
          <h1 className="hero-title">
            Ethiopian Business News <span>Rediscovered</span>
          </h1>
          <p className="hero-subtitle">
            Browse, search, and filter hundreds of posts extracted from
            Addis Fortune's historic print archives.
          </p>
        </div>
      )}

      {/* Category filter */}
      <CategoryBar
        categories={categories}
        active={activeCategory}
        onSelect={handleCategorySelect}
      />

      {/* Stats */}
      {posts && !loading && (
        <div className="stats-bar">
          <span className="stats-text">
            {initialSearch ? (
              <>Results for <strong>"{initialSearch}"</strong> · </>
            ) : activeCategory ? (
              <>Category: <strong>{activeCategory}</strong> · </>
            ) : null}
            <strong>{posts.total.toLocaleString()}</strong> post{posts.total !== 1 ? 's' : ''} ·{' '}
            page {posts.current_page} of {posts.last_page}
          </span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="error-alert" role="alert">{error}</div>
      )}

      {/* Loading */}
      {loading && (
        <div className="state-center">
          <div className="spinner" role="status" aria-label="Loading" />
          <p>Loading posts…</p>
        </div>
      )}

      {/* Empty */}
      {!loading && posts && posts.data.length === 0 && (
        <div className="state-center">
          <span style={{ fontSize: '3rem' }}>🔍</span>
          <h3>No posts found</h3>
          <p>Try adjusting your search or category filter.</p>
        </div>
      )}

      {/* Grid */}
      {!loading && posts && posts.data.length > 0 && (
        <div className="posts-grid" id="posts-grid">
          {posts.data.map((post) => (
            <PostCard key={post.id} post={post} onClick={onPostClick} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {posts && (
        <Pagination
          currentPage={posts.current_page}
          lastPage={posts.last_page}
          onPage={setPage}
        />
      )}
    </div>
  );
};

export default PostsListPage;
