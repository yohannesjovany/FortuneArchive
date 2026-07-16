import { useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import PostsListPage from './pages/PostsListPage';
import PostDetailPage from './pages/PostDetailPage';
import type { Post } from './services/api';

type View = { type: 'list' } | { type: 'detail'; postId: number };

function App() {
  const [view, setView] = useState<View>({ type: 'list' });
  const [search, setSearch] = useState('');
  const [pendingSearch, setPendingSearch] = useState('');

  const goToPost = useCallback((post: Post) => {
    setView({ type: 'detail', postId: post.id });
  }, []);

  const goHome = useCallback(() => {
    setView({ type: 'list' });
  }, []);

  const handleSearchSubmit = useCallback(() => {
    setSearch(pendingSearch);
    setView({ type: 'list' });
  }, [pendingSearch]);

  return (
    <div className="app-wrapper">
      <Navbar
        search={pendingSearch}
        onSearchChange={setPendingSearch}
        onSearchSubmit={handleSearchSubmit}
        activeCategory=""
        onHomeClick={goHome}
      />

      <main style={{ flex: 1 }}>
        {view.type === 'list' ? (
          <PostsListPage
            initialSearch={search}
            onPostClick={goToPost}
          />
        ) : (
          <PostDetailPage
            postId={(view as { type: 'detail'; postId: number }).postId}
            onBack={goHome}
          />
        )}
      </main>

      <footer className="footer">
        <p>
          Addis Fortune Archive · Powered by{' '}
          <a href="https://laravel.com" target="_blank" rel="noopener noreferrer">Laravel</a> +{' '}
          <a href="https://react.dev" target="_blank" rel="noopener noreferrer">React</a> +{' '}
          Python
        </p>
        <p style={{ marginTop: '6px', fontSize: '0.7rem', textTransform: 'none', letterSpacing: 'normal' }}>
          © {new Date().getFullYear()} Yohannes Welday · Email: yohanneswelday777@gmail.com · Phone: +251 914 426 078
        </p>
      </footer>
    </div>
  );
}

export default App;
