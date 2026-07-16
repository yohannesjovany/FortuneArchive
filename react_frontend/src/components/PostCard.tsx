import React from 'react';
import type { Post } from '../services/api';

interface Props {
  post: Post;
  onClick: (post: Post) => void;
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

function excerpt(text: string, max = 180): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max) + '…' : clean;
}

const PostCard: React.FC<Props> = ({ post, onClick }) => {
  return (
    <article
      className="post-card"
      onClick={() => onClick(post)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick(post)}
      aria-label={`Read post: ${post.title}`}
    >
      <div className="post-card-accent" />

      <div className="post-card-body">
        <div className="post-card-category">{post.category}</div>

        <h2 className="post-card-title">{post.title}</h2>

        <p className="post-card-excerpt">{excerpt(post.content)}</p>
      </div>

      <div className="post-card-footer">
        <div className="post-card-author">
          <div className="author-avatar">{getInitials(post.author)}</div>
          <span className="author-name">{post.author}</span>
        </div>
        <span className="post-read-more">
          Read →
        </span>
      </div>
    </article>
  );
};

export default PostCard;
