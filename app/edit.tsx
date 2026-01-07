import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Button,
  HelperText,
  IconButton,
  Modal,
  Paragraph,
  Snackbar,
  TextInput,
  Title
} from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import { deletePost, updatePost } from '../store/slices/postsSlice';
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
  
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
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

    setIsSaving(true);
    try {
      await dispatch(updatePost({
        id: parseInt(postId || '0'),
        title,
        content,
      })).unwrap();

      setSnackbarMessage('Publicação atualizada com sucesso!');
      setSnackbarVisible(true);
      
      setTimeout(() => {
        router.back();
      }, 1500);
    } catch (error: any) {
      console.error('Erro ao atualizar publicação:', error);
      setSnackbarMessage('Erro ao atualizar publicação. Tente novamente.');
      setSnackbarVisible(true);
    } finally {
      setIsSaving(false);
    }
  };

  const showDeleteConfirmation = () => {
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      console.log('Iniciando exclusão do post ID:', postId);
      
      await dispatch(deletePost(parseInt(postId || '0'))).unwrap();
      
      setSnackbarMessage('Publicação excluída com sucesso!');
      setSnackbarVisible(true);
      
      router.back();
      
    } catch (error: any) {
      console.error('Erro ao excluir publicação:', error);
      
      setSnackbarMessage(error.message || 'Erro ao excluir publicação. Tente novamente.');
      setSnackbarVisible(true);
      setDeleteModalVisible(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const isFormValid = title.length > 0 && content.length > 0;

  if (loading && !title) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#38b6ff" />
        <Title style={styles.loadingText}>Carregando publicação...</Title>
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
          onPress={showDeleteConfirmation}
          color="#d32f2f"
          disabled={isSaving || isDeleting}
        />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Title style={styles.title}>Editar Publicação</Title>
        
        {isDeleting && (
          <View style={styles.deletingOverlay}>
            <ActivityIndicator size="large" color="#d32f2f" />
            <Title style={styles.deletingText}>Excluindo publicação...</Title>
          </View>
        )}
        
        <TextInput
          label="Título *"
          value={title}
          onChangeText={setTitle}
          style={styles.input}
          mode="outlined"
          error={title.length === 0}
          disabled={isSaving || isDeleting}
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
          disabled={isSaving || isDeleting}
        />
        <HelperText type="error" visible={content.length === 0}>
          Conteúdo é obrigatório
        </HelperText>

        <View style={styles.buttonContainer}>
          <Button
            mode="text"
            onPress={() => router.back()}
            style={[styles.button]}
            disabled={isSaving || isDeleting}
          >
            Cancelar
          </Button>
          <Button
            mode="contained"
            onPress={handleSubmit}
            style={styles.button}
            disabled={!isFormValid || isSaving || isDeleting}
            loading={isSaving}
            icon="check"
          >
            Salvar alterações
          </Button>
        </View>
      </ScrollView>

      <Modal
        visible={deleteModalVisible}
        onDismiss={() => !isDeleting && setDeleteModalVisible(false)}
        contentContainerStyle={styles.modalContainer}
        dismissable={!isDeleting}
      >
        <View style={styles.modalContent}>
          <IconButton 
            icon="alert-circle-outline" 
            size={48} 
            iconColor="#d32f2f"
            style={styles.modalIcon}
          />
          <Title style={styles.modalTitle}>Excluir Publicação</Title>
          <Paragraph style={styles.modalText}>
            Tem certeza que deseja excluir a publicação {title}?
            Esta ação não pode ser desfeita.
          </Paragraph>
          
          {isDeleting ? (
            <View style={styles.deletingModalContainer}>
              <ActivityIndicator size="large" color="#d32f2f" />
              <Paragraph style={styles.deletingModalText}>
                Excluindo publicação...
              </Paragraph>
            </View>
          ) : (
            <View style={styles.modalButtons}>
              <Button
                mode="text"
                onPress={() => setDeleteModalVisible(false)}
                style={styles.modalButton}
                contentStyle={styles.modalButtonContent}
                disabled={isDeleting}
              >
                Cancelar
              </Button>
              <Button
                mode="contained"
                onPress={confirmDelete}
                style={[styles.modalButton, styles.deleteButton]}
                contentStyle={styles.modalButtonContent}
                textColor="#fff"
                disabled={isDeleting}
              >
                Excluir
              </Button>
            </View>
          )}
        </View>
      </Modal>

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
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  scrollContent: {
    padding: 16,
    flexGrow: 1,
  },
  title: {
    marginBottom: 24,
    textAlign: 'center',
    fontSize: 20,
  },
  input: {
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  textArea: {
    minHeight: 200,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 32,
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
  },
  deletingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: 20,
  },
  deletingText: {
    marginTop: 16,
    color: '#d32f2f',
    fontSize: 18,
    textAlign: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 16,
    padding: 0,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalContent: {
    padding: 24,
    alignItems: 'center',
  },
  modalIcon: {
    marginBottom: 8,
    marginTop: -8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#d32f2f',
    textAlign: 'center',
  },
  modalText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 8,
    height: 48,
  },
  modalButtonContent: {
    height: 48,
  },
  deleteButton: {
    backgroundColor: '#d32f2f',
  },
  deletingModalContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  deletingModalText: {
    marginTop: 12,
    color: '#d32f2f',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});