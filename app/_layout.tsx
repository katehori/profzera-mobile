import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as ReduxProvider } from 'react-redux';
import { store } from '@/store/store';
import { theme } from '@/theme/theme';
import { AuthProvider } from "@/context/AuthContext";

export default function RootLayout() {

  return (
    <ReduxProvider store={store}>
      <AuthProvider>
        <PaperProvider theme={theme}>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: {
                backgroundColor: theme.colors.primary,
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
                fontSize: 18,
              },
              contentStyle: {
                backgroundColor: '#f5f5f5',
              },
              headerShown: false,
            }}
          >
            <Stack.Screen
              name="posts"
              options={{
                title: 'Publicações',
              }}
            />
            <Stack.Screen
              name="posts/details"
              options={{
                title: 'Detalhes',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="posts/create"
              options={{
                title: 'Nova publicação',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="posts/edit"
              options={{
                title: 'Editar publicação',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="users/login"
              options={{
                title: 'Login',
                presentation: 'modal'
              }}
            />
            <Stack.Screen
              name="users"
              options={{
                title: 'Usuários',
              }}
            />
            <Stack.Screen
              name="users/details"
              options={{
                title: 'Detalhes',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="users/create"
              options={{
                title: 'Novo usuário',
                presentation: 'modal',
              }}
            />
          </Stack>
        </PaperProvider>
      </AuthProvider>
    </ReduxProvider>
  );
}