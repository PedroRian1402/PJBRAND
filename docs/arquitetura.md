# Arquitetura da PJBRAND

## 1. Visão geral

A PJBRAND é uma aplicação de comércio eletrónico desenvolvida com React, TypeScript, PHP e MySQL.

A aplicação está dividida em duas partes principais:

- **Frontend:** responsável pela interface gráfica e pela interação com os utilizadores.
- **Backend:** responsável pelo processamento dos pedidos, autenticação, regras de negócio, validação de dados e comunicação com a base de dados.

A comunicação entre o frontend e o backend é realizada através de uma API REST que utiliza HTTP e respostas em formato JSON.

## 2. Estrutura geral do projeto

O projeto está organizado da seguinte forma:

```text
PJBRAND/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── public/
│   ├── routes/
│   └── uploads/
│       └── products/
├── database/
│   ├── schema.sql
│   └── seeds.sql
├── docs/
│   ├── arquitetura.md
│   ├── instalacao.md
│   └── utilizacao.md
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
└── README.md
```

## 3. Frontend

O frontend foi desenvolvido com React e TypeScript, utilizando Vite como ferramenta de desenvolvimento e construção da aplicação.

A pasta `frontend/src/` contém os principais elementos da interface.

### 3.1. Organização do frontend

| Pasta ou ficheiro | Responsabilidade |
|---|---|
| `components/` | Componentes reutilizáveis, como Navbar, Footer, rotas protegidas e diálogos de confirmação. |
| `context/` | Gestão de estado partilhado, nomeadamente autenticação e carrinho. |
| `pages/` | Páginas públicas, de cliente e administrativas. |
| `services/` | Comunicação com a API e organização das operações sobre os dados. |
| `App.tsx` | Organização das rotas e estrutura principal da aplicação. |
| `main.tsx` | Ponto de entrada do frontend. |
| `App.css` e `index.css` | Estilos gerais da aplicação. |

### 3.2. Páginas principais

As páginas estão organizadas em `frontend/src/pages/`.

Incluem:

**Área pública**
- Página inicial.
- Catálogo de produtos.
- Detalhes dos produtos.
- Página Sobre.
- Página Contactos.

**Área de cliente**
- Registo e autenticação.
- Perfil do utilizador.
- Carrinho de compras.
- Checkout.
- Confirmação de encomenda.
- Histórico de encomendas.

**Área administrativa**
- Gestão de produtos.
- Gestão de categorias.
- Gestão de encomendas.
- Gestão de utilizadores.

### 3.3. Contextos

A aplicação utiliza React Context para partilhar informação entre componentes.

- `AuthContext.tsx`: gere o estado de autenticação, os dados do utilizador e a inicialização da sessão e do token CSRF.
- `CartContext.tsx`: gere o estado do carrinho de compras e a sua persistência no armazenamento local do navegador.

O carrinho utiliza chaves de armazenamento diferentes para visitantes e utilizadores autenticados, permitindo manter os dados de cada conta isolados.

### 3.4. Serviços

A pasta `frontend/src/services/` centraliza a comunicação com o backend.

Entre os principais serviços encontram-se:

- `api.ts`: configuração do Axios, comunicação HTTP e envio automático do token CSRF nos pedidos que alteram dados.
- `authService.ts`: operações de autenticação e gestão da sessão.
- `productService.ts`: consulta de produtos.
- `productImages.ts`: construção dos endereços das imagens dos produtos.
- `categoryService.ts`: consulta de categorias.
- `addressService.ts`: gestão de moradas.
- `orderService.ts`: operações relacionadas com encomendas.
- `adminProductService.ts`: operações administrativas sobre produtos.
- `adminCategoryService.ts`: operações administrativas sobre categorias.
- `adminOrderService.ts`: operações administrativas sobre encomendas.
- `adminUserService.ts`: operações administrativas sobre utilizadores.

## 4. Backend

O backend foi desenvolvido em PHP e disponibiliza uma API REST para o frontend.

A organização está dividida em várias pastas, de acordo com a responsabilidade de cada conjunto de ficheiros.

### 4.1. Configuração

A pasta `backend/config/` contém os ficheiros de configuração.

- `database.php`: estabelece a ligação à base de dados MySQL através de PDO.
- `api.php`: configura as respostas JSON, os cabeçalhos CORS, os cabeçalhos de segurança e o tratamento de pedidos OPTIONS.
- `session.php`: contém a configuração das sessões PHP.

