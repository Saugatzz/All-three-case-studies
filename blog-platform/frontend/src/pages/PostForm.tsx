import { useState, useEffect } from 'react';
import { TextInput, Textarea } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useNavigate, useParams } from 'react-router-dom';
import { createPost, updatePost, getPost } from '../api';

export default function PostForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const isEdit = Boolean(id);

  const form = useForm({
    initialValues: { title: '', content: '' },
    validate: {
      title:   (v) => (v.trim().length < 3  ? 'Title needs at least 3 characters' : null),
      content: (v) => (v.trim().length < 10 ? 'Content needs at least 10 characters' : null),
    },
  });

  useEffect(() => {
    if (isEdit) {
      getPost(Number(id)).then(res => {
        form.setValues({ title: res.data.title, content: res.data.content });
        if (res.data.imageUrl) setImagePreview(`http://localhost:3000${res.data.imageUrl}`);
      });
    }
  }, [id]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('content', values.content);
      if (imageFile) formData.append('image', imageFile);

      if (isEdit) {
        await updatePost(Number(id), formData);
        notifications.show({ message: 'Post updated!', color: 'green' });
        navigate(`/posts/${id}`);
      } else {
        const res = await createPost(formData);
        notifications.show({ message: 'Post published!', color: 'green' });
        navigate(`/posts/${res.data.id}`);
      }
    } catch (err: any) {
      notifications.show({
        message: err.response?.data?.message || 'Something went wrong',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-container max-w-2xl mx-auto relative">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink-100/30 to-transparent blur-2xl opacity-40"></div>

      <div className="mb-10 border-b border-ink-200 pb-6">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-ink-900 mb-2">
          {isEdit ? 'Edit Post' : 'Write a post'}
        </h1>
        <p className="text-sm text-ink-400 font-body">
          {isEdit ? 'Update your post below.' : 'Share something worth reading.'}
        </p>
      </div>

      <div className="bg-white/80 backdrop-blur-md border border-ink-200 rounded-xl p-8 shadow-md hover:shadow-lg transition-all animate-fade-up">
        <form onSubmit={form.onSubmit(handleSubmit)} className="flex flex-col gap-6">

          <TextInput
            label="Title"
            placeholder="Give your post a compelling title…"
            {...form.getInputProps('title')}
          />

          <Textarea
            label="Content"
            placeholder="Write your story here…"
            minRows={14}
            autosize
            {...form.getInputProps('content')}
            styles={{ input: { lineHeight: '1.9', fontFamily: 'DM Sans, sans-serif', padding: '14px' } }}
          />

          {/* Image upload */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-ink-700">
              Cover Image <span className="text-ink-400 font-normal">(optional)</span>
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-ink-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-ink-100 file:text-ink-700 hover:file:bg-ink-200 cursor-pointer"
            />
            {imagePreview && (
              <div className="relative mt-2">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-lg border border-ink-200"
                />
                <button
                  type="button"
                  onClick={() => { setImageFile(null); setImagePreview(null); }}
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white text-red-500 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold shadow"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-4">
            <p className="text-xs text-ink-400 font-body hidden sm:block">
              Tip: Keep your content clear and engaging ✨
            </p>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => navigate(-1)} className="btn-ghost">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Saving...
                  </>
                ) : isEdit ? 'Save changes' : 'Publish post'}
              </button>
            </div>
          </div>

        </form>
      </div>
    </main>
  );
}