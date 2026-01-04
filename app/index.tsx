import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import {
  Appbar,
  Button,
  Card,
  Divider,
  FAB,
  Menu,
  Paragraph,
  Snackbar,
  Text,
  Title,
} from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import { deletePost, fetchPosts } from '../store/slices/postsSlice';
import { AppDispatch, RootState } from '../store/store';
import { Post } from '../types/posts';

export default function PostsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { posts, loading, error } = useSelector((state: RootState) => state.posts);
  
  const [menuVisible, setMenuVisible] = useState<number | null>(null);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setRefreshing(true);
    await dispatch(fetchPosts());
    setRefreshing(false);
  };

  const getAuthorName = (userId: number): string => {
    const authors: { [key: number]: string } = {
      1: 'Leanne Graham',
      2: 'Ervin Howell',
      3: 'Clementine Bauch',
      4: 'Patricia Lebsack',
      5: 'Chelsey Dietrich',
      6: 'Mrs. Dennis Schulist',
      7: 'Kurtis Weissnat',
      8: 'Nicholas Runolfsdottir V',
      9: 'Glenna Reichert',
      10: 'Clementina DuBuque',
    };
    return authors[userId] || `Autor ${userId}`;
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'Data não disponível';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const handlePostPress = (postId: number) => {
    router.push({
      pathname: '/details',
      params: { postId: postId.toString() }
    });
  };

  const handleAddPost = () => {
    router.push('/create');
  };

  const handleSearch = () => {
    console.log('Abrir busca');
    setSnackbarMessage('Funcionalidade de busca em desenvolvimento');
    setSnackbarVisible(true);
  };

  const handleMenuOpen = (postId: number, event?: any) => {
    setMenuVisible(postId);
  };

  const handleMenuClose = () => {
    setMenuVisible(null);
  };

  const handleEditPost = (postId: number) => {
    handleMenuClose();
    router.push({
      pathname: '/edit',
      params: { postId: postId.toString() }
    });
  };

  const handleDeletePost = async (postId: number) => {
    handleMenuClose();
    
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
            try {
              await dispatch(deletePost(postId)).unwrap();
              setSnackbarMessage('Publicação excluída com sucesso!');
              setSnackbarVisible(true);
            } catch {
              setSnackbarMessage('Erro ao excluir publicação. Tente novamente.');
              setSnackbarVisible(true);
            }
          },
        },
      ]
    );
  };

  const handleLikePost = (postId: number) => {
    console.log('Curtir post:', postId);
    setSnackbarMessage('Publicação curtida!');
    setSnackbarVisible(true);
  };

  const renderPostItem = ({ item }: { item: Post }) => (
    <Card style={styles.card} mode="elevated">
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.titleContainer}>
            <Title style={styles.title} numberOfLines={2}>
              {item.title}
            </Title>
            {item.createdAt && (
              <Text style={styles.date}>
                {formatDate(item.createdAt)}
              </Text>
            )}
          </View>
          
          <Menu
            visible={menuVisible === item.id}
            onDismiss={handleMenuClose}
            anchor={
              <Button 
                icon="dots-vertical" 
                mode="text" 
                onPress={() => handleMenuOpen(item.id)}
                style={styles.menuButton}
                compact
              >
                {/* Texto vazio para evitar espaçamento */}
              </Button>
            }
            style={styles.menu}
          >
            <Menu.Item 
              leadingIcon="pencil-outline" 
              onPress={() => handleEditPost(item.id)}
              title="Editar"
            />
            <Divider />
            <Menu.Item 
              leadingIcon="delete-outline" 
              onPress={() => handleDeletePost(item.id)}
              title="Excluir"
              titleStyle={styles.deleteMenuItem}
            />
          </Menu>
        </View>
        
        <Paragraph style={styles.author}>
          {getAuthorName(item.userId)}
        </Paragraph>
        
        <Paragraph style={styles.description} numberOfLines={3}>
          {item.body}
        </Paragraph>
      </Card.Content>
      
      <Card.Actions style={styles.cardActions}>
        <Button 
          mode="contained-tonal" 
          onPress={() => handlePostPress(item.id)}
          style={styles.actionButton}
          icon="eye-outline"
          labelStyle={styles.buttonLabel}
        >
          Detalhes
        </Button>
        
        <Button 
          mode="text" 
          onPress={() => handleEditPost(item.id)}
          style={styles.actionButton}
          icon="pencil-outline"
          labelStyle={styles.buttonLabel}
        >
          Editar
        </Button>
        
        <Button 
          mode="text" 
          onPress={() => handleLikePost(item.id)}
          style={styles.actionButton}
          icon="delete-outline"
          labelStyle={styles.buttonLabel}
          textColor="#d32f2f"
        >
          Excluir
        </Button>
      </Card.Actions>
    </Card>
  );

  const renderFooter = () => {
    if (!loading) return null;
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#38b6ff" />
        <Text style={styles.loadingText}>Carregando publicações...</Text>
      </View>
    );
  };

  const renderEmptyList = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Nenhuma publicação</Text>
        <Text style={styles.emptyText}>
          Você ainda não tem publicações.{'\n'}
          Clique no botão + para criar uma nova.
        </Text>
        <Button 
          mode="contained" 
          onPress={handleAddPost}
          style={styles.emptyButton}
          icon="plus"
        >
          Criar Primeira Publicação
        </Button>
      </View>
    );
  };

  if (error && posts.length === 0) {
    return (
      <View style={styles.container}>
        <Appbar.Header>
          <Appbar.Content title="Publicações" />
        </Appbar.Header>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Ops! Algo deu errado</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Button 
            mode="contained" 
            onPress={loadPosts} 
            style={styles.retryButton}
            icon="refresh"
          >
            Tentar novamente
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content 
          title="Publicações" 
          subtitle={posts.length > 0 ? `${posts.length} publicações` : 'Nenhuma publicação'}
        />
        <Appbar.Action 
          icon="magnify" 
          onPress={handleSearch} 
          animated={false}
        />
        <Appbar.Action 
          icon="account-school" 
          onPress={() => router.push('/students')}
        />
      </Appbar.Header>

      <FlatList
        data={posts}
        renderItem={renderPostItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={posts.length === 0 ? styles.emptyListContent : styles.listContent}
        ListEmptyComponent={renderEmptyList}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={loadPosts}
            colors={['#38b6ff']}
            tintColor="#38b6ff"
            progressBackgroundColor="#f5f5f5"
          />
        }
        showsVerticalScrollIndicator={false}
      />

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={handleAddPost}
        color="white"
        animated
        size="medium"
      />

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        action={{
          label: 'OK',
          onPress: () => setSnackbarVisible(false),
        }}
        style={styles.snackbar}
        wrapperStyle={styles.snackbarWrapper}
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
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    lineHeight: 24,
  },
  date: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  menuButton: {
    margin: -8,
    paddingHorizontal: 4,
  },
  menu: {
    marginTop: 40,
  },
  deleteMenuItem: {
    color: '#d32f2f',
  },
  author: {
    fontSize: 14,
    color: '#38b6ff',
    marginBottom: 12,
    fontWeight: '500',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: '#444',
  },
  cardActions: {
    justifyContent: 'flex-start',
    paddingHorizontal: 8,
    paddingTop: 4,
    paddingBottom: 12,
  },
  actionButton: {
    marginRight: 8,
  },
  buttonLabel: {
    fontSize: 12,
  },
  loadingContainer: {
    padding: 32,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyButton: {
    borderRadius: 8,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  retryButton: {
    borderRadius: 8,
  },
  fab: {
    position: 'absolute',
    margin: 20,
    right: 0,
    bottom: 0,
    backgroundColor: '#38b6ff',
    borderRadius: 28,
    elevation: 6,
  },
  snackbar: {
    backgroundColor: '#323232',
    borderRadius: 8,
    margin: 16,
  },
  snackbarWrapper: {
    bottom: 80, // Para não sobrepor o FAB
  },
});