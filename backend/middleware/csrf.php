<?php

function verifyCsrfToken(): void
{
    $sessionToken = $_SESSION['csrf_token'] ?? '';
    $requestToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';

    if (
        !is_string($sessionToken) ||
        !is_string($requestToken) ||
        $sessionToken === '' ||
        $requestToken === '' ||
        !hash_equals($sessionToken, $requestToken)
    ) {
        http_response_code(403);

        echo json_encode([
            'success' => false,
            'message' => 'Pedido rejeitado por motivos de segurança. Atualiza a página e tenta novamente.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }
}