<?php

function requireAuth(): array
{
    if (
        !isset($_SESSION['user']) ||
        !is_array($_SESSION['user'])
    ) {
        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'É necessário iniciar sessão.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    return $_SESSION['user'];
}

function requireAdmin(): array
{
    $user = requireAuth();

    if (($user['tipo_utilizador'] ?? '') !== 'administrador') {
        http_response_code(403);

        echo json_encode([
            'success' => false,
            'message' => 'Não tem permissões para aceder a esta área.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    return $user;
}
