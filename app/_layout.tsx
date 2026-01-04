import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as ReduxProvider } from 'react-redux';
import { store } from '../store/store';
import { theme } from '../theme/theme';

export default function RootLayout() {
  return (
    <ReduxProvider store={store}>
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
          }}
        >
          <Stack.Screen 
            name="index" 
            options={{
              title: 'Publicações',
              headerShown: true,
            }}
          />
          <Stack.Screen 
            name="view" 
            options={{
              title: 'Detalhes',
              presentation: 'modal',
            }}
          />
          <Stack.Screen 
            name="create" 
            options={{
              title: 'Nova Publicação',
              presentation: 'modal',
            }}
          />
          <Stack.Screen 
            name="edit" 
            options={{
              title: 'Editar Publicação',
              presentation: 'modal',
            }}
          />
        </Stack>
      </PaperProvider>
    </ReduxProvider>
  );
}