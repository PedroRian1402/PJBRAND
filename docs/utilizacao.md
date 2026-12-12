# Guia de utilização da PJBRAND

Este documento apresenta as principais funcionalidades da aplicação PJBRAND e explica como utilizá-las nas áreas pública, de cliente e de administração.

## 1. Aceder à aplicação

Para utilizar a aplicação em ambiente local, é necessário iniciar os serviços do backend e do frontend.

- **Frontend:** `http://localhost:5173`
- **Backend/API:** `http://localhost:8000`

Depois de iniciar os dois serviços, aceder ao endereço do frontend através do navegador.

## 2. Área pública

### 2.1. Página inicial

A página inicial apresenta os principais elementos da loja, incluindo os produtos selecionados para destaque.

O utilizador pode consultar os produtos apresentados e aceder ao catálogo ou às restantes páginas da aplicação.

### 2.2. Consultar produtos

O catálogo permite consultar os produtos disponíveis na loja.

O utilizador pode:

- Consultar os produtos apresentados.
- Pesquisar produtos por nome, categoria ou descrição.
- Filtrar produtos por categoria e preço.
- Ordenar os resultados.
- Abrir a página de detalhe de um produto.
- Consultar informações como preço, descrição e stock disponível.

Apenas são apresentados produtos ativos associados a categorias ativas.

Na página de detalhe, é possível consultar a informação do produto, selecionar a quantidade pretendida e adicioná-lo ao carrinho, respeitando o stock disponível.

### 2.3. Página Sobre

A página Sobre apresenta informações sobre a PJBRAND, a sua identidade e os princípios que orientam a loja.

### 2.4. Página Contactos

A página Contactos disponibiliza um formulário para envio de mensagens.

O utilizador deve preencher o nome, endereço de email, assunto e mensagem.

Após a submissão, os dados são validados e guardados na base de dados da aplicação.

O formulário não representa um sistema de envio automático de emails.

## 3. Área de cliente

### 3.1. Registo de conta

Os novos utilizadores podem criar uma conta através da página de registo.

É necessário preencher os dados solicitados, incluindo nome, endereço de email e palavra-passe.

Após o registo, o utilizador pode iniciar sessão com as credenciais criadas.

### 3.2. Iniciar e terminar sessão

Na página de login, o utilizador deve introduzir o endereço de email e a palavra-passe.

Depois de iniciar sessão, pode aceder às funcionalidades associadas à sua conta.

A sessão pode ser terminada através da opção de terminar sessão disponibilizada na aplicação.

### 3.3. Carrinho de compras

O carrinho permite adicionar produtos e preparar uma encomenda.

O utilizador pode:

- Adicionar produtos ao carrinho.
- Consultar os produtos selecionados.
- Alterar as quantidades.
- Remover produtos.
- Consultar o subtotal e o total apresentado.

O carrinho é guardado localmente no navegador, permitindo manter os artigos selecionados entre visitas.

Os dados do carrinho são separados por conta de utilizador. Os visitantes e os utilizadores autenticados têm armazenamento independente, evitando a partilha do carrinho entre diferentes contas.

As quantidades disponíveis respeitam o stock dos produtos.

### 3.4. Finalizar uma encomenda

No checkout, o utilizador deve preencher os dados necessários para a entrega e selecionar o método de pagamento disponível.

A aplicação disponibiliza os seguintes métodos:

- Cartão.
- Referência.
- Pagamento contra entrega.

Após confirmar a encomenda, os dados são enviados para o backend e registados na base de dados.

O processo inclui:

- Validação dos produtos e do stock disponível.
- Cálculo dos preços com base nos dados da base de dados.
- Registo da encomenda e dos respetivos produtos.
- Registo dos dados do pagamento.
- Atualização do stock.

O custo de envio apresentado atualmente é gratuito.

**Nota:** Os métodos de pagamento são simulados. A aplicação não está ligada a gateways ou serviços reais de pagamento.

### 3.5. Perfil e gestão de moradas

Na área de perfil, o utilizador pode:

- Consultar e atualizar o nome e o endereço de email.
- Alterar a palavra-passe, mediante validação da palavra-passe atual.
- Adicionar novas moradas.
- Editar moradas existentes.
- Eliminar moradas, mediante confirmação.

As operações sobre os dados pessoais e as moradas são realizadas na conta autenticada.

