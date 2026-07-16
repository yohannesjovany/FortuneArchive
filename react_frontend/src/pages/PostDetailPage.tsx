import React, { useEffect, useState } from 'react';
import { fetchPost } from '../services/api';
import type { Post } from '../services/api';

interface Props {
  postId: number;
  onBack: () => void;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

// Render content: split by double-newline into paragraphs
function renderContent(content: string) {
  const paras = content.split(/\n\n+/).filter(Boolean);
  if (paras.length === 0) return <p>{content}</p>;
  return (
    <>
      {paras.map((p, i) => (
        <p key={i}>{p.trim()}</p>
      ))}
    </>
  );
}

const PersonIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>
);

const CalendarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const FileIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
  </svg>
);

const PostDetailPage: React.FC<Props> = ({ postId, onBack }) => {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchPost(postId)
      .then(setPost)
      .catch((e: any) => {
        setError(e?.response?.data?.message || 'Failed to load post.');
      })
      .finally(() => setLoading(false));

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [postId]);

  if (loading) {
    return (
      <div className="state-center">
        <div className="spinner" role="status" aria-label="Loading post" />
        <p>Loading post…</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="post-page">
        <button id="back-btn" className="post-back-btn" onClick={onBack}>← Back to posts</button>
        <div className="error-alert" role="alert">{error || 'Post not found.'}</div>
      </div>
    );
  }

  return (
    <article className="post-page" id={`post-${post.id}`}>
      {/* Back button */}
      <button id="back-btn" className="post-back-btn" onClick={onBack}>
        ← Back to posts
      </button>

      {/* Header */}
      <header className="post-header">
        <span className="post-category-badge">{post.category}</span>
        <h1 className="post-title">{post.title}</h1>

        <div className="post-meta">
          <div className="post-meta-item">
            <PersonIcon />
            <span>{post.author}</span>
          </div>
          <div className="post-meta-item">
            <CalendarIcon />
            <span>{formatDate(post.created_at)}</span>
          </div>
        </div>
      </header>

      <hr className="post-divider" />

      {/* Content */}
      <div className="post-content">
        {renderContent(post.content)}
      </div>

      {/* Related Images */}
      {post.images && post.images.length > 0 && (
        <section className="post-images-section" aria-label="Related images">
          <div className="section-title">Article Images ({post.images.length})</div>
          <div className="post-images-grid">
            {post.images.map((img) => (
              <figure key={img.id} className="post-image-figure">
                <img
                  src={`/data/${img.image_url}`}
                  alt={`Image from ${post.title}`}
                  className="post-detail-image"
                  loading="lazy"
                />
                <figcaption className="post-image-caption">
                  {img.image_url.split('/').pop()}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Source file */}
      <div className="source-tag">
        <FileIcon />
        Source: {post.source_file}
      </div>
    </article>
  );
};

export default PostDetailPage;
