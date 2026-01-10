import { deletePost, fetchPosts } from '@/store/slices/postsSlice';
import { AppDispatch, RootState } from '@/store/store';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Divider,
  IconButton,
  Modal,
  Paragraph,
  Snackbar,
  Text,
  Title,
} from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import { useAuth } from "@/context/AuthContext";

export default function PostDetailScreen() {
  const { authorizedUser } = useAuth();

  const { postId } = useLocalSearchParams<{ postId: string }>();

  const router = useRouter();

  const dispatch = useDispatch<AppDispatch>();
  
  const posts = useSelector((state: RootState) => state.posts.posts);
  const postsLoading = useSelector((state: RootState) => state.posts.loading);
  const postsError = useSelector((state: RootState) => state.posts.error);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const postIdNumber = parseInt(postId || '0');
  const post = posts.find(p => p.id === postIdNumber);

  const loadPosts = async () => {
    try {
      await dispatch(fetchPosts()).unwrap();
    } catch {
      setError('Falha ao carregar as publicações');
      setSnackbarMessage('Erro ao carregar o post. Tente novamente.');
      setSnackbarVisible(true);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      if (!post) {
        await loadPosts();
      }
      setLoading(false);
    };
    
    loadData();
  }, [postId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPosts();
    setRefreshing(false);
  };

  const handleRetry = async () => {
    setLoading(true);
    setError(null);
    await loadPosts();
    setLoading(false);
  };

  const handleEdit = () => {
    if (!post) return;
    
    router.push({
      pathname: 'posts/edit',
      params: { 
        postId: postId.toString(),
        postTitle: post.title,
        postContent: post.content,
        postAuthor: post.username || ''
      }
    });
  };

  const showDeleteConfirmation = () => {
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await dispatch(deletePost(postIdNumber)).unwrap();
      
      setSnackbarMessage('Publicação excluída com sucesso!');
      setSnackbarVisible(true);
      
      router.back();
      
    } catch (error: any) {
      setSnackbarMessage(error.message || 'Erro ao excluir publicação. Tente novamente.');
      setSnackbarVisible(true);
      setDeleteModalVisible(false);
    } finally {
      setIsDeleting(false);
    }
  };

  if ((loading && !post) || postsLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#38b6ff" />
        <Text style={styles.loadingText}>Carregando publicação...</Text>
      </View>
    );
  }

  if (error || postsError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Erro ao carregar publicação</Text>
        <Text style={styles.errorMessage}>{error || postsError}</Text>
        <Button 
          mode="contained" 
          onPress={handleRetry}
          style={styles.retryButton}
        >
          Tentar Novamente
        </Button>
        <Button 
          mode="outlined" 
          onPress={() => router.back()}
          style={[styles.retryButton, { marginTop: 8 }]}
        >
          Voltar
        </Button>
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Publicação não encontrada</Text>
        <Text style={styles.errorMessage}>
          A publicação com ID {postId} não existe ou foi removida.
        </Text>
        <Button 
          mode="contained" 
          onPress={handleRetry}
          style={styles.retryButton}
        >
          Tentar Novamente
        </Button>
        <Button 
          mode="outlined" 
          onPress={() => router.back()}
          style={[styles.retryButton, { marginTop: 8 }]}
        >
          Voltar para a lista
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Detalhes" />

        {(authorizedUser?.userType === 0 || authorizedUser?.userType === 1) &&
          <Appbar.Action 
            icon="pencil-outline" 
            onPress={handleEdit}
            color="#004aad"
            disabled={isDeleting}
          />
        }

        {authorizedUser?.userType === 0 &&
          <Appbar.Action 
            icon="delete-outline" 
            onPress={showDeleteConfirmation}
            color="#d32f2f"
            disabled={isDeleting}
          />
        }

        <Appbar.Action 
          icon="refresh" 
          onPress={handleRefresh}
          color="#38b6ff"
          disabled={refreshing || isDeleting}
        />
      </Appbar.Header>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#38b6ff']}
            tintColor="#38b6ff"
          />
        }
      >
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.title}>{post.title}</Text>
            
            <View style={styles.metaContainer}>
              <View>
                <Text style={styles.author}>Por: {post.username || `Autor ${post.id % 5 + 1}`}</Text>
              </View>
              <View style={styles.idContainer}>
                <Text style={styles.idText}>ID: {post.id}</Text>
              </View>
            </View>

            <Divider style={styles.divider} />

            <Text style={styles.content}>
              {post.content}
            </Text>
            
            {isDeleting && (
              <View style={styles.deletingContainer}>
                <ActivityIndicator size="small" color="#d32f2f" />
                <Text style={styles.deletingText}>Excluindo publicação...</Text>
              </View>
            )}
            
            {refreshing && !isDeleting && (
              <View style={styles.refreshingContainer}>
                <ActivityIndicator size="small" color="#38b6ff" />
                <Text style={styles.refreshingText}>Atualizando...</Text>
              </View>
            )}
          </Card.Content>
        </Card>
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
            Tem certeza que deseja excluir a publicação {post.title}?
            Esta ação não pode ser desfeita.
          </Paragraph>
          
          {isDeleting ? (
            <View style={styles.deletingModalContainer}>
              <ActivityIndicator size="large" color="#d32f2f" />
              <Text style={styles.deletingModalText}>Excluindo publicação...</Text>
            </View>
          ) : (
            <View style={styles.modalButtons}>
              <Button
                mode="text"
                onPress={() => setDeleteModalVisible(false)}
                style={styles.modalButton}
                contentStyle={styles.modalButtonContent}
              >
                Cancelar
              </Button>
              <Button
                mode="contained"
                onPress={confirmDelete}
                style={[styles.modalButton, styles.deleteButton]}
                contentStyle={styles.modalButtonContent}
                textColor="#fff"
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
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    marginTop: 16,
    minWidth: 200,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    elevation: 4,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
    lineHeight: 28,
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  author: {
    fontSize: 16,
    color: '#38b6ff',
    fontWeight: '600',
  },
  idContainer: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  idText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  divider: {
    marginVertical: 16,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    textAlign: 'justify',
  },
  deletingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    paddingVertical: 10,
    backgroundColor: 'rgba(211, 47, 47, 0.1)',
    borderRadius: 8,
  },
  deletingText: {
    marginLeft: 8,
    color: '#d32f2f',
    fontSize: 14,
    fontWeight: '600',
  },
  refreshingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    paddingVertical: 10,
  },
  refreshingText: {
    marginLeft: 8,
    color: '#38b6ff',
    fontSize: 14,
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
  },
});