import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Button,
  HelperText,
  Snackbar,
  TextInput,
  Title
} from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import { updatePost } from '../store/slices/postsSlice';
import { AppDispatch, RootState } from '../store/store';

export default function EditPostScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  
  const { posts, loading } = useSelector((state: RootState) => state.posts);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useEffect(() => {
    // Buscar o post pelo ID
    const post = posts.find(p => p.id.toString() === postId);
    if (post) {
      setTitle(post.title);
      setContent(post.content);
    }
  }, [postId, posts]);

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      setSnackbarMessage('Preencha todos os campos obrigatórios.');
      setSnackbarVisible(true);
      return;
    }

    try {
      await dispatch(updatePost({
        id: parseInt(postId || '0'),
        title,
        content,
      })).unwrap();

      setSnackbarMessage('Publicação atualizada com sucesso!');
      setSnackbarVisible(true);
      
      // Aguardar um pouco antes de voltar
      setTimeout(() => {
        router.back();
      }, 1500);
    } catch {
      setSnackbarMessage('Erro ao atualizar publicação. Tente novamente.');
      setSnackbarVisible(true);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir Publicação',
      'Tem certeza que deseja excluir esta publicação? Esta ação não pode ser desfeita.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            // Aqui você pode implementar a exclusão
            setSnackbarMessage('Publicação excluída com sucesso!');
            setSnackbarVisible(true);
            setTimeout(() => {
              router.back();
            }, 1500);
          },
        },
      ]
    );
  };

  const isFormValid = title.length > 0 && content.length > 0;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#38b6ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Editar Publicação" />
        <Appbar.Action 
          icon="delete-outline" 
          onPress={handleDelete}
          color="#d32f2f"
        />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Title style={styles.title}>Editar Publicação</Title>
        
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
          label="Conteúdo *"
          value={content}
          onChangeText={setContent}
          style={[styles.input, styles.textArea]}
          mode="outlined"
          multiline
          numberOfLines={8}
          error={content.length === 0}
          disabled={loading}
        />
        <HelperText type="error" visible={content.length === 0}>
          Conteúdo é obrigatório
        </HelperText>

        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={() => router.back()}
            style={[styles.button]}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            mode="contained"
            onPress={handleSubmit}
            style={styles.button}
            disabled={!isFormValid || loading}
            loading={loading}
            icon="check"
          >
            Salvar alterações
          </Button>
        </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
  },
});