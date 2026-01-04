export interface Post {
  id: number;
  userId: number;
  title: string;
  content: string;
}

export interface CreatePostData {
  title: string;
  content: string;
  userId: number;
}

export interface UpdatePostData {
  id: number;
  title?: string;
  content?: string;
}

export interface PostsState {
  posts: Post[];
  loading: boolean;
  error: string | null;
}