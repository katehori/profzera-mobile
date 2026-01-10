# Profzera Mobile

Aplicativo móvel desenvolvido com React Native e TypeScript com Expo para a plataforma Profzera.

## Sobre o projeto

O Profzera é uma plataforma que permite aos usuários criar, visualizar, editar e excluir publicações. O sistema possui três tipos de usuários com diferentes permissões:

- **Administrador (type: 0)**: Permissão completa (criar, editar, visualizar e excluir)
- **Professor (type: 1)**: Pode criar, editar e visualizar publicações
- **Aluno (type: 2)**: Pode apenas visualizar publicações


## Tecnologias utilizadas

- **Expo** (~54.0.30) - Framework para desenvolvimento React Native
- **React Native** (0.81.5) - Framework para aplicativos nativos
- **TypeScript** (~5.9.2) - Superset JavaScript com tipagem estática
- **Expo Router** (~6.0.21) - Roteamento baseado em arquivos
- **Redux Toolkit** (^2.11.2) - Gerenciamento de estado global
- **React Navigation** - Navegação entre telas
- **React Native Paper** (^5.14.5) - Biblioteca de componentes UI
- **Axios** (^1.13.2) - Cliente HTTP

## Estrutura do projeto
```
profzera-mobile/
├── app/                    # Telas e rotas (Expo Router)
├── assets/                # Recursos estáticos (imagens, fontes)
├── components/           # Componentes reutilizáveis
├── hooks/               # Custom hooks
├── store/               # Configuração do Redux
├── services/            # Serviços (API, etc.)
├── utils/               # Funções utilitárias
├── constants/           # Constantes do aplicativo
├── scripts/             # Scripts utilitários
└── ...
```

## Pré-requisitos

- Node.js (versão LTS recomendada)
- npm ou yarn
- Expo CLI (instalado globalmente)
- Dispositivo físico ou emulador para testes

## Instalação

1. Clone o repositório:
```bash
git clone <url-do-repositorio>
cd profzera-mobile
```

2. Instale as dependências:
```bash
npm install
# ou
yarn install
```


## Como rodar o projeto

```bash
npm start
# ou
yarn start
```

O projeto estará disponível em: `http://localhost:8081/`
Backend rodando em http://localhost:8080/api/


## Scripts disponíveis

- `npm start` - Inicia o servidor de desenvolvimento Expo
- `npm run android` - Inicia no emulador/dispositivo Android
- `npm run ios` - Inicia no simulador/dispositivo iOS (apenas macOS)
- `npm run web` - Inicia no navegador web
- `npm run lint` - Executa análise de código com ESLint
- `npm run reset-project` - Reseta o projeto para o estado inicial


## Funcionalidades principais

- ✅ Navegação entre telas com React Navigation
- ✅ Gerenciamento de estado com Redux Toolkit
- ✅ Armazenamento local com Async Storage
- ✅ Autenticação segura com Secure Store
- ✅ Interface de usuário com React Native Paper
- ✅ Suporte a gestos com React Native Gesture Handler
- ✅ Animações com React Native Reanimated
- ✅ Integração com APIs usando Axios
- ✅ Validação de tipos com TypeScript
- ✅ Configuração de ESLint para padrões de código


## Rotas da aplicação

- `/posts` - Lista todas as publicações (pública)
- `/posts/create` - Criar nova publicação (protegida - Admin/Professor)
- `/posts/:id` - Visualizar publicação específica (pública)
- `/posts/:id/edit` - Editar publicação (protegida - Admin/Professor)
- `/register` - Cadastro de novo usuário
- `/login` - Login de usuário


## Autenticação

O sistema utiliza Context API para gerenciar o estado de autenticação. Os dados do usuário são armazenados no `localStorage` para persistência entre sessões.


### Tipos de usuário

- **0**: Administrador (todas as permissões)
- **1**: Professor (criar e editar)
- **2**: Aluno (apenas visualizar)





