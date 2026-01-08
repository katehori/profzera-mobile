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

export interface UsersState {
  users: User[];
  loading: boolean;
  error: string | null;
  searchResults: User[];
  isSearching: boolean;
}

export interface loginData {
  username: string;
  password: string;
}

export interface AuthorizedUser {
  userId: string;
  username: string;
  userType: string;
}

export interface UserAuthorizationState {
  user: User | null;
  loading: boolean;
  error: string | null;
}