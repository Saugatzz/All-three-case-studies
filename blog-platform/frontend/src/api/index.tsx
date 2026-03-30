import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.API_URL || 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const register = (data: { username: string; email: string; password: string }) =>
  api.post('/auth/register', data);

export const login = (data: { email: string; password: string }) =>
  api.post('/auth/login', data);

export const getPosts = (page = 1, limit = 6, search = '') =>
  api.get('/posts', { params: { page, limit, search } });

export const getPost = (id: number) => api.get(`/posts/${id}`);

export const createPost = (data: FormData) =>
  api.post('/posts', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const updatePost = (id: number, data: FormData) =>
  api.put(`/posts/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deletePost = (id: number) => api.delete(`/posts/${id}`);

export const getComments = (postId: number, page = 1) =>
  api.get(`/comments/post/${postId}`, { params: { page } });

export const createComment = (postId: number, data: { content: string }) =>
  api.post(`/comments/post/${postId}`, data);

export const deleteComment = (id: number) => api.delete(`/comments/${id}`);

export const userApi = {
  getAll: () => api.get('/users'),
};

export default api;