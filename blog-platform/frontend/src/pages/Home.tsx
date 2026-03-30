import { useState, useEffect } from 'react';
import { Pagination, Loader } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import PostCard from '../components/PostCard';
import { getPosts } from '../api';

export default function Home() {
  const [posts, setPosts]           = useState<any[]>([]);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch]         = useState('');
  const [inputVal, setInputVal]     = useState('');
  const [loading, setLoading]       = useState(false);

  useEffect(() => { fetchPosts(); }, [page, search]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await getPosts(page, 6, search);
      setPosts(res.data.posts);
      setTotalPages(res.data.totalPages);
    } catch {
      notifications.show({ message: 'Failed to load posts', color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      setSearch(inputVal);
      setPage(1);
    }
  };

  return (
    <main className="page-container">

      {/* ── Hero ─────────────────────────────────── */}
      <section className="text-center py-16 mb-12 border-b border-ink-200 relative">
        
        {/* subtle background glow */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink-100/40 to-transparent blur-2xl opacity-40"></div>

        <p className="text-xs font-semibold tracking-[0.25em] uppercase text-ink-400 mb-4 font-body">
          A place for ideas
        </p>

        <h1 className="font-display text-5xl md:text-6xl font-bold text-ink-900 leading-tight mb-5">
          Stories worth<br />
          <span className="text-ink-400">reading</span>
        </h1>

        <p className="text-base text-ink-500 max-w-md mx-auto font-body leading-relaxed">
          Discover posts from writers who care about their craft.
        </p>
      </section>

      <div className="flex justify-center mb-12">
        <div className="relative w-full max-w-md group">
          
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 text-sm group-focus-within:text-ink-700">
            🔍
          </span>

          <input
            type="text"
            placeholder="Search posts by title…"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            onKeyDown={handleSearch}
            className="input pl-9 shadow-sm focus:shadow-md"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <Loader color="dark" size="md" />
          <p className="text-sm text-ink-400">Loading posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-ink-400 text-sm font-body">
            No posts found. Be the first to write!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post: any, i: number) => (
            <div
              key={post.id}
              style={{ animationDelay: `${i * 80}ms`, opacity: 0 }}
              className="animate-fade-up"
            >
              <PostCard post={post} />
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center mt-16">
          <div className="bg-white border border-ink-200 rounded-xl px-4 py-2 shadow-sm">
            <Pagination
              total={totalPages}
              value={page}
              onChange={setPage}
              color="dark"
              size="sm"
            />
          </div>
        </div>
      )}
    </main>
  );
}