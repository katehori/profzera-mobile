import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import {
  Appbar,
  Button,
  HelperText,
  Snackbar,
  TextInput,
  Title
} from 'react-native-paper';
import { useAuth } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";

export default function LoginScreen() {
  const router = useRouter();

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const { signIn } = useAuth();

  const handleSubmit = async () => {
    if (!username.trim() || !password.trim()) {
      setSnackbarMessage('Preencha todos os campos obrigatórios.');
      setSnackbarVisible(true);
      return;
    }

    setLoading(true);
    try {
      const user = await signIn(username, password)

      if (user) {
        setSnackbarMessage(`Usuário ${user?.username} logado com sucesso!`);
        setSnackbarVisible(true);

        setTimeout(() => {
          router.dismissTo('posts')
        }, 1500);
      }
    } catch {
      setSnackbarMessage('Erro ao logar com as credenciais informadas. Tente novamente.');
      setSnackbarVisible(true);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = username.length > 0 && password.length > 0;

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Login" />
        <Appbar.Action
          icon="check"
          onPress={handleSubmit}
          disabled={!isFormValid || loading}
        />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Title style={styles.title}>Login</Title>

        <TextInput
          label="Nome de Usuario *"
          value={username}
          onChangeText={setUsername}
          style={styles.input}
          mode="outlined"
          error={username.length === 0}
          disabled={loading}
        />
        <HelperText type="error" visible={username.length === 0}>
          Nome de Usuário é obrigatório
        </HelperText>

        <View style={styles.inputContainer}>
          <TextInput
            label="Senha *"
            value={password}
            secureTextEntry={!isPasswordVisible}
            onChangeText={setPassword}
            style={styles.input && { flex: 1 }}
            mode="outlined"
            error={password.length === 0}
            disabled={loading}
          />
          <TouchableOpacity
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            style={styles.viewHideButton}
          >
            <Ionicons
            name={isPasswordVisible ? "eye-off" : "eye"}
            size={24}
            color="gray"
            />
          </TouchableOpacity>
        </View>
        <HelperText type="error" visible={password.length === 0}>
          Senha é obrigatório
        </HelperText>

        <Button
          mode="contained"
          onPress={handleSubmit}
          style={styles.submitButton}
          disabled={!isFormValid || loading}
          loading={loading}
          icon="check"
        >
          Entrar
        </Button>
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        action={{
          label: 'OK',
          onPress: () => setSnackbarVisible(false),
        }}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    padding: 16,
  },
  title: {
    marginBottom: 24,
    textAlign: 'center',
    fontSize: 20,
  },
  input: {
    marginBottom: 8,
  },
  submitButton: {
    marginTop: 24,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
  },
  viewHideButton: {
    padding: 5,
  },
});