### 3.6. Histórico de encomendas

O utilizador pode consultar o histórico das encomendas efetuadas através da sua conta.

É possível consultar informações sobre as encomendas, os produtos, os valores, o pagamento e o estado de cada encomenda.

## 4. Área de administração

A área de administração destina-se aos utilizadores com o perfil de administrador.

O acesso às páginas administrativas está protegido e requer uma sessão válida com permissões de administrador.

### 4.1. Acesso à administração

A aplicação disponibiliza uma área administrativa com acesso às funcionalidades de gestão da loja.

O dashboard constitui a página de entrada desta área. As operações de gestão são realizadas nas respetivas páginas administrativas.

### 4.2. Gestão de produtos

Na página de gestão de produtos, o administrador pode:

- Consultar a lista de produtos, incluindo produtos inativos.
- Pesquisar produtos.
- Criar novos produtos.
- Editar os dados dos produtos existentes.
- Ativar e desativar produtos.
- Definir preços, stock e categoria.
- Carregar ou substituir imagens dos produtos.
- Selecionar os produtos que aparecem em destaque na página inicial.

O carregamento de imagens aceita os formatos JPEG, PNG e WebP, com um limite máximo de 5 MB e dimensões máximas de 6000 × 6000 píxeis.

Os produtos inativos deixam de estar disponíveis no catálogo público.

### 4.3. Gestão de categorias

Na página de gestão de categorias, o administrador pode:

- Consultar as categorias existentes.
- Pesquisar categorias.
- Criar novas categorias.
- Editar o nome e a descrição.
- Ativar e desativar categorias.

Uma categoria que tenha produtos ativos associados não pode ser desativada. É necessário desativar primeiro os produtos associados.

As categorias inativas deixam de aparecer no catálogo público.

### 4.4. Gestão de encomendas

Na página de gestão de encomendas, o administrador pode:

- Consultar as encomendas registadas.
- Pesquisar encomendas por identificador ou dados do cliente.
- Filtrar encomendas pelo estado.
- Consultar os detalhes de cada encomenda.
- Consultar os dados do cliente, entrega, produtos e pagamento.
- Atualizar o estado de uma encomenda.

O sistema permite gerir os estados das encomendas de acordo com as regras implementadas.

O cancelamento de uma encomenda elegível repõe automaticamente o stock dos produtos associados. A operação requer confirmação antes de ser executada.

Uma encomenda cancelada não pode ser reativada através da gestão administrativa. Também existem restrições ao cancelamento de encomendas que já se encontram em fases avançadas do processo de entrega.

### 4.5. Gestão de utilizadores

Na página de gestão de utilizadores, o administrador pode:

- Consultar a lista de utilizadores.
- Pesquisar utilizadores.
- Consultar os detalhes de cada conta.
- Alterar o tipo de utilizador entre cliente e administrador.
- Ativar e desativar contas.

As contas desativadas não podem iniciar sessão.

Existem restrições de segurança para proteger as contas administrativas: não é permitido desativar ou retirar permissões de administrador à própria conta através desta funcionalidade, nem desativar ou despromover o último administrador ativo.

## 5. Segurança e permissões

A aplicação implementa mecanismos de proteção para as funcionalidades que exigem autenticação.

- As páginas administrativas estão protegidas por permissões de administrador.
- O backend valida as permissões dos pedidos administrativos.
- As sessões PHP são utilizadas para manter a autenticação dos utilizadores.
- As palavras-passe são armazenadas através de mecanismos de hash.
- As operações que alteram dados são protegidas por um token CSRF.
- As consultas à base de dados utilizam prepared statements através de PDO.
- As contas desativadas não podem iniciar sessão nem continuar a utilizar funcionalidades protegidas.
- Os dados de moradas e encomendas são associados ao utilizador autenticado.
- As operações de encomendas que envolvem várias alterações à base de dados utilizam transações.

## 6. Considerações finais

A PJBRAND disponibiliza funcionalidades de comércio eletrónico para clientes e ferramentas de gestão para administradores.

A aplicação foi desenvolvida com React, TypeScript, PHP e MySQL, tendo como objetivo demonstrar o funcionamento de uma loja online com catálogo, autenticação, carrinho, checkout, encomendas e administração.

Os pagamentos são simulados e destinam-se exclusivamente a fins de demonstração e desenvolvimento.
