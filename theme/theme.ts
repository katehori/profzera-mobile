import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#004aad',
    accent: '#38b6ff',
    background: '#f5f5f5',
    surface: '#ffffff',
    text: '#000000',
    disabled: '#cccccc',
    placeholder: '#666666',
    error: '#d32f2f',
  },
  roundness: 8,
};