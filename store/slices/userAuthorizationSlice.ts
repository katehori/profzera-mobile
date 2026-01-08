import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { UserAuthorizationState, loginData, User } from "@/types/users";

const initialState: UserAuthorizationState = {
  user: null,
  loading: false,
  error: null,
}

export const login = createAsyncThunk(
  'users/login',
  async (loginData: loginData, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8080/api/users/login', loginData);
      return response.data;
    } catch {
      return rejectWithValue('Falha ao realizar login.');
    }
  }
);

const userAuthorizationSlice = createSlice({
  name: 'login',
  initialState: initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // User login
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const authorizationInitialState = initialState;
export const { clearError } = userAuthorizationSlice.actions;
export default userAuthorizationSlice.reducer;