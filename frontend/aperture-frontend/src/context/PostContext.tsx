import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { EXIFData, PageResponse, Post } from '../types';
import { api } from '../services/api';

interface CreatePostData {
  image: File;
  caption: string;
  categories: string[];
  exifData?: EXIFData;
}

interface PostContextType {
  posts: Post[];
  loading: boolean;
  loadFeed: () => Promise<void>;
  createPost: (data: CreatePostData) => Promise<Post>;
  loadUserPosts: (username: string) => Promise<Post[]>;
  getPostById: (id: string) => Promise<Post>;
  toggleLike: (postId: string) => Promise<Post>;
}

const PostContext = createContext<PostContextType | undefined>(undefined);

export function PostProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  const loadFeed = async () => {
    setLoading(true);

    try {
      const page = await api.get<PageResponse<Post>>('/feed?size=30');
      setPosts(page.content);
    } finally {
      setLoading(false);
    }
  };

  const createPost = async (data: CreatePostData) => {
    const form = new FormData();
    form.append('image', data.image);
    form.append('caption', data.caption);
    form.append('categories', data.categories.join(','));

    if (data.exifData) {
      form.append('exif', JSON.stringify(data.exifData));
    }

    const post = await api.post<Post>('/posts', form);
    setPosts((current) => [post, ...current]);
    return post;
  };

  const loadUserPosts = async (username: string) => {
    const page = await api.get<PageResponse<Post>>(
      `/users/${username}/posts?size=60`,
    );

    return page.content;
  };

  const getPostById = (id: string) => api.get<Post>(`/posts/${id}`);

  const toggleLike = async (postId: string): Promise<Post> => {
    const currentPost = posts.find((post) => post.id === postId);

    if (!currentPost) {
      const loadedPost = await getPostById(postId);
      const shouldUnlike = loadedPost.likedByMe;

      if (shouldUnlike) {
        await api.delete<void>(`/posts/${postId}/like`);
      } else {
        await api.post<void>(`/posts/${postId}/like`);
      }

      return {
        ...loadedPost,
        likedByMe: !shouldUnlike,
        likesCount: Math.max(
          0,
          loadedPost.likesCount + (shouldUnlike ? -1 : 1),
        ),
      };
    }

    const updatedPost: Post = {
      ...currentPost,
      likedByMe: !currentPost.likedByMe,
      likesCount: Math.max(
        0,
        currentPost.likesCount + (currentPost.likedByMe ? -1 : 1),
      ),
    };

    setPosts((current) =>
      current.map((post) => (post.id === postId ? updatedPost : post)),
    );

    try {
      if (currentPost.likedByMe) {
        await api.delete<void>(`/posts/${postId}/like`);
      } else {
        await api.post<void>(`/posts/${postId}/like`);
      }

      return updatedPost;
    } catch (error) {
      setPosts((current) =>
        current.map((post) => (post.id === postId ? currentPost : post)),
      );

      throw error;
    }
  };

  return (
    <PostContext.Provider
      value={{
        posts,
        loading,
        loadFeed,
        createPost,
        loadUserPosts,
        getPostById,
        toggleLike,
      }}
    >
      {children}
    </PostContext.Provider>
  );
}

export function usePosts() {
  const context = useContext(PostContext);

  if (!context) {
    throw new Error('usePosts must be used within PostProvider');
  }

  return context;
}
