export interface Post {
  id: number;
  title: string;
  content: string;
  userId?: number;
  username?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePostData {
  title: string;
  content: string;
  userId?: string;
}

export interface UpdatePostData {
  id: number;
  title: string;
  content: string;
}

export interface PostsState {
  posts: Post[];
  loading: boolean;
  error: string | null;
  searchResults: Post[];
  isSearching: boolean;
  searchTerm: string;
}