import { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { AuthorizedUser, User } from "@/types/users";
import { login } from "@/store/slices/userAuthorizationSlice";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import { deleteFromStorage, getFromStorage, saveToStorage } from "@/utils/storage";

interface AuthContextType {
  authorizedUser: AuthorizedUser | null;
  isUserLoading: boolean;
  signIn: (username: string, password: string) => Promise<AuthorizedUser | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  authorizedUser: null,
  isUserLoading: true,
  signIn: async () => null,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children } : { children: ReactNode }) => {
  const dispatch = useDispatch<AppDispatch>();
  const [authorizedUser, setAuthorizedUser] = useState<AuthorizedUser | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getFromStorage('username'),
      getFromStorage('userId'),
      getFromStorage('userType'),
    ]).then((args) => {
      const username = args[0] || '';
      const userId = args[1] || '';
      const userType = args[2] || '';

      setAuthorizedUser({ username,  userId,  userType });
      setIsUserLoading(false);
    });
  }, []);

  const signIn = async (username: string, password: string) => {
    const loginResponseUser = await dispatch(login({
      username,
      password,
    })).unwrap() as User;

    const userId = String(loginResponseUser.id);
    const userType = String(loginResponseUser.type);

    const authorizedUser = { username,  userId,  userType };
    setAuthorizedUser(authorizedUser);
    await saveToStorage('username', username);
    await saveToStorage('userId', userId);
    await saveToStorage('userType', userType);
    return authorizedUser;
  };

  const signOut = async () => {
    setAuthorizedUser(null);
    await deleteFromStorage('username');
    await deleteFromStorage('userId');
    await deleteFromStorage('userType');
  };

  const value = {
    authorizedUser,
    isUserLoading,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};