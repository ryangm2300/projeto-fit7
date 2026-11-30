# Fit7 — Loja virtual de marmitas saudáveis
O Fit7 é um projeto acadêmico de e-commerce desenvolvido para demonstrar a apresentação de marmitas fitness, a montagem de uma sacola de compras e o acesso de usuários por meio do Supabase.

O sistema foi pensado para pessoas com rotina corrida que desejam encontrar opções práticas de refeições. Esta versão possui funcionalidades demonstrativas e não deve ser utilizada para inserir dados pessoais ou realizar compras reais.

Link do site: https://ryangm2300.github.io/projeto-fit7/index.html

## 1. Tecnologias utilizadas
HTML5 - estrutura das páginas.

CSS3 - estilos e identidade visual.

JavaScript ES Modules - interações e regras do front-end.

Bootstrap 5.3.3 - componentes e responsividade.

Bootstrap Icons - ícones da interface.

Google Fonts (Poppins) - tipografia.

Supabase - autenticação e banco de dados PostgreSQL.

LocalStorage - armazenamento local e temporário da sacola.

## 2. Páginas e funcionalidades

Página inicial - index.html
- Apresenta a loja e o cardápio de marmitas.
- Exibe produtos, preços e categorias.
- Possui modal para consultar detalhes e adicionar um produto à sacola.
- Apresenta contador de itens da sacola.
- Inclui seções institucionais e promocionais.
  
Cadastro - cadastro.html
- Coleta nome, CPF, e-mail para contato, telefone e senha.
- Solicita confirmação da senha.
- Utiliza a função cadastrarUsuario() exportada por js/auth.js.
- Exibe um aviso para não inserir dados pessoais reais.
  
Login - login.html
- A página contém campos de CPF e senha.
- A autenticação prevista é feita com Supabase Auth, usando um e-mail interno derivado do CPF.
- Pendência na versão deste repositório: o script de login.html importa login de js/auth.js, mas essa função não está exportada. A função disponível no módulo é entrarUsuario(cpf, senha). Portanto, o login precisa ser ajustado para importar e chamar entrarUsuario() antes de ser considerado funcional.

Sacola - pedido.html
- Exibe os produtos adicionados, quantidades e valores.
- Permite alterar quantidades, remover itens e limpar a sacola.
- Verifica a sessão do usuário antes de permitir a finalização demonstrativa.
- A finalização atual é uma simulação no navegador: não registra um pedido no banco de dados.

Logout
O módulo js/auth.js disponibiliza a função sair(), que encerra a sessão por meio de supabase.auth.signOut() e redireciona para login.html.

## 3. Configuração do Supabase

### 3.1 Criar e configurar o projeto
1. Crie um projeto no Supabase.
2. No painel do projeto, localize a URL do projeto e a chave pública (publishable/anon).
3. Abra js/supabase.js.
4. Configure SUPABASE_URL e SUPABASE_ANON_KEY com os dados do seu próprio projeto.
O arquivo js/supabase.js já contém valores de configuração de um projeto Supabase. Se estiver usando outro projeto, substitua-os pelos valores correspondentes.

A chave pública pode ser utilizada no front-end, desde que as tabelas estejam protegidas por políticas RLS adequadas. Nunca coloque a chave service_role no código do navegador ou em um repositório público.

### 3.2 Criar as tabelas e políticas
1. Abra o SQL Editor do Supabase.
2. Abra o arquivo database/banco.sql.
3. Execute o script no projeto correto.
4. Confira se as tabelas, políticas RLS, função e trigger foram criados sem erros.
O script define as tabelas usuarios, produtos, pedidos e itens_pedido, além de políticas de acesso e uma função de banco de dados para finalização de pedidos.
Execute o script apenas em um banco de dados de desenvolvimento ou demonstração. Antes de executá-lo novamente em um banco existente, revise os objetos que já foram criados para evitar conflitos.

### 3.3 Autenticação demonstrativa por CPF

O módulo js/auth.js transforma o CPF informado em um identificador de e-mail interno no formato:

00000000000@login.fit7.example


O domínio .example é reservado para documentação e exemplos; não é uma caixa de e-mail real. O e-mail informado no cadastro é armazenado como dado de contato nos metadados do usuário.

Para que o cadastro gere uma sessão imediatamente, verifique a configuração de confirmação de e-mail do Supabase. Se a confirmação estiver habilitada, o Supabase poderá criar o usuário sem retornar uma sessão até que a confirmação seja concluída.

Esse mecanismo é exclusivamente demonstrativo. O CPF não deve ser tratado como senha, e a validação de formato implementada no front-end não comprova a existência ou a titularidade de um CPF.

# 4. Executar o projeto localmente

Como o projeto utiliza módulos JavaScript e chamadas ao Supabase, abra-o por meio de um servidor HTTP local. Não é recomendado abrir os arquivos diretamente com file://.

Uma opção é utilizar a extensão Live Server no Visual Studio Code:
1. Abra a pasta do projeto no Visual Studio Code.
2. Instale a extensão Live Server, caso ainda não esteja instalada.
3. Clique com o botão direito em index.html.
4. Selecione Open with Live Server.
5. Acesse o endereço local apresentado pelo servidor.
Também é possível utilizar outro servidor HTTP local equivalente.

# 5. Fluxo de uso para demonstração
1. Abra a página inicial e consulte o cardápio.
2. Selecione um produto e adicione-o à sacola.
3. Acesse cadastro.html e crie uma conta com dados inteiramente fictícios.
4. Acesse login.html e entre com o CPF e a senha cadastrados, depois de corrigir a importação indicada na seção 4.
5. Acesse a sacola e confira os produtos e os valores.
6. Teste o logout depois que o controle visual estiver conectado à função sair().

## 6. Observações e limitações
- O projeto tem finalidade acadêmica e demonstrativa.
- Não insira CPF, e-mail, telefone, endereço ou senha reais.
- A sacola é armazenada no LocalStorage do navegador.
- A finalização do pedido em pedido.html é demonstrativa e não cria registros nas tabelas pedidos e itens_pedido.
- A função SQL finalizar_pedido está definida em database/banco.sql, mas a interface atual não a chama.
- O fluxo de login da página precisa ser alinhado à função entrarUsuario() existente em js/auth.js.
- A função de logout existe no módulo de autenticação, mas o botão precisa ser integrado à interface.
- Antes de utilizar o sistema em produção, implemente validações no servidor, políticas de segurança revisadas, tratamento adequado de dados pessoais, recuperação de senha e um fluxo completo de pedidos e pagamentos.

## 7. Repositório de referência

Projeto anterior: https://github.com/gabrieladesousa/fit7-loja-virtual
