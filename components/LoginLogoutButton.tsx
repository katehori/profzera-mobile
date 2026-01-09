import { useAuth } from "@/context/AuthContext"
import { Appbar } from "react-native-paper";
import React from "react";
import { useRouter } from "expo-router";

export const LoginLogoutButton = () => {
  const { signOut, authorizedUser } = useAuth();
  const isUserLoggedIn = authorizedUser != null;

  const router = useRouter();

  const handleLogin = () => {
    router.push('users/login');
  };

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <>
      {isUserLoggedIn ?
          <Appbar.Action
            icon="logout"
            animated={false}
            onPress={handleLogout}
          /> :
          <Appbar.Action
            icon="login"
            animated={false}
            onPress={handleLogin}
          />
      }
    </>
  )
}