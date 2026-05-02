# Target

Aplicativo mobile desenvolvido com React Native e Expo para controle de metas financeiras. A proposta é acompanhar quanto já foi acumulado em cada meta, registrar transações vinculadas a ela e visualizar um resumo geral de entradas e saídas.

## Funcionalidades

- Listagem das metas ordenadas pela que está mais próxima do objetivo.
- Criação, edição e remoção de metas financeiras.
- Registro de transações vinculadas a uma meta específica.
- Exibição de progresso individual de cada meta.
- Resumo financeiro com total, entradas e saídas.
- Persistência local com SQLite.

## Tecnologias

- Expo
- React Native
- Expo Router
- SQLite com expo-sqlite
- TypeScript
- Day.js
- @expo-google-fonts/inter
- react-native-currency-input

## Estrutura do projeto

- src/app: rotas e telas da aplicação.
- src/components: componentes reutilizáveis de interface.
- src/database: acesso ao banco local e migrações.
- src/theme: cores e tipografia do app.
- src/utils: utilitários de formatação e tipos auxiliares.

## Banco de dados

O app cria automaticamente duas tabelas locais:

- targets: armazena as metas financeiras.
- transactions: armazena as transações associadas a cada meta.

As transações possuem relacionamento com targets por chave estrangeira e são removidas em cascata quando a meta é excluída.

## Como executar

1. Instale as dependências.
2. Inicie o app com o Expo.

```bash
npm install
npm run start
```

### Scripts disponíveis

- npm run start: inicia o Expo com dev client.
- npm run android: executa o app no Android.
- npm run ios: executa o app no iOS.
- npm run web: inicia a versão web do Expo.

## Observações

- O projeto usa Expo Router com rotas tipadas habilitadas.
- As fontes Inter são carregadas no bootstrap da aplicação.
- O estado principal e o histórico ficam persistidos localmente no SQLite.
