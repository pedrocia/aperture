export interface User { id: string; name: string; username: string; email: string; avatarUrl?: string; bio?: string; location?: string; createdAt: string; }
export interface AuthResponse { token: string; user: User; }
export interface EXIFData { make?: string; model?: string; lensModel?: string; fNumber?: number; iso?: number; exposureTime?: number; focalLength?: number; dateTimeOriginal?: string; whiteBalance?: string; flash?: string; }
export interface PostAuthor { id: string; name: string; username: string; avatarUrl?: string; }
export interface Post { id: string; author: PostAuthor; imageUrl: string; imageName: string; caption: string; categories: string[]; exifData?: EXIFData; likesCount: number; commentsCount: number; likedByMe: boolean; createdAt: string; updatedAt: string; }
export interface PageResponse<T> { content: T[]; number: number; size: number; totalElements: number; totalPages: number; last: boolean; }
export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatarUrl: string | null;
  content: string;
  createdAt: string;
}

export interface CreateCommentRequest {
  content: string;
}