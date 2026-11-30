# Fit7 - Loja virtual de marmitas saudáveis

O Fit7 é um projeto acadêmico de e-commerce desenvolvido para apresentar e simular a compra de marmitas fitness. A aplicação permite consultar o cardápio, visualizar informações dos produtos, montar uma sacola de compras, cadastrar usuários, realizar login e registrar pedidos por meio da integração com o Supabase.

O sistema foi desenvolvido para pessoas com uma rotina corrida que buscam opções práticas de refeições. Esta versão possui finalidade acadêmica e demonstrativa, não devendo ser utilizada para inserir dados pessoais reais ou realizar compras comerciais.

**Link do site:** https://ryangm2300.github.io/projeto-fit7/index.html

**Repositório:** https://github.com/ryangm2300/projeto-fit7/

**Repositório antigo:** https://github.com/gabrieladesousa/fit7-loja-virtual

## 1. Tecnologias utilizadas

- **HTML5:** estruturação das páginas da aplicação.
- **CSS3:** estilização e aplicação da identidade visual.
- **JavaScript ES Modules:** implementação das interações e regras de funcionamento do front-end.
- **Bootstrap 5.3.3:** componentes visuais e recursos de responsividade.
- **Bootstrap Icons:** ícones utilizados na interface.
- **Google Fonts (Poppins):** tipografia da aplicação.
- **Supabase:** serviços de autenticação e banco de dados PostgreSQL.
- **LocalStorage:** armazenamento local e temporário dos produtos selecionados na sacola.
- **GitHub Pages:** hospedagem do front-end.

## 2. Páginas e funcionalidades

### Página inicial - `index.html`

- Apresenta a loja virtual e o cardápio de marmitas.
- Exibe os produtos, preços, descrições e categorias.
- Disponibiliza janelas modais para consultar detalhes e ingredientes dos produtos.
- Permite selecionar produtos e adicioná-los à sacola.
- Apresenta o contador de itens da sacola.
- Inclui seções institucionais e promocionais.
- Disponibiliza acesso ao cadastro, login e demais funcionalidades conforme o estado da sessão do usuário.

### Cadastro - `cadastro.html`

- Permite registrar uma nova conta.
- Coleta nome, CPF, e-mail para contato, telefone e senha.
- Solicita a confirmação da senha.
- Utiliza a função `cadastrarUsuario()` exportada por `js/auth.js`.
- Realiza a autenticação e utiliza os metadados do usuário para armazenar informações complementares.
- Exibe orientações para utilização exclusiva de dados fictícios durante a demonstração.

### Login - `login.html`

- Disponibiliza campos para CPF e senha.
- Realiza a autenticação por meio do Supabase Auth.
- Utiliza a função `entrarUsuario(cpf, senha)`, exportada por `js/auth.js`.
- Converte internamente o CPF em um identificador de e-mail fictício para permitir a autenticação pelo Supabase.

### Sacola e pedidos - `pedido.html`

- Apresenta os produtos adicionados à sacola, suas quantidades e valores.
- Permite aumentar ou reduzir quantidades, remover produtos e limpar a sacola.
- Calcula o valor total dos produtos selecionados.
- Verifica a autenticação do usuário antes de permitir a finalização do pedido.
- Permite informar uma observação geral para o pedido.
- Envia os dados para a função RPC `finalizar_pedido`, responsável por validar os produtos, calcular os valores com base nos preços cadastrados no banco de dados e registrar o pedido.
- Apresenta uma confirmação após a realização do pedido.
- Disponibiliza o histórico de pedidos do usuário autenticado.

### Histórico e cancelamento de pedidos

- Permite consultar os pedidos realizados pelo usuário autenticado.
- Exibe informações como data, status, produtos, quantidades e valor total.
- Permite solicitar o cancelamento de pedidos próprios que ainda estejam com o status **Recebido**.
- Utiliza a função RPC `cancelar_pedido_usuario`, que verifica a identidade do usuário e as condições necessárias para o cancelamento.

### Logout

- Utiliza a função `sair()`, exportada por `js/auth.js`.
- Encerra a sessão do usuário por meio de `supabase.auth.signOut()`.
- Redireciona o usuário para a página de login após o encerramento da sessão.

## 3. Configuração do Supabase

### 3.1 Criar e configurar o projeto

1. Crie um projeto no Supabase.
2. No painel do projeto, localize a URL do projeto e a chave pública (publishable/anon).
3. Abra o arquivo `js/supabase.js`.
4. Configure `SUPABASE_URL` e a chave pública com os dados do seu próprio projeto.

O arquivo `js/supabase.js` contém os dados de conexão utilizados pela aplicação. Caso utilize outro projeto Supabase, substitua os valores pelos correspondentes.

A chave pública pode ser utilizada no front-end desde que as tabelas estejam protegidas por políticas RLS adequadas. Nunca coloque a chave `service_role` no código do navegador ou em um repositório público.

