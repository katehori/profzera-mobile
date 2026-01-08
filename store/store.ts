import postsReducer from '@/store/slices/postsSlice';
import usersReducer from '@/store/slices/usersSlice';
import userAuthorizationReducer from "@/store/slices/userAuthorizationSlice";
import { configureStore } from '@reduxjs/toolkit';

export const store = configureStore({
  reducer: {
    posts: postsReducer,
    users: usersReducer,
    userAuthorization: userAuthorizationReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;