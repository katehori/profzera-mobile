import { Post } from '../types/posts';

export const mockPosts: Post[] = [
  {
    id: 1,
    userId: 1,
    title: 'Primeira Publicação',
    content: 'Esta é a descrição da primeira publicação. Aqui vamos discutir sobre React Native e suas funcionalidades.',
  },
  {
    id: 2,
    userId: 2,
    title: 'Tutorial de TypeScript',
    content: 'TypeScript é uma ferramenta poderosa para desenvolvimento em React Native. Aprenda como usar interfaces e tipos.',
  },
  {
    id: 3,
    userId: 3,
    title: 'Redux Toolkit Simplificado',
    content: 'O Redux Toolkit torna a gestão de estado muito mais fácil. Veja como implementar slices e async thunks.',
  },
  {
    id: 4,
    userId: 4,
    title: 'React Paper Components',
    content: 'React Paper fornece componentes Material Design para React Native. Veja como usar Cards, Buttons e mais.',
  },
  {
    id: 5,
    userId: 5,
    title: 'Integração com APIs REST',
    content: 'Aprenda a usar Axios para fazer requisições HTTP em seu aplicativo React Native.',
  },
];