### 4.2. Ponto de entrada da API

O ficheiro `backend/public/index.php` funciona como ponto de entrada da API.

É responsável por:

1. Carregar a configuração da API.
2. Identificar o método HTTP utilizado.
3. Identificar o caminho solicitado.
4. Encaminhar o pedido para o ficheiro PHP correspondente na pasta `routes/`.
5. Aplicar a proteção CSRF aos pedidos que alteram dados.
6. Devolver uma resposta de erro 404 quando a rota não existe.

A rota de imagens dos produtos é tratada separadamente, permitindo disponibilizar as imagens sem iniciar uma sessão PHP.

### 4.3. Rotas

A pasta `backend/routes/` contém os ficheiros responsáveis pelo processamento dos pedidos da API.

As rotas estão organizadas por funcionalidades:

**Produtos e categorias**
- Consulta de produtos ativos.
- Consulta de categorias ativas.
- Consulta e gestão administrativa de produtos.
- Consulta e gestão administrativa de categorias.

**Autenticação e utilizadores**
- Registo.
- Login e logout.
- Consulta da sessão atual.
- Atualização do perfil.
- Atualização da palavra-passe.

**Moradas**
- Consulta.
- Criação.
- Atualização.
- Eliminação.

**Encomendas**
- Criação de encomendas.
- Consulta do histórico de encomendas.
- Consulta dos detalhes das encomendas.
- Registo de pagamentos simulados.
- Gestão administrativa dos estados das encomendas.

**Administração**
- Consulta e gestão de produtos.
- Consulta e gestão de categorias.
- Consulta e atualização do estado das encomendas.
- Consulta e gestão de utilizadores.

**Contactos**
- Receção e validação das mensagens submetidas através do formulário de contactos.
- Armazenamento das mensagens na base de dados.

**Proteção e imagens**
- Disponibilização do token CSRF.
- Consulta pública das imagens dos produtos.

### 4.4. Middleware

A pasta `backend/middleware/` contém os mecanismos de proteção das operações da API.

- `auth.php`: disponibiliza as funções de autenticação e autorização.
  - `requireAuth()`: verifica se existe uma sessão autenticada e se a conta continua ativa.
  - `requireAdmin()`: verifica se o utilizador autenticado tem permissões de administrador.
- `csrf.php`: verifica o token CSRF enviado nos pedidos que alteram dados, protegendo as operações contra pedidos não autorizados.

### 4.5. Uploads e imagens

A pasta `backend/uploads/products/` armazena as imagens dos produtos enviadas através da área administrativa.

O carregamento das imagens inclui:

- Aceitação dos formatos JPEG, PNG e WebP.
- Limite máximo de 5 MB por imagem.
- Validação do formato através da identificação do conteúdo do ficheiro.
- Validação das dimensões, com um máximo de 6000 × 6000 píxeis.
- Geração de nomes aleatórios para os ficheiros.
- Remoção controlada de imagens substituídas.

As imagens são disponibilizadas através da rota pública `/product-images/{filename}`.

A pasta contém também um ficheiro `.htaccess` que impede a listagem do diretório e bloqueia a execução de ficheiros PHP.

## 5. Base de dados

A aplicação utiliza MySQL para armazenar os dados.

A base de dados chama-se `pjbrand` e a sua estrutura está definida em `database/schema.sql`.

O ficheiro `database/seeds.sql` contém os dados iniciais utilizados na preparação da aplicação.

As principais tabelas são:

| Tabela | Responsabilidade |
|---|---|
| `users` | Armazena os dados dos clientes e administradores. |
| `addresses` | Armazena as moradas dos utilizadores. |
| `categories` | Armazena as categorias dos produtos. |
| `products` | Armazena os produtos, preços, stock, imagens e indicação de destaque. |
| `orders` | Armazena as encomendas e os dados de envio. |
| `order_items` | Armazena os produtos associados a cada encomenda. |
| `payments` | Armazena os dados dos pagamentos simulados. |
| `contact_messages` | Armazena as mensagens submetidas através do formulário de contactos. |

As tabelas estão relacionadas através de chaves primárias e estrangeiras.

## 6. Comunicação entre frontend e backend

A comunicação é realizada através de pedidos HTTP à API.

O frontend utiliza Axios para enviar pedidos e receber respostas JSON.

