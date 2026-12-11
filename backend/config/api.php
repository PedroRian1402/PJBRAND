<?php

$requestMethod = $_SERVER['REQUEST_METHOD'];
$requestPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Não iniciar sessões para pedidos públicos de imagens.
$isProductImageRequest = (
    $requestMethod === 'GET' &&
    preg_match(
        '#^/product-images/[a-f0-9]{32}\.(?:jpg|png|webp)$#i',
        $requestPath
    )
);

if (!$isProductImageRequest) {
    require_once __DIR__ . '/session.php';
}

header('Content-Type: application/json; charset=utf-8');

header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token');

header('Vary: Origin');

// Cabeçalhos de segurança.
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');

// Impedir a cache de respostas da API.
header('Cache-Control: no-store, private');

if ($requestMethod === 'OPTIONS') {
    http_response_code(204);
    exit;
}
