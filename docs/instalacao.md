# Guia de instalação da PJBRAND

Este documento descreve os passos necessários para instalar, configurar e executar a aplicação PJBRAND num ambiente local de desenvolvimento.

## 1. Requisitos

Antes de iniciar a instalação, é necessário ter instaladas as seguintes ferramentas:

- **Node.js e npm:** para instalar as dependências e executar o frontend.
- **PHP:** para executar o backend.
- **MySQL ou MariaDB:** para armazenar os dados da aplicação.
- **XAMPP:** recomendado para disponibilizar o PHP, o MySQL e o phpMyAdmin.
- **Git:** para obter o código-fonte através do GitHub.
- **Visual Studio Code:** recomendado para editar os ficheiros do projeto.

O PHP deve ter as seguintes extensões ativas:

- PDO MySQL.
- Fileinfo.
- mbstring.

## 2. Obter o projeto

Abrir um terminal e executar:

```bash
git clone https://github.com/PedroRian1402/PJBRAND.git
```

Entrar na pasta do projeto:

```bash
cd PJBRAND
```

## 3. Preparar a base de dados

### 3.1. Iniciar o MySQL

1. Abrir o XAMPP Control Panel.
2. Iniciar o serviço MySQL.
3. Abrir o phpMyAdmin através de `http://localhost/phpmyadmin`.

### 3.2. Criar a base de dados

1. Criar uma nova base de dados com o nome `pjbrand`.
2. Selecionar a base de dados criada.
3. Importar o ficheiro `database/schema.sql`.
4. Depois de concluída a importação, importar `database/seeds.sql`.

O ficheiro `schema.sql` cria a estrutura das tabelas e respetivos relacionamentos.

O ficheiro `seeds.sql` insere os dados iniciais definidos para a aplicação.

## 4. Configurar a ligação à base de dados

Abrir o ficheiro:

`backend/config/database.php`

A configuração utilizada no ambiente local de desenvolvimento é:

```php
$host = 'localhost';
$dbname = 'pjbrand';
$username = 'root';
$password = '';
```

Caso o MySQL utilize credenciais diferentes, atualizar os valores correspondentes.

Esta configuração destina-se ao ambiente local. Num ambiente de produção, devem ser utilizadas credenciais próprias, seguras e protegidas fora do código-fonte.

## 5. Instalar as dependências do frontend

Abrir um terminal na raiz do projeto e entrar na pasta `frontend`:

```bash
cd frontend
```

Instalar as dependências:

```bash
npm install
```

Este comando instala as bibliotecas necessárias, de acordo com o ficheiro `package.json`.

## 6. Executar a aplicação

Para executar a aplicação localmente, é necessário iniciar o backend e o frontend em terminais separados.

### 6.1. Iniciar o backend

Abrir um terminal na raiz do projeto e executar:

```bash
php -S localhost:8000 -t backend/public backend/public/index.php
```

Este comando inicia o servidor PHP e utiliza `backend/public/index.php` como ponto de entrada e encaminhamento dos pedidos da API.

A API ficará disponível em:

`http://localhost:8000`

### 6.2. Iniciar o frontend

Abrir outro terminal, entrar na pasta `frontend` e executar:

```bash
npm run dev
```

O frontend ficará disponível em:

`http://localhost:5173`

## 7. Configuração da comunicação

O ficheiro `backend/config/api.php` configura os cabeçalhos CORS para permitir a comunicação entre o frontend e o backend.

No ambiente local, a origem autorizada é:

`http://localhost:5173`

O frontend utiliza Axios para comunicar com a API através de:

`http://localhost:8000`

A comunicação utiliza pedidos HTTP e respostas em formato JSON.

A autenticação utiliza sessões PHP e cookies para manter a identificação dos utilizadores entre pedidos.

A proteção CSRF está integrada na comunicação: o frontend obtém automaticamente um token e envia-o nos pedidos que alteram dados.

## 8. Verificação da instalação

Depois de iniciar os dois servidores:

1. Confirmar que o MySQL está em execução.
2. Confirmar que o backend iniciou sem erros.
3. Abrir `http://localhost:5173` no navegador.
4. Verificar se a página inicial da PJBRAND é apresentada.
5. Consultar as categorias e os produtos.
6. Testar o registo e a autenticação.
7. Testar o carrinho de compras.
8. Confirmar o funcionamento das restantes funcionalidades.

## 9. Comandos úteis

Os seguintes comandos podem ser executados na pasta `frontend`:

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Verifica o TypeScript e cria a versão de produção. |
| `npm run lint` | Executa a análise estática do código. |
| `npm run preview` | Pré-visualiza a versão de produção. |

Para verificar a sintaxe dos ficheiros PHP, pode utilizar-se:

```bash
php -l caminho/do/ficheiro.php
```

Para consultar as extensões PHP ativas:

```bash
php -m
```

## 10. Notas importantes

- O MySQL tem de estar em execução enquanto a aplicação utiliza a base de dados.
- O backend e o frontend devem permanecer em execução em terminais separados.
- Os endereços e as configurações apresentados correspondem ao ambiente local de desenvolvimento.
- Os métodos de pagamento disponibilizados pela aplicação são simulados.
- Não existe integração com gateways de pagamento reais.
- A aplicação não deve ser colocada em produção utilizando diretamente as credenciais e configurações de desenvolvimento apresentadas neste documento.
- Uma implementação em produção exige configuração própria, incluindo HTTPS, cookies de sessão seguros, CORS adequado e credenciais de base de dados protegidas.
