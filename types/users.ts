export interface User {
  id: number;
  username: string;
  type: number;
}

export interface CreateUserData {
  username: string;
  password: string;
  type: number;
}

export interface UpdateUserData {
  password: string;
}

export interface UsersState {
  users: User[];
  loading: boolean;
  error: string | null;
}

export interface LoginData {
  username: string;
  password: string;
}

export interface AuthorizedUser {
  userId: number;
  username: string;
  userType: number;
}

export interface UserAuthorizationState {
  user: User | null;
  loading: boolean;
  error: string | null;
}