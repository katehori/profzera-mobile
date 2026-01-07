import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { CreatePostData, Post, PostsState, UpdatePostData } from '../../types/posts';

const initialState: PostsState = {
  posts: [],
  loading: false,
  error: null,
  searchResults: [],
  isSearching: false,
  searchTerm: '',
};

export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8080/api/posts');
      return response.data;
    } catch {
      return rejectWithValue('Falha ao carregar as publicações.');
    }
  }
);

export const searchPosts = createAsyncThunk(
  'posts/searchPosts',
  async (searchTerm: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/posts/search?term=${encodeURIComponent(searchTerm)}`);
      return response.data;
    } catch {
      return rejectWithValue('Falha ao buscar publicações.');
    }
  }
);

export const createPost = createAsyncThunk(
  'posts/createPost',
  async (postData: CreatePostData, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8080/api/posts', postData);
      return response.data;
    } catch {
      return rejectWithValue('Falha ao criar publicação.');
    }
  }
);

export const updatePost = createAsyncThunk(
  'posts/updatePost',
  async (postData: UpdatePostData, { rejectWithValue }) => {
    try {
      const response = await axios.put(`http://localhost:8080/api/posts/${postData.id}`, postData);
      return response.data;
    } catch {
      return rejectWithValue('Falha ao atualizar publicação.');
    }
  }
);

export const deletePost = createAsyncThunk(
  'posts/deletePost',
  async (postId: number, { rejectWithValue }) => {
    try {
      await axios.delete(`http://localhost:8080/api/posts/${postId}`);
      
      return postId;
    } catch {
      return rejectWithValue('Falha ao excluir publicação.');
    }
  }
);

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSearch: (state) => {
      state.searchResults = [];
      state.isSearching = false;
      state.searchTerm = '';
    },
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
      if (!action.payload.trim()) {
        state.isSearching = false;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch Posts
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action: PayloadAction<Post[]>) => {
        state.loading = false;
        state.posts = action.payload;
        state.searchResults = [];
        state.isSearching = false;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Search Posts
    builder
      .addCase(searchPosts.pending, (state) => {
        state.isSearching = true;
        state.error = null;
      })
      .addCase(searchPosts.fulfilled, (state, action: PayloadAction<Post[]>) => {
        state.isSearching = false;
        state.searchResults = action.payload;
      })
      .addCase(searchPosts.rejected, (state, action) => {
        state.isSearching = false;
        state.error = action.payload as string;
      });

    // Create Post
    builder
      .addCase(createPost.pending, (state) => {
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state, action: PayloadAction<Post>) => {
        state.posts.unshift(action.payload);
      })
      .addCase(createPost.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Update Post
    builder
      .addCase(updatePost.pending, (state) => {
        state.error = null;
      })
      .addCase(updatePost.fulfilled, (state, action: PayloadAction<Post>) => {
        const index = state.posts.findIndex(post => post.id === action.payload.id);
        if (index !== -1) {
          state.posts[index] = { ...state.posts[index], ...action.payload };
        }
        // Atualizar também nos resultados de busca se estiver presente
        const searchIndex = state.searchResults.findIndex(post => post.id === action.payload.id);
        if (searchIndex !== -1) {
          state.searchResults[searchIndex] = { ...state.searchResults[searchIndex], ...action.payload };
        }
      })
      .addCase(updatePost.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Delete Post
    builder
      .addCase(deletePost.pending, (state) => {
        state.error = null;
      })
      .addCase(deletePost.fulfilled, (state, action: PayloadAction<number>) => {
        const postId = action.payload;
        state.posts = state.posts.filter(post => post.id !== postId);
        state.searchResults = state.searchResults.filter(post => post.id !== postId);
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearSearch, setSearchTerm } = postsSlice.actions;
export default postsSlice.reducer;