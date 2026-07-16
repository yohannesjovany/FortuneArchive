import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

export interface PostImage {
  id: number;
  post_id: number;
  image_url: string;
}

export interface Post {
  id: number;
  title: string;
  author: string;
  content: string;
  category: string;
  source_file: string;
  created_at: string;
  updated_at: string;
  images: PostImage[];
}

export interface PaginatedPosts {
  data: Post[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface Category {
  name: string;
  count: number;
}

export const fetchPosts = (params: {
  page?: number;
  per_page?: number;
  search?: string;
  category?: string;
}) => api.get<PaginatedPosts>('/posts', { params }).then((r) => r.data);

export const fetchPost = (id: number) =>
  api.get<Post>(`/posts/${id}`).then((r) => r.data);

export const fetchCategories = () =>
  api.get<Category[]>('/categories').then((r) => r.data);

export const searchPosts = (q: string, page = 1, per_page = 15) =>
  api.get<PaginatedPosts>('/search', { params: { q, page, per_page } }).then((r) => r.data);
