import { useAuth } from "@/context/AuthContext";
import { createPost } from '@/store/slices/postsSlice';
import { AppDispatch } from '@/store/store';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Appbar,
  Button,
  HelperText,
  Snackbar,
  TextInput,
  Title
} from 'react-native-paper';
import { useDispatch } from 'react-redux';

export default function CreatePostScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { authorizedUser } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [author, setAuthor] = useState(authorizedUser?.username);
  const [loading, setLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      setSnackbarMessage('Preencha todos os campos obrigatórios.');
      setSnackbarVisible(true);
      return;
    }

    setLoading(true);
    try {
      await dispatch(createPost({
        title,
        content: description,
        userId: authorizedUser?.userId,
      })).unwrap();

      setSnackbarMessage('Publicação criada com sucesso!');
      setSnackbarVisible(true);
      
      setTimeout(() => {
        router.prefetch("/posts");
        router.back();
      }, 1500);
    } catch {
      setSnackbarMessage('Erro ao criar publicação. Tente novamente.');
      setSnackbarVisible(true);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = title.length > 0 && description.length > 0;

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Nova Publicação" />
        <Appbar.Action 
          icon="check" 
          onPress={handleSubmit} 
          disabled={!isFormValid || loading}
        />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Title style={styles.title}>Criar Nova Publicação</Title>
        
        <TextInput
          label="Título *"
          value={title}
          onChangeText={setTitle}
          style={styles.input}
          mode="outlined"
          error={title.length === 0}
          disabled={loading}
        />
        <HelperText type="error" visible={title.length === 0}>
          Título é obrigatório
        </HelperText>

        <TextInput
          label="Autor"
          value={author}
          onChangeText={setAuthor}
          style={styles.input}
          mode="outlined"
          disabled
        />

        <TextInput
          label="Conteúdo *"
          value={description}
          onChangeText={setDescription}
          style={[styles.input, styles.textArea]}
          mode="outlined"
          multiline
          numberOfLines={8}
          error={description.length === 0}
          disabled={loading}
        />
        <HelperText type="error" visible={description.length === 0}>
          Conteúdo é obrigatório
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
});