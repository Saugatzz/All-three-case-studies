import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

interface Post {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  imageUrl?: string;
  author: { username: string };
}

export default function PostCard({ post }: { post: Post }) {
  const preview = post.content.length > 130
    ? post.content.slice(0, 130) + '…'
    : post.content;

  return (
    <article className="card group flex flex-col gap-0 animate-fade-up hover:-translate-y-1 hover:shadow-lg transition-all duration-300 overflow-hidden p-0">

      {/* Cover image */}
      {post.imageUrl ? (
        <Link to={`/posts/${post.id}`}>
          <div className="h-44 w-full overflow-hidden bg-ink-100">
            <img
              src={`http://localhost:3000${post.imageUrl}`}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </Link>
      ) : (
        <div className="h-44 w-full bg-gradient-to-br from-ink-100 to-ink-200 flex items-center justify-center">
          <span className="text-3xl text-ink-300 select-none">✦</span>
        </div>
      )}

      {/* Card body */}
      <div className="flex flex-col gap-4 p-5 flex-1">

        {/* Meta row */}
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-ink-700 bg-ink-100 px-3 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-ink-400"></span>
            {post.author?.username}
          </span>
          <time className="text-xs text-ink-400 font-body">
            {dayjs(post.createdAt).fromNow()}
          </time>
        </div>

        {/* Title */}
        <Link to={`/posts/${post.id}`}>
          <h2 className="font-display text-xl font-bold text-ink-900 leading-snug group-hover:text-ink-600 transition-colors">
            {post.title}
          </h2>
        </Link>

        <div className="h-px bg-ink-100"></div>

        {/* Preview */}
        <p className="text-sm text-ink-500 leading-relaxed font-body flex-1">
          {preview}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between mt-2">
          <Link
            to={`/posts/${post.id}`}
            className="text-sm font-semibold text-ink-900 flex items-center gap-1 group-hover:gap-2 transition-all"
          >
            Read more
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <span className="text-xs text-ink-300">Article</span>
        </div>

      </div>
    </article>
  );
}