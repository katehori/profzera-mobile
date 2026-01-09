import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import {
  Appbar,
  Button,
  HelperText,
  Snackbar,
  TextInput,
  Title,
} from 'react-native-paper';
import { useDispatch } from 'react-redux';
import { createUser } from '@/store/slices/usersSlice';
import { AppDispatch } from '@/store/store';
import { useAuth } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";

export default function CreateUserScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { authorizedUser } = useAuth();

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const handleSubmit = async () => {
    if (!username.trim() || !password.trim()) {
      setSnackbarMessage('Preencha todos os campos obrigatórios.');
      setSnackbarVisible(true);
      return;
    }

    setLoading(true);
    try {
      await dispatch(createUser({
        username,
        password,
        type: parseInt(authorizedUser!.userType),
      })).unwrap();

      setSnackbarMessage('Usuário criado com sucesso!');
      setSnackbarVisible(true);
      
      setTimeout(() => {
        router.back();
      }, 1500);
    } catch {
      setSnackbarMessage('Erro ao criar usuário. Tente novamente.');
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
        <Appbar.Content title="Novo Usuário" />
        <Appbar.Action 
          icon="check" 
          onPress={handleSubmit} 
          disabled={!isFormValid || loading}
        />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Title style={styles.title}>Criar Novo Usuário</Title>
        
        <TextInput
          label="Nome de Usuário *"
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
          Criar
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
  textArea: {
    height: 200,
    textAlignVertical: 'top',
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