import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Card,
  Divider,
  Snackbar,
  Text
} from 'react-native-paper';
import { useDispatch } from 'react-redux';
import { deletePost } from '../store/slices/postsSlice';
import { AppDispatch } from '../store/store';

export default function PostDetailScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  
  const [loading, setLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const postIdNumber = parseInt(postId || '1');
  
  const mockPost = {
    id: postIdNumber,
    title: `Título da Publicação ${postIdNumber}`,
    content: `Esta é a descrição completa da publicação ${postIdNumber}. Aqui você pode ver todos os detalhes do conteúdo. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.`,
    author: `Autor ${(postIdNumber % 5) + 1}`,
  };

  const handleEdit = () => {
    router.push({
      pathname: '/edit',
      params: { postId: postId.toString() }
    });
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
          onPress: async () => {
            setLoading(true);
            try {
              await dispatch(deletePost(postIdNumber)).unwrap();
              setSnackbarMessage('Publicação excluída com sucesso!');
              setSnackbarVisible(true);
              
              setTimeout(() => {
                router.back();
              }, 1500);
            } catch {
              setSnackbarMessage('Erro ao excluir publicação. Tente novamente.');
              setSnackbarVisible(true);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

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
        <Appbar.Content title="Detalhes" />

        <Appbar.Action 
          icon="pencil-outline" 
          onPress={handleEdit}
          color="#004aad"
        />

        <Appbar.Action 
          icon="delete-outline" 
          onPress={handleDelete}
          color="#d32f2f"
        />
      </Appbar.Header>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.title}>{mockPost.title}</Text>
            
            <View style={styles.metaContainer}>
              <View>
                <Text style={styles.author}>Por: {mockPost.author}</Text>
              </View>
            </View>

            <Divider style={styles.divider} />

            <Text style={styles.content}>
              {mockPost.content}
            </Text>
          </Card.Content>
        </Card>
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
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  divider: {
    marginVertical: 16,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    textAlign: 'justify',
  },
  actionButton: {
    marginRight: 8,
  },
});