### 3.2 Criar as tabelas e políticas

1. Acesse o SQL Editor do Supabase.
2. Abra o arquivo `database/banco.sql`.
3. Execute o script no projeto Supabase correspondente.
4. Verifique se as tabelas, políticas RLS, funções e triggers foram criados corretamente.

O script define quatro tabelas relacionais:

- `usuarios`: armazena os dados complementares dos usuários.
- `produtos`: armazena as informações das marmitas disponíveis.
- `pedidos`: armazena os registros dos pedidos realizados.
- `itens_pedido`: armazena os produtos e as quantidades associados a cada pedido.

O banco de dados também utiliza políticas de segurança RLS (Row Level Security) para restringir o acesso aos dados conforme a identidade e as permissões do usuário autenticado.

Entre as funções disponibilizadas pelo banco de dados estão:

- `finalizar_pedido`: valida os produtos e as quantidades, calcula o valor total e registra um novo pedido.
- `cancelar_pedido_usuario`: permite que o usuário autenticado solicite o cancelamento de um pedido próprio, desde que esteja com o status `Recebido`.

O script também configura um trigger para criar automaticamente o perfil correspondente na tabela `usuarios` após o cadastro do usuário no Supabase Auth.

Execute o script em um banco de dados de desenvolvimento ou demonstração. Antes de executá-lo novamente em um banco existente, revise os objetos já criados para evitar conflitos ou duplicações.

### 3.3 Autenticação demonstrativa por CPF

O módulo `js/auth.js` transforma o CPF informado pelo usuário em um identificador de e-mail interno no formato:

`00000000000@login.fit7.example`

O domínio `.example` é reservado para documentação e exemplos, não correspondendo a uma caixa de e-mail real.

O e-mail informado durante o cadastro é armazenado como dado de contato nos metadados do usuário.

Para que o cadastro gere uma sessão imediatamente, verifique a configuração de confirmação de e-mail do Supabase. Se a confirmação estiver habilitada, o Supabase poderá criar o usuário sem retornar uma sessão até que a confirmação seja concluída.

Esse mecanismo possui finalidade exclusivamente demonstrativa. O CPF não deve ser tratado como senha, e a validação de formato realizada pelo front-end não comprova a existência ou a titularidade de um CPF.

## 4. Executar o projeto localmente

Como a aplicação utiliza módulos JavaScript e realiza chamadas ao Supabase, é necessário executá-la por meio de um servidor HTTP local. Não é recomendado abrir os arquivos diretamente pelo protocolo `file://`.

Uma opção é utilizar a extensão Live Server no Visual Studio Code:

1. Abra a pasta do projeto no Visual Studio Code.
2. Instale a extensão Live Server, caso ainda não esteja instalada.
3. Clique com o botão direito no arquivo `index.html`.
4. Selecione **Open with Live Server**.
5. Acesse o endereço local apresentado pelo servidor.

Também é possível utilizar outro servidor HTTP local equivalente.

## 5. Fluxo de uso para demonstração

1. Abra a página inicial e consulte o cardápio.
2. Selecione uma marmita e consulte seus detalhes.
3. Adicione o produto à sacola.
4. Acesse `cadastro.html` e crie uma conta utilizando dados inteiramente fictícios.
5. Acesse `login.html` e entre com o CPF e a senha cadastrados.
6. Acesse `pedido.html` e confira os produtos selecionados, as quantidades e o valor total.
7. Confirme o pedido para que ele seja registrado no banco de dados.
8. Consulte o histórico de pedidos e verifique as informações do pedido realizado.
9. Teste o cancelamento enquanto o pedido estiver com o status `Recebido`.
10. Utilize a opção de logout para encerrar a sessão.

## 6. Observações e limitações

- O projeto possui finalidade acadêmica e demonstrativa.
- Não utilize CPF, e-mail, telefone, endereço ou senha reais durante os testes.
- A sacola de compras é armazenada localmente no navegador por meio do `LocalStorage`.
- Os pedidos confirmados são registrados no banco de dados PostgreSQL por meio do Supabase.
- O histórico de pedidos permite consultar os registros associados ao usuário autenticado.
- O cancelamento pelo usuário é permitido somente enquanto o pedido estiver com o status `Recebido`.
- A aplicação não possui integração com meios de pagamento reais.
- Não há estrutura operacional para produção das refeições ou realização de entregas.
- A chave pública do Supabase é utilizada no front-end, com controle de acesso realizado pelas políticas RLS e pelas funções do banco de dados.

O Fit7 não deve ser considerado uma plataforma comercial pronta para produção. Uma futura implantação exigiria, entre outras melhorias, revisão das políticas de segurança, tratamento adequado de dados pessoais, recuperação de senha, gerenciamento administrativo de pedidos, integração com pagamentos e estrutura de produção e entrega.
