<?php

require_once __DIR__ . '/../config/api.php';

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Rota pública para apresentar imagens dos produtos
if (
    $method === 'GET' &&
    preg_match(
        '#^/product-images/([a-f0-9]{32}\.(?:jpg|png|webp))$#i',
        $path,
        $matches
    )
) {
    $imageFilename = $matches[1];

    require __DIR__ . '/../routes/product-image.php';
    exit;
}

// Proteção CSRF para operações que alteram dados.
require_once __DIR__ . '/../middleware/csrf.php';

if (in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
    verifyCsrfToken();
}

// Rota: GET /csrf-token
if ($method === 'GET' && $path === '/csrf-token') {
    require __DIR__ . '/../routes/csrf-token.php';
    exit;
}

// Rota: GET /categories
if ($method === 'GET' && $path === '/categories') {
    require __DIR__ . '/../routes/categories.php';
    exit;
}

// Rota: GET /products
if ($method === 'GET' && $path === '/products') {
    require __DIR__ . '/../routes/products.php';
    exit;
}

// Rota: POST /contact
if ($method === 'POST' && $path === '/contact') {
    require __DIR__ . '/../routes/contact.php';
    exit;
}

if ($method === 'POST' && $path === '/register') {
    require __DIR__ . '/../routes/register.php';
    exit;
}

if ($method === 'POST' && $path === '/login') {
    require __DIR__ . '/../routes/login.php';
    exit;
}

if ($method === 'GET' && $path === '/me') {
    require __DIR__ . '/../routes/me.php';
    exit;
}

if ($method === 'GET' && $path === '/addresses') {
    require __DIR__ . '/../routes/addresses.php';
    exit;
}

if ($method === 'POST' && $path === '/addresses') {
    require __DIR__ . '/../routes/create-address.php';
    exit;
}

if ($method === 'PUT' && $path === '/addresses') {
    require __DIR__ . '/../routes/update-address.php';
    exit;
}

if ($method === 'DELETE' && $path === '/addresses') {
    require __DIR__ . '/../routes/delete-address.php';
    exit;
}

if ($method === 'POST' && $path === '/logout') {
    require __DIR__ . '/../routes/logout.php';
    exit;
}

if ($method === 'PUT' && $path === '/me') {
    require __DIR__ . '/../routes/update-profile.php';
    exit;
}

if ($method === 'PUT' && $path === '/me/password') {
    require __DIR__ . '/../routes/update-password.php';
    exit;
}

if ($method === 'POST' && $path === '/orders') {
    require __DIR__ . '/../routes/orders.php';
    exit;
}

if ($method === 'GET' && $path === '/orders') {
    require __DIR__ . '/../routes/order-history.php';
    exit;
}

// Rotas administrativas: gestão de produtos
if (
    in_array($method, ['GET', 'POST', 'PUT', 'PATCH'], true)
    && $path === '/admin/products'
) {
    require __DIR__ . '/../routes/admin-products.php';
    exit;
}

// Rotas administrativas: gestão de categorias
if (
    in_array($method, ['GET', 'POST', 'PUT', 'PATCH'], true)
    && $path === '/admin/categories'
) {
    require __DIR__ . '/../routes/admin-categories.php';
    exit;
}

// Rotas administrativas: gestão de encomendas
if (
    in_array($method, ['GET', 'PATCH'], true)
    && $path === '/admin/orders'
) {
    require __DIR__ . '/../routes/admin-orders.php';
    exit;
}

 // Rotas administrativas: gestão de utilizadores
if (
    in_array($method, ['GET', 'PATCH'], true)
    && $path === '/admin/users'
) {
    require __DIR__ . '/../routes/admin-users.php';
    exit;
}


// Rota não encontrada
http_response_code(404);

echo json_encode([
    'success' => false,
    'message' => 'Rota não encontrada.'
], JSON_UNESCAPED_UNICODE);
