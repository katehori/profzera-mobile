import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { mockPosts } from '../../services/mockPosts';
import { CreatePostData, Post, PostsState, UpdatePostData } from '../../types/posts';

const initialState: PostsState = {
  posts: [],
  loading: false,
  error: null,
};

// Gerar ID único para novos posts
const generateId = () => Math.floor(Math.random() * 10000) + 1000;

// Async thunk para buscar posts
export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async (_, { rejectWithValue }) => {
    try {
      // Para API real:
      // const response = await axios.get('https://jsonplaceholder.typicode.com/posts');
      // return response.data;
      
      // Para dados mockados:
      await new Promise(resolve => setTimeout(resolve, 800));
      return mockPosts.map(post => ({
        ...post,
        createdAt: new Date().toISOString(),
      }));
    } catch {
      return rejectWithValue('Falha ao carregar as publicações.');
    }
  }
);

// Async thunk para criar post
export const createPost = createAsyncThunk(
  'posts/createPost',
  async (postData: CreatePostData, { rejectWithValue }) => {
    try {
      // Para API real:
      // const response = await axios.post('https://jsonplaceholder.typicode.com/posts', postData);
      // return response.data;
      
      // Simulação de API
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newPost: Post = {
        id: generateId(),
        userId: postData.userId,
        title: postData.title,
        body: postData.body,
        createdAt: new Date().toISOString(),
      };
      
      return newPost;
    } catch {
      return rejectWithValue('Falha ao criar publicação.');
    }
  }
);

// Async thunk para atualizar post
export const updatePost = createAsyncThunk(
  'posts/updatePost',
  async (postData: UpdatePostData, { rejectWithValue }) => {
    try {
      // Para API real:
      // const response = await axios.put(`https://jsonplaceholder.typicode.com/posts/${postData.id}`, postData);
      // return response.data;
      
      // Simulação de API
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        id: postData.id,
        title: postData.title,
        body: postData.body,
        userId: 1, // Mock
        createdAt: new Date().toISOString(),
      };
    } catch {
      return rejectWithValue('Falha ao atualizar publicação.');
    }
  }
);

// Async thunk para excluir post
export const deletePost = createAsyncThunk(
  'posts/deletePost',
  async (postId: number, { rejectWithValue }) => {
    try {
      // Para API real:
      // await axios.delete(`https://jsonplaceholder.typicode.com/posts/${postId}`);
      
      // Simulação de API
      await new Promise(resolve => setTimeout(resolve, 300));
      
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
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        // Fallback para dados mockados
        state.posts = mockPosts;
      });

    // Create Post
    builder
      .addCase(createPost.pending, (state) => {
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state, action: PayloadAction<Post>) => {
        state.posts.unshift(action.payload); // Adiciona no início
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
        state.posts = state.posts.filter(post => post.id !== action.payload);
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = postsSlice.actions;
export default postsSlice.reducer;