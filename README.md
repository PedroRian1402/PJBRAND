# PJBRAND

Aplicação de comércio eletrónico desenvolvida no âmbito de um projeto académico, com o objetivo de disponibilizar uma loja online para consulta de produtos, gestão de carrinho, realização de encomendas e administração da plataforma.

## Funcionalidades

### Área pública
- Página inicial com apresentação da loja e produtos em destaque.
- Consulta do catálogo de produtos.
- Pesquisa, filtragem por categoria, preço e ordenação de produtos.
- Consulta dos detalhes dos produtos.
- Consulta de categorias.
- Página institucional Sobre.
- Formulário de Contactos para envio de mensagens.

### Área de cliente
- Registo e autenticação de utilizadores.
- Gestão de perfil e palavra-passe.
- Gestão de moradas.
- Carrinho de compras com controlo de quantidades e stock.
- Carrinho isolado por conta de utilizador.
- Finalização de encomendas.
- Métodos de pagamento simulados.
- Consulta do histórico e estado das encomendas.

### Área administrativa
- Acesso à área administrativa e às ferramentas de gestão.
- Gestão de produtos: criação, edição, ativação e desativação.
- Gestão de imagens dos produtos.
- Seleção de produtos em destaque na página inicial.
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
- Fileinfo para validação de ficheiros enviados

### Ferramentas
- Visual Studio Code
- XAMPP
- phpMyAdmin
- Git e GitHub

## Estrutura do projeto

A estrutura seguinte apresenta os principais diretórios e ficheiros da aplicação:

```text
PJBRAND/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── public/
│   │   └── index.php
│   ├── routes/
│   └── uploads/
│       └── products/
│           └── .htaccess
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
├── README.md
└── ...
```

## Requisitos

Para executar o projeto localmente, é necessário ter instalado:

- Node.js e npm.
- PHP.
- MySQL ou MariaDB.
- XAMPP ou uma configuração equivalente de PHP e MySQL.
- Git, caso pretenda clonar o repositório.

O PHP deve ter as extensões necessárias para a ligação à base de dados e processamento das imagens, nomeadamente PDO MySQL, Fileinfo e mbstring.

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

Esta configuração destina-se ao ambiente local de desenvolvimento. Num ambiente de produção, devem ser utilizadas credenciais próprias, seguras e protegidas fora do código-fonte.

### 4. Instalar as dependências do frontend

Na pasta `frontend`, executar:

```bash
npm install
```

### 5. Iniciar o backend

Na raiz do projeto, executar:

```bash
php -S localhost:8000 -t backend/public backend/public/index.php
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
| `products` | Catálogo de produtos, preços, stock e destaque na página inicial. |
| `orders` | Encomendas e respetivos dados de envio. |
| `order_items` | Produtos incluídos em cada encomenda. |
| `payments` | Registo dos pagamentos simulados. |
| `contact_messages` | Mensagens submetidas através do formulário de contactos. |

As relações entre tabelas são asseguradas através de chaves estrangeiras.

## Segurança e permissões

A aplicação implementa várias medidas de segurança:

- Autenticação baseada em sessões PHP.
- Palavras-passe protegidas através de hash com os mecanismos nativos do PHP.
- Consultas à base de dados através de PDO e prepared statements.
- Proteção CSRF nas operações que alteram dados.
- Cookies de sessão com as propriedades HttpOnly e SameSite.
- Verificação do estado ativo das contas.
- Controlo de permissões entre clientes e administradores.
- Verificação das permissões administrativas no backend.
- Cabeçalhos HTTP de segurança.
- Respostas privadas da API sem armazenamento em cache.
- Isolamento do carrinho de compras por conta de utilizador.
- Validação dos ficheiros enviados para a pasta de imagens.
- Limite de 5 MB e dimensões máximas de 6000 × 6000 píxeis para imagens.
- Restrição dos formatos de imagem a JPEG, PNG e WebP.
- Nomes aleatórios para os ficheiros enviados e proteção contra execução de ficheiros PHP na pasta de uploads.

A configuração de CORS e os endereços utilizados estão preparados para o ambiente local de desenvolvimento. Uma eventual implementação em produção exige configuração própria, incluindo HTTPS, cookies seguros e credenciais de base de dados adequadas.

## Pagamentos

A aplicação disponibiliza métodos de pagamento simulados:

- Cartão.
- Referência.
- Pagamento contra entrega.

Não existe integração com gateways de pagamento reais. Os pagamentos são utilizados exclusivamente para demonstrar o processo de encomenda no âmbito do projeto académico.

## Estado do projeto

A aplicação inclui as principais funcionalidades de uma loja online, nomeadamente:

- Catálogo de produtos e categorias.
- Registo, autenticação e gestão de perfil.
- Carrinho e finalização de encomendas.
- Histórico de encomendas.
- Gestão de produtos, categorias, encomendas e utilizadores.
- Gestão de imagens e produtos em destaque.
- Páginas institucionais e formulário de contactos.
- Medidas de segurança e validação de operações.

O desenvolvimento funcional encontra-se concluído. O projeto está na fase de revisão final, dedicada à documentação, aos testes, à segurança e à validação visual e responsiva.

## Autor

Projeto desenvolvido no âmbito de um trabalho académico.

**Repositório:** [PJBRAND no GitHub](https://github.com/PedroRian1402/PJBRAND)
