export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
  createdAt?: string;
}

export interface CreatePostData {
  title: string;
  body: string;
  userId: number;
}

export interface UpdatePostData {
  id: number;
  title?: string;
  body?: string;
}

export interface PostsState {
  posts: Post[];
  loading: boolean;
  error: string | null;
}