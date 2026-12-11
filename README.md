# PJBRAND

Aplicação de comércio eletrónico desenvolvida no âmbito de um projeto académico, com o objetivo de disponibilizar uma loja online para consulta de produtos, gestão de carrinho, realização de encomendas e administração da plataforma.

## Funcionalidades

### Área de cliente

- Registo e autenticação de utilizadores.
- Gestão de perfil e palavra-passe.
- Consulta de categorias e produtos.
- Consulta dos detalhes dos produtos.
- Carrinho de compras com controlo de quantidades e stock.
- Gestão de moradas.
- Finalização de encomendas.
- Métodos de pagamento simulados.
- Consulta do histórico e estado das encomendas.

### Área administrativa

- Dashboard de administração.
- Gestão de produtos: criação, edição, ativação e desativação.
- Gestão de categorias: criação, edição, ativação e desativação.
- Gestão de encomendas: consulta de detalhes e atualização de estados.
- Gestão de utilizadores: consulta, alteração de permissões e ativação ou desativação de contas.
- Proteção das funcionalidades administrativas através de autenticação e autorização.

## Tecnologias utilizadas

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- Bootstrap 5
- Bootstrap Icons
- Axios

### Backend

- PHP
- MySQL
- PDO
- API REST com respostas JSON
- Sessões PHP para autenticação

### Ferramentas

- Visual Studio Code
- XAMPP
- phpMyAdmin
- Git e GitHub

## Estrutura do projeto

```text
PJBRAND/
├── backend/
│   ├── config/
│   │   ├── api.php
│   │   ├── database.php
│   │   └── session.php
│   ├── middleware/
│   │   └── auth.php
│   ├── public/
│   │   └── index.php
│   ├── routes/
│   │   ├── addresses.php
│   │   ├── admin-categories.php
│   │   ├── admin-orders.php
│   │   ├── admin-products.php
│   │   ├── admin-users.php
│   │   ├── categories.php
│   │   ├── create-address.php
│   │   ├── delete-address.php
│   │   ├── login.php
│   │   ├── logout.php
│   │   ├── me.php
│   │   ├── order-history.php
│   │   ├── orders.php
│   │   ├── products.php
│   │   ├── register.php
│   │   ├── update-address.php
│   │   ├── update-password.php
│   │   └── update-profile.php
│   └── uploads/
├── database/
│   ├── schema.sql
│   └── seeds.sql
├── docs/
│   ├── arquitetura.md
│   ├── instalacao.md
│   └── utilizacao.md
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Footer.css
│   │   │   ├── Footer.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── ScrollToTop.tsx
│   │   ├── context/
│   │   │   ├── AuthContext.tsx
│   │   │   └── CartContext.tsx
│   │   ├── pages/
│   │   │   ├── AdminCategories.tsx
│   │   │   ├── AdminOrders.tsx
│   │   │   ├── AdminProducts.tsx
│   │   │   ├── AdminUsers.tsx
│   │   │   ├── Cart.tsx
│   │   │   ├── Checkout.tsx
│   │   │   ├── Home.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── OrderConfirmation.tsx
│   │   │   ├── ProductDetail.tsx
│   │   │   ├── Products.tsx
│   │   │   ├── Profile.tsx
│   │   │   └── Register.tsx
│   │   ├── services/
│   │   │   ├── addressService.ts
│   │   │   ├── adminCategoryService.ts
│   │   │   ├── adminOrderService.ts
│   │   │   ├── adminProductService.ts
│   │   │   ├── adminUserService.ts
│   │   │   ├── api.ts
│   │   │   ├── authService.ts
│   │   │   ├── categoryService.ts
│   │   │   ├── orderService.ts
│   │   │   ├── productImages.ts
│   │   │   └── productService.ts
│   │   ├── App.css
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── README.md
└── ...
```

## Requisitos

Para executar o projeto localmente, é necessário ter instalado:

- Node.js e npm.
- PHP.
- MySQL ou MariaDB.
- XAMPP (ou uma configuração equivalente de PHP e MySQL).
- Git, caso pretenda clonar o repositório.

## Instalação e configuração

### 1. Obter o projeto

```bash
git clone https://github.com/PedroRian1402/PJBRAND.git
cd PJBRAND
```

### 2. Preparar a base de dados

1. Iniciar o MySQL através do XAMPP.
2. Abrir o phpMyAdmin.
3. Criar uma base de dados com o nome `pjbrand`.
4. Selecionar a base de dados.
5. Importar o ficheiro `database/schema.sql`.
6. Importar o ficheiro `database/seeds.sql`.

### 3. Configurar a ligação à base de dados

Verificar o ficheiro:

`backend/config/database.php`

A configuração utilizada no ambiente local é:

```php
$host = 'localhost';
$dbname = 'pjbrand';
$username = 'root';
$password = '';
```

Se o ambiente utilizar credenciais diferentes, atualizar estes valores.

Esta configuração destina-se ao ambiente local de desenvolvimento. Num ambiente de produção, devem ser utilizadas credenciais próprias e seguras.

### 4. Instalar as dependências do frontend

Na pasta `frontend`, executar:

```bash
npm install
```

### 5. Iniciar o backend

Na raiz do projeto, executar:

```bash
php -S localhost:8000 -t backend/public
```

O backend ficará disponível em:

`http://localhost:8000`

### 6. Iniciar o frontend

Abrir outro terminal, entrar na pasta `frontend` e executar:

```bash
npm run dev
```

O frontend ficará disponível em:

`http://localhost:5173`

## Scripts disponíveis

Na pasta `frontend`, estão disponíveis os seguintes comandos:

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Verifica o TypeScript e cria a versão de produção. |
| `npm run lint` | Executa a análise estática do código. |
| `npm run preview` | Pré-visualiza a versão de produção. |

## Base de dados

A aplicação utiliza uma base de dados MySQL denominada `pjbrand`, composta pelas seguintes tabelas:

| Tabela | Finalidade |
|---|---|
| `users` | Clientes e administradores. |
| `addresses` | Moradas dos utilizadores. |
| `categories` | Categorias dos produtos. |
| `products` | Catálogo de produtos e stock. |
| `orders` | Encomendas e respetivos dados de envio. |
| `order_items` | Produtos incluídos em cada encomenda. |
| `payments` | Registo dos pagamentos simulados. |

As relações entre tabelas são asseguradas através de chaves estrangeiras.

## Segurança e permissões

- Autenticação baseada em sessões PHP.
- Palavras-passe protegidas através dos mecanismos de hash do PHP.
- Consultas à base de dados através de PDO e prepared statements.
- Rotas administrativas protegidas por autenticação e autorização.
- Verificação do estado ativo das contas.
- Controlo de permissões entre clientes e administradores.
- Validação de operações administrativas no backend.

## Pagamentos

A aplicação disponibiliza métodos de pagamento simulados, nomeadamente cartão, referência e pagamento contra entrega.

Não existe integração com gateways de pagamento reais.

## Estado do projeto

A aplicação inclui as principais funcionalidades de uma loja online:

- Catálogo de produtos e categorias.
- Registo, autenticação e gestão de perfil.
- Carrinho e finalização de encomendas.
- Histórico de encomendas.
- Área administrativa para gestão de produtos, categorias, encomendas e utilizadores.

A fase de desenvolvimento funcional e gestão administrativa encontra-se concluída. O projeto está na fase de finalização, dedicada à documentação, aos testes, à revisão de segurança e à validação visual e responsiva.

## Autor

Projeto desenvolvido no âmbito de um trabalho académico.

**Repositório:** [PJBRAND no GitHub](https://github.com/PedroRian1402/PJBRAND)
