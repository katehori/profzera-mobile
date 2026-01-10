import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native';
import {
  Appbar,
  Button,
  Card,
  Divider,
  FAB,
  IconButton,
  Menu,
  Modal,
  Paragraph,
  Searchbar,
  Snackbar,
  Text,
  Title,
} from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import { useAuth } from "@/context/AuthContext";

import { LoginLogoutButton } from "@/components/LoginLogoutButton";

import { clearSearch, deletePost, fetchPosts, searchPosts, setSearchTerm } from '@/store/slices/postsSlice';
import { AppDispatch, RootState } from '@/store/store';

import { Post } from '@/types/posts';

export default function PostsScreen() {
  const { isUserLoading, authorizedUser } = useAuth();

  const dispatch = useDispatch<AppDispatch>();
  
  const router = useRouter();
  
  const { 
    posts, 
    loading, 
    error,
    searchResults,
    isSearching
  } = useSelector((state: RootState) => state.posts);
  
  const [menuVisible, setMenuVisible] = useState<number | null>(null);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [isSearchSubmitted, setIsSearchSubmitted] = useState(false);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [postToDelete, setPostToDelete] = useState<number | null>(null);
  const [postTitleToDelete, setPostTitleToDelete] = useState<string>('');

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setRefreshing(true);
    try {
      await dispatch(fetchPosts()).unwrap();
      if (isSearchSubmitted) {
        setIsSearchSubmitted(false);
        dispatch(clearSearch());
      }
    } catch {
      setSnackbarMessage('Erro ao carregar publicações');
      setSnackbarVisible(true);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSearchChange = (text: string) => {
    setLocalSearchTerm(text);
  };

  const handleSearchSubmit = async () => {
    const term = localSearchTerm.trim();
    if (term) {
      setIsSearchSubmitted(true);
      dispatch(setSearchTerm(term));
      try {
        await dispatch(searchPosts(term)).unwrap();
      } catch {
        setSnackbarMessage('Erro ao buscar publicações');
        setSnackbarVisible(true);
        setIsSearchSubmitted(false);
        dispatch(clearSearch());
      }
    } else {
      handleClearSearch();
    }
  };

  const handleClearSearch = () => {
    setLocalSearchTerm('');
    setIsSearchSubmitted(false);
    dispatch(clearSearch());
    dispatch(fetchPosts());
  };

  const toggleSearch = () => {
    if (showSearch) {
      handleClearSearch();
    }
    setShowSearch(!showSearch);
  };

  const handlePostPress = (postId: number) => {
    router.push({
      pathname: 'posts/details',
      params: { postId: postId.toString() }
    });
  };

  const handleAddPost = () => {
    router.push('posts/create');
  };

  const goToUsersPage = () => {
    router.push('users');
  };

  const handleMenuOpen = (postId: number) => {
    setMenuVisible(postId);
  };

  const handleMenuClose = () => {
    setMenuVisible(null);
  };

  const handleEditPost = (postId: number) => {
    handleMenuClose();
    const postToEdit = posts.find(p => p.id === postId) || (isSearchSubmitted ? searchResults.find(p => p.id === postId) : null);
    router.push({
      pathname: 'posts/edit',
      params: { 
        postId: postId.toString(),
        postTitle: postToEdit?.title || '',
        postContent: postToEdit?.content || '',
        postAuthor: postToEdit?.username || ''
      }
    });
  };

  const showDeleteConfirmation = (postId: number) => {
    const post = posts.find(p => p.id === postId) || 
                (isSearchSubmitted ? searchResults.find(p => p.id === postId) : null);
    
    setPostToDelete(postId);
    setPostTitleToDelete(post?.title || 'esta publicação');
    setDeleteModalVisible(true);
    handleMenuClose();
  };

  const confirmDelete = async () => {
    if (!postToDelete) return;
    
    setIsDeleting(postToDelete);
    try {
      await dispatch(deletePost(postToDelete)).unwrap();

      setSnackbarMessage('Publicação excluída com sucesso!');
      setSnackbarVisible(true);
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (isSearchSubmitted && localSearchTerm.trim()) {
        await dispatch(searchPosts(localSearchTerm.trim()));
      }
      else {
        await dispatch(fetchPosts());
      }
      
    } catch (error: any) {
      setSnackbarMessage(error.message || 'Erro ao excluir publicação. Tente novamente.');
      setSnackbarVisible(true);
    } finally {
      setIsDeleting(null);
      setDeleteModalVisible(false);
      setPostToDelete(null);
      setPostTitleToDelete('');
    }
  };

  const displayData = isSearchSubmitted ? searchResults : posts;
  const displayLoading = isSearchSubmitted ? (isSearching || loading) : loading;

  const renderPostItem = ({ item }: { item: Post }) => (
    <Card style={styles.card} mode="elevated">
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.titleContainer}>
            <Title style={styles.title} numberOfLines={2}>
              {item.title}
            </Title>
            {isDeleting === item.id && (
              <View style={styles.deletingOverlay}>
                <ActivityIndicator size="small" color="#d32f2f" />
                <Text style={styles.deletingText}>Excluindo...</Text>
              </View>
            )}
          </View>
          
          {(authorizedUser?.userType === 0 || authorizedUser?.userType === 1) &&
            <Menu
              visible={menuVisible === item.id}
              onDismiss={handleMenuClose}
              anchor={
                <IconButton 
                  icon="dots-vertical" 
                  size={24}
                  onPress={() => handleMenuOpen(item.id)}
                  style={styles.menuButton}
                  disabled={isDeleting === item.id}
                />
              }
              style={styles.menu}
            >
              <Menu.Item 
                leadingIcon="pencil-outline" 
                onPress={() => handleEditPost(item.id)}
                title="Editar"
                disabled={isDeleting === item.id}
              />
              
              {authorizedUser?.userType === 0 &&
                <>
                  <Divider />

                  <Menu.Item 
                    leadingIcon="delete-outline" 
                    onPress={() => showDeleteConfirmation(item.id)}
                    title="Excluir"
                    titleStyle={styles.deleteMenuItem}
                    disabled={isDeleting === item.id}
                  />
                </>
              }
            </Menu>
          }
        </View>
        
        <Paragraph style={styles.author}>
          {item.username || 'Autor desconhecido'}
        </Paragraph>
        
        <Paragraph style={styles.description} numberOfLines={3}>
          {item.content}
        </Paragraph>
      </Card.Content>
      
       <Card.Actions style={styles.cardActions}>
        <Button 
          mode="contained-tonal" 
          onPress={() => handlePostPress(item.id)}
          style={styles.actionButton}
          icon="eye-outline"
          labelStyle={styles.buttonLabel}
          disabled={isDeleting === item.id}
        >
          Detalhes
        </Button>
        
        {(authorizedUser?.userType === 0 || authorizedUser?.userType === 1) &&
          <Button 
            mode="text" 
            onPress={() => handleEditPost(item.id)}
            style={styles.actionButton}
            icon="pencil-outline"
            labelStyle={styles.buttonLabel}
            disabled={isDeleting === item.id}
          >
            Editar
          </Button>
        }
        
        {authorizedUser?.userType === 0 &&
          <Button 
            mode="text" 
            onPress={() => showDeleteConfirmation(item.id)}
            style={styles.actionButton}
            icon={isDeleting === item.id ? "progress-clock" : "delete-outline"}
            labelStyle={styles.buttonLabel}
            textColor="#d32f2f"
            loading={isDeleting === item.id}
            disabled={isDeleting === item.id}
          >
            {isDeleting === item.id ? 'Excluindo...' : 'Excluir'}
          </Button>
        }
      </Card.Actions>
    </Card>
  );

  const renderSearchHeader = () => (
    <View style={styles.searchContainer}>
      <Searchbar
        placeholder="Digite para buscar..."
        onChangeText={handleSearchChange}
        value={localSearchTerm}
        onSubmitEditing={handleSearchSubmit}
        onIconPress={handleSearchSubmit}
        onClearIconPress={handleClearSearch}
        style={styles.searchBar}
        inputStyle={styles.searchInput}
        iconColor="#38b6ff"
        icon={localSearchTerm ? "magnify" : "magnify"}
        autoFocus={true}
      />
      <TouchableOpacity onPress={toggleSearch} style={styles.cancelSearchButton}>
        <Text style={styles.cancelSearchText}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFooter = () => {
    if (!displayLoading) return null;
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#38b6ff" />
        <Text style={styles.loadingText}>
          {isSearchSubmitted ? 'Buscando...' : 'Carregando publicações...'}
        </Text>
      </View>
    );
  };

  const renderEmptyList = () => {
    if (displayLoading) return null;
    
    if (isSearchSubmitted && !displayData.length && localSearchTerm) {
      return (
        <View style={styles.emptyContainer}>
          <IconButton 
            icon="magnify-close" 
            size={64} 
            iconColor="#ccc" 
            style={styles.emptyIcon}
          />
          <Text style={styles.emptyTitle}>
            Nenhum resultado encontrado
          </Text>
          <Text style={styles.emptyText}>
            Não foram encontradas publicações para {localSearchTerm}
          </Text>
          <Button 
            mode="outlined" 
            onPress={handleClearSearch}
            icon="close-circle-outline"
          >
            Limpar Busca
          </Button>
        </View>
      );
    }
    
    if (!isSearchSubmitted && !displayData.length) {
      return (
        <View style={styles.emptyContainer}>
          <IconButton 
            icon="post-outline" 
            size={64} 
            iconColor="#ccc" 
            style={styles.emptyIcon}
          />
          <Text style={styles.emptyTitle}>Nenhuma publicação</Text>
          <Text style={styles.emptyText}>
            Você ainda não tem publicações.
          </Text>
          {authorizedUser?.userType !== 2 &&
            <Button
              mode="contained"
              onPress={handleAddPost}
              icon="plus"
            >
              Criar Primeira Publicação
            </Button>
          }
        </View>
      );
    }
    
    return null;
  };

  const renderHeader = () => {
    if (showSearch) {
      return renderSearchHeader();
    }
    
    return (
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>
          {isSearchSubmitted 
            ? `Resultados para "${localSearchTerm}": ${displayData.length} publicação${displayData.length !== 1 ? 's' : ''}`
            : `Publicações (${displayData.length})`
          }
        </Text>
        {(authorizedUser?.userType === 0 || authorizedUser?.userType === 1) &&
          <Button
            mode="contained"
            onPress={handleAddPost}
            icon="plus"
          >
            Adicionar
          </Button>
        }
        {isSearchSubmitted && (
          <TouchableOpacity onPress={handleClearSearch} style={styles.clearAllSearch}>
            <Text style={styles.clearAllSearchText}>Limpar busca</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (error && posts.length === 0 && !isSearchSubmitted) {
    return (
      <View style={styles.container}>
        <Appbar.Header>
          <Appbar.Content title="Publicações" />
          <Appbar.Action 
            icon="magnify" 
            onPress={toggleSearch} 
            animated={false}
          />
        </Appbar.Header>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Ops! Algo deu errado</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Button 
            mode="contained" 
            onPress={loadPosts} 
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
      {isUserLoading ? null :
        (<>
      <Appbar.Header>
        {showSearch ? (
          <>
            <Appbar.Action 
              icon="arrow-left" 
              onPress={toggleSearch} 
              animated={false}
            />
            <Appbar.Content 
              title="Buscar" 
            />
          </>
        ) : (
          <>
            <Appbar.Content 
              title="Publicações" 
              subtitle={!isSearchSubmitted ? `${posts.length} publicações` : 'Buscando...'}
              style={{ paddingLeft: 16 }}
            />
            <Appbar.Action 
              icon="magnify" 
              onPress={toggleSearch} 
              animated={false}
            />
            <Appbar.Action 
              icon="refresh" 
              onPress={loadPosts} 
              animated={false}
              disabled={refreshing || loading}
            />
            <LoginLogoutButton/>
          </>
        )}
      </Appbar.Header>

      <FlatList
        data={displayData}
        renderItem={renderPostItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={displayData.length === 0 ? styles.emptyListContent : styles.listContent}
        ListHeaderComponent={renderHeader}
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
        keyboardShouldPersistTaps="handled"
      />

      <Modal
        visible={deleteModalVisible}
        onDismiss={() => setDeleteModalVisible(false)}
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
            Tem certeza que deseja excluir a publicação {postTitleToDelete}?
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

      <FAB
        style={styles.fab}
        icon="account-cog"
        onPress={goToUsersPage}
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
      </Snackbar></>
)}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f5f5f5',
  },
  searchBar: {
    flex: 1,
    elevation: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchInput: {
    fontSize: 14,
  },
  cancelSearchButton: {
    marginLeft: 12,
    padding: 8,
  },
  cancelSearchText: {
    color: '#38b6ff',
    fontSize: 14,
    fontWeight: '500',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  clearAllSearch: {
    padding: 8,
    marginLeft: 8,
  },
  clearAllSearchText: {
    color: '#38b6ff',
    fontSize: 14,
    fontWeight: '500',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 12,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 8,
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
  deletingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
  },
  deletingText: {
    marginLeft: 8,
    color: '#d32f2f',
    fontSize: 14,
    fontWeight: '600',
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
    marginTop: 32,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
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
  fab: {
    position: 'absolute',
    margin: 20,
    right: 0,
    bottom: 0,
    backgroundColor: '#38b6ff',
    elevation: 6,
  },
  snackbar: {
    backgroundColor: '#323232',
    margin: 16,
  },
  snackbarWrapper: {
    bottom: 80,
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