Os principais métodos HTTP utilizados são:

| Método | Finalidade |
|---|---|
| `GET` | Consultar dados. |
| `POST` | Criar registos e iniciar operações. |
| `PUT` | Atualizar dados existentes. |
| `PATCH` | Atualizar parcialmente determinados dados. |
| `DELETE` | Eliminar registos. |

O backend está configurado para aceitar pedidos do frontend executado em `http://localhost:5173`, incluindo pedidos com credenciais para permitir a utilização de sessões PHP.

Os pedidos que alteram dados incluem um token CSRF enviado através do cabeçalho `X-CSRF-Token`.

## 7. Autenticação e permissões

A autenticação utiliza sessões PHP, mantendo a informação da sessão no servidor e utilizando cookies para identificar o utilizador autenticado.

Existem dois tipos de utilizador:

- Cliente.
- Administrador.

As funcionalidades administrativas estão protegidas tanto no frontend como no backend.

O frontend utiliza o componente `ProtectedRoute.tsx` para controlar o acesso às páginas protegidas.

No backend, as funções `requireAuth()` e `requireAdmin()` verificam a autenticação e as permissões antes de permitir o acesso às operações protegidas.

As contas desativadas não podem continuar a utilizar as funcionalidades que exigem autenticação.

## 8. Fluxo geral de funcionamento

O funcionamento geral da aplicação pode ser representado através dos seguintes passos:

1. O utilizador acede à aplicação através do frontend.
2. O frontend apresenta as páginas e funcionalidades disponíveis.
3. Quando necessário, o frontend envia pedidos HTTP à API.
4. O ficheiro `index.php` identifica e encaminha cada pedido.
5. Nas operações que alteram dados, o backend verifica o token CSRF.
6. O backend executa a operação solicitada e aplica as regras de negócio.
7. Quando necessário, o backend comunica com a base de dados MySQL através de PDO.
8. O backend devolve uma resposta JSON.
9. O frontend processa a resposta e atualiza a interface.

## 9. Processamento de encomendas e pagamentos

O processo de checkout permite ao cliente finalizar uma encomenda após selecionar os produtos, as quantidades e os dados de envio.

O backend processa a criação da encomenda através de uma operação transacional na base de dados, registando:

- Os dados da encomenda.
- Os produtos e respetivas quantidades.
- Os dados do pagamento selecionado.
- A atualização do stock dos produtos.

O backend valida novamente os produtos, os preços e o stock na base de dados, não dependendo dos valores enviados pelo frontend para calcular o total da encomenda.

A aplicação disponibiliza métodos de pagamento simulados: cartão, referência e pagamento contra entrega.

Não existe integração com gateways de pagamento reais.

A área administrativa permite consultar as encomendas e atualizar os seus estados, incluindo o tratamento do cancelamento e a reposição do stock quando aplicável.

## 10. Segurança

A aplicação implementa várias medidas de segurança, nomeadamente:

- Autenticação através de sessões PHP.
- Palavras-passe protegidas com hash.
- Consultas à base de dados através de PDO e prepared statements.
- Proteção CSRF nas operações que alteram dados.
- Cookies de sessão com as propriedades HttpOnly e SameSite.
- Verificação do estado ativo das contas.
- Controlo de permissões entre clientes e administradores.
- Cabeçalhos HTTP de segurança.
- Respostas privadas da API sem armazenamento em cache.
- Isolamento do carrinho por conta de utilizador.
- Validação dos ficheiros enviados para a pasta de imagens.

A configuração atual destina-se ao ambiente local de desenvolvimento. Uma implementação em produção exige configuração própria, incluindo HTTPS, cookies seguros e credenciais de base de dados adequadas.

## 11. Tecnologias da arquitetura

| Tecnologia | Utilização |
|---|---|
| React | Construção da interface. |
| TypeScript | Tipagem estática no frontend. |
| Vite | Desenvolvimento e construção do frontend. |
| React Router | Navegação entre páginas. |
| Bootstrap | Estilos e componentes visuais. |
| Bootstrap Icons | Ícones da interface. |
| Axios | Comunicação HTTP entre frontend e backend. |
| PHP | Processamento do backend. |
| MySQL | Gestão da base de dados. |
| PDO | Comunicação entre PHP e MySQL. |
| Fileinfo | Validação do tipo dos ficheiros enviados. |
