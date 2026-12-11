# Guia de utilização da PJBRAND

Este documento apresenta as principais funcionalidades da aplicação PJBRAND e explica como utilizá-las nas áreas de cliente e de administração.

## 1. Aceder à aplicação

Para utilizar a aplicação em ambiente local, é necessário iniciar os serviços do backend e do frontend.

- **Frontend:** `http://localhost:5173`
- **Backend/API:** `http://localhost:8000`

Depois de iniciar os dois serviços, aceder ao endereço do frontend através do navegador.

## 2. Área de cliente

### 2.1. Registo de conta

Os novos utilizadores podem criar uma conta através da página de registo.

É necessário preencher os dados solicitados, incluindo nome, endereço de email e palavra-passe.

Após o registo, o utilizador pode iniciar sessão com as credenciais criadas.

### 2.2. Iniciar e terminar sessão

Na página de login, o utilizador deve introduzir o endereço de email e a palavra-passe.

Depois de iniciar sessão, pode aceder às funcionalidades associadas à sua conta.

A sessão pode ser terminada através da opção de terminar sessão disponibilizada na aplicação.

### 2.3. Consultar produtos

O catálogo permite consultar os produtos disponíveis na loja.

O utilizador pode:

- Consultar os produtos apresentados.
- Navegar pelas categorias disponíveis.
- Abrir a página de detalhe de um produto.
- Consultar informações como preço, descrição e stock disponível.

Apenas são apresentados produtos ativos associados a categorias ativas.

### 2.4. Carrinho de compras

O carrinho permite adicionar produtos e preparar uma encomenda.

O utilizador pode:

- Adicionar produtos ao carrinho.
- Consultar os produtos selecionados.
- Alterar as quantidades.
- Remover produtos.
- Consultar o subtotal e o total apresentado.

O carrinho é guardado localmente no navegador, permitindo manter os artigos selecionados entre visitas.

### 2.5. Finalizar uma encomenda

No checkout, o utilizador deve preencher os dados necessários para a entrega e selecionar o método de pagamento disponível.

A aplicação disponibiliza os seguintes métodos:

- Cartão.
- Referência.
- Pagamento contra entrega.

Após confirmar a encomenda, os dados são enviados para o backend e registados na base de dados.

O processo inclui o registo da encomenda, dos respetivos produtos e dos dados de pagamento, bem como a atualização do stock.

**Nota:** Os métodos de pagamento são simulados. A aplicação não está ligada a gateways ou serviços reais de pagamento.

### 2.6. Perfil e histórico de encomendas

Na área de perfil, o utilizador pode consultar os dados da sua conta e o histórico de encomendas.

O histórico permite consultar as encomendas efetuadas e acompanhar o respetivo estado.

## 3. Área de administração

A área de administração destina-se aos utilizadores com o perfil de administrador.

O acesso às páginas administrativas está protegido e requer uma sessão válida com permissões de administrador.

### 3.1. Dashboard

O dashboard funciona como ponto de entrada para as funcionalidades de gestão da loja.

A partir desta área, é possível aceder à gestão de:

- Produtos.
- Categorias.
- Encomendas.
- Utilizadores.

### 3.2. Gestão de produtos

Na página de gestão de produtos, o administrador pode:

- Consultar a lista de produtos, incluindo produtos inativos.
- Pesquisar produtos.
- Criar novos produtos.
- Editar os dados dos produtos existentes.
- Ativar e desativar produtos.
- Definir preços, stock e categoria.

Os produtos inativos deixam de estar disponíveis no catálogo público.

### 3.3. Gestão de categorias

Na página de gestão de categorias, o administrador pode:

- Consultar as categorias existentes.
- Pesquisar categorias.
- Criar novas categorias.
- Editar o nome e a descrição.
- Ativar e desativar categorias.

Uma categoria que tenha produtos ativos associados não pode ser desativada. É necessário desativar primeiro os produtos associados.

As categorias inativas deixam de aparecer no catálogo público.

### 3.4. Gestão de encomendas

Na página de gestão de encomendas, o administrador pode:

- Consultar as encomendas registadas.
- Pesquisar encomendas por identificador ou dados do cliente.
- Filtrar encomendas pelo estado.
- Consultar os detalhes de cada encomenda.
- Consultar os dados do cliente, entrega, produtos e pagamento.
- Atualizar o estado de uma encomenda.

O sistema permite gerir os estados das encomendas de acordo com as regras implementadas.

O cancelamento de uma encomenda elegível repõe automaticamente o stock dos produtos associados. A operação requer confirmação antes de ser executada.

Uma encomenda cancelada não pode ser reativada através da gestão administrativa.

### 3.5. Gestão de utilizadores

Na página de gestão de utilizadores, o administrador pode:

- Consultar a lista de utilizadores.
- Pesquisar utilizadores.
- Consultar os detalhes de cada conta.
- Alterar o tipo de utilizador entre cliente e administrador.
- Ativar e desativar contas.

As contas desativadas não podem iniciar sessão.

Existem restrições de segurança para proteger as contas administrativas: não é permitido desativar ou retirar permissões de administrador à própria conta através desta funcionalidade, nem desativar ou despromover o último administrador ativo.

## 4. Segurança e permissões

A aplicação implementa mecanismos de proteção para as funcionalidades que exigem autenticação.

- As páginas administrativas estão protegidas por permissões de administrador.
- O backend valida as permissões dos pedidos administrativos.
- As palavras-passe são armazenadas de forma protegida.
- As operações sobre a base de dados utilizam consultas preparadas através de PDO.
- As contas desativadas não podem iniciar sessão.
- As operações de encomendas que envolvem várias alterações à base de dados utilizam transações.

## 5. Considerações finais

A PJBRAND disponibiliza funcionalidades de comércio eletrónico para clientes e ferramentas de gestão para administradores.

A aplicação foi desenvolvida com React, TypeScript, PHP e MySQL, tendo como objetivo demonstrar o funcionamento de uma loja online com catálogo, autenticação, carrinho, checkout, encomendas e administração.

Os pagamentos são simulados e destinam-se exclusivamente a fins de demonstração e desenvolvimento.