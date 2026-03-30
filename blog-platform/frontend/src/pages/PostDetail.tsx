import { useState, useEffect } from 'react';
import { Pagination, Loader, Textarea } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useParams, useNavigate, Link } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { getPost, deletePost, getComments, createComment, deleteComment } from '../api';
import { useAuth } from '../context/AuthContext';

dayjs.extend(relativeTime);

const ConfirmModal = ({
  title,
  message,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  onConfirm: () => void;
  onClose: () => void;
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
    style={{ background: 'rgba(0,0,0,0.45)' }}
    onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
  >
    <div className="w-full max-w-sm rounded-xl bg-white shadow-xl">
      <div className="px-6 py-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
        <p className="text-sm text-gray-500">{message}</p>
      </div>
      <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4">
        <button
          onClick={onClose}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={() => { onConfirm(); onClose(); }}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
);

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isLoggedIn } = useAuth();

  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [commentsPage, setCommentsPage] = useState(1);
  const [commentsTotalPages, setCommentsTotalPages] = useState(1);
  const [loadingPost, setLoadingPost] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [deleteModal, setDeleteModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ open: false, title: '', message: '', onConfirm: () => {} });

  const form = useForm({
    initialValues: { content: '' },
    validate: { content: (v) => (v.trim().length < 1 ? 'Comment cannot be empty' : null) },
  });

  useEffect(() => { fetchPost(); }, [id]);
  useEffect(() => { if (id) fetchComments(); }, [id, commentsPage]);

  const fetchPost = async () => {
    setLoadingPost(true);
    try {
      const res = await getPost(Number(id));
      setPost(res.data);
    } catch {
      notifications.show({ message: 'Post not found', color: 'red' });
      navigate('/');
    } finally {
      setLoadingPost(false);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await getComments(Number(id), commentsPage);
      setComments(res.data.comments);
      setCommentsTotalPages(res.data.totalPages);
    } catch {}
  };

  const handleDeletePost = () => {
    setDeleteModal({
      open: true,
      title: 'Delete post',
      message: 'Are you sure you want to delete this post? This action cannot be undone.',
      onConfirm: async () => {
        try {
          await deletePost(Number(id));
          notifications.show({ message: 'Post deleted', color: 'green' });
          navigate('/');
        } catch {
          notifications.show({ message: 'Could not delete', color: 'red' });
        }
      },
    });
  };

  const handleDeleteComment = (commentId: number) => {
    setDeleteModal({
      open: true,
      title: 'Delete comment',
      message: 'Are you sure you want to delete this comment?',
      onConfirm: async () => {
        try {
          await deleteComment(commentId);
          notifications.show({ message: 'Comment deleted', color: 'green' });
          fetchComments();
        } catch {
          notifications.show({ message: 'Could not delete comment', color: 'red' });
        }
      },
    });
  };

  const handleCommentSubmit = async (values: typeof form.values) => {
    setSubmitting(true);
    try {
      await createComment(Number(id), values);
      form.reset();
      notifications.show({ message: 'Comment added!', color: 'green' });
      setCommentsPage(1);
      fetchComments();
    } catch (err: any) {
      notifications.show({ message: err.response?.data?.message || 'Failed', color: 'red' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPost) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] bg-gray-200">
        <Loader color="dark" size="md" />
      </div>
    );
  }

  if (!post) return null;

  const isAuthor = user?.id === post.authorId;
  const isAdmin = user?.role === 'admin';

  return (
    <main className="max-w-2xl mx-auto px-6 py-10 animate-fade-in relative bg-gray-200 text-gray-800">

      {deleteModal.open && (
        <ConfirmModal
          title={deleteModal.title}
          message={deleteModal.message}
          onConfirm={deleteModal.onConfirm}
          onClose={() => setDeleteModal((prev) => ({ ...prev, open: false }))}
        />
      )}

      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-gray-300/40 to-transparent blur-2xl opacity-40"></div>

      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-8 transition-colors group"
      >
        <span className="group-hover:-translate-x-1 transition-transform">←</span>
        Back to posts
      </Link>

      {post.imageUrl && (
        <img
          src={`http://localhost:3000${post.imageUrl}`}
          alt={post.title}
          className="w-full h-72 object-cover rounded-xl mb-8 shadow-sm"
        />
      )}

      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-5">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight flex-1">
            {post.title}
          </h1>

          {(isAuthor || isAdmin) && (
            <div className="flex gap-2 pt-2 shrink-0">
              <Link
                to={`/posts/${post.id}/edit`}
                className="text-xs px-3 py-1.5 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Edit
              </Link>
              <button
                onClick={handleDeletePost}
                className="text-xs font-medium px-3 py-1.5 rounded border border-red-300 text-red-500 hover:bg-red-50 hover:border-red-400 transition"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-green-400"></span>
            {post.author?.username}
          </span>
          <span className="text-xs text-gray-500 font-body">
            {dayjs(post.createdAt).fromNow()}
            {post.updatedAt !== post.createdAt && ' · edited'}
          </span>
        </div>
      </div>

      <div className="h-px bg-gray-300 mb-10"></div>

      <div className="text-base text-gray-700 leading-[1.9] whitespace-pre-wrap mb-14 space-y-4">
        {post.content}
      </div>

      <div className="border-t border-gray-300 pt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Comments</h2>

        {isLoggedIn ? (
          <div className="bg-white border border-gray-300 rounded-xl p-6 mb-10 shadow-sm hover:shadow-md transition">
            <form onSubmit={form.onSubmit(handleCommentSubmit)} className="flex flex-col gap-4">
              <p className="text-sm font-semibold text-gray-700">Leave a comment</p>
              <Textarea
                placeholder="Share your thoughts…"
                minRows={3}
                {...form.getInputProps('content')}
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-gray-800 transition shadow-sm hover:shadow flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Posting...
                    </>
                  ) : 'Post comment'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <p className="text-sm text-gray-500 mb-8">
            <Link to="/login" className="text-gray-900 font-semibold hover:underline">Sign in</Link>{' '}
            to leave a comment.
          </p>
        )}

        {comments.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">No comments yet. Be the first!</p>
        ) : (
          <div className="flex flex-col gap-5">
            {comments.map((comment: any) => {
              const canDelete = user?.id === comment.authorId || isAdmin;
              return (
                <div
                  key={comment.id}
                  className="bg-white border border-gray-300 rounded-xl p-5 animate-fade-in hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
                        <span className="w-2 h-2 rounded-full bg-green-400"></span>
                        {comment.author?.username}
                      </span>
                      <span className="text-xs text-gray-500 font-body">
                        {dayjs(comment.createdAt).fromNow()}
                      </span>
                    </div>
                    {canDelete && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-xs text-red-400 hover:text-red-600 font-medium transition-colors"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {comment.content}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {commentsTotalPages > 1 && (
          <div className="flex justify-center mt-10">
            <div className="bg-white border border-gray-300 rounded-xl px-4 py-2 shadow-sm">
              <Pagination
                total={commentsTotalPages}
                value={commentsPage}
                onChange={setCommentsPage}
                color="dark"
                size="sm"
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}