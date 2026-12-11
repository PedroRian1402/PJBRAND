<?php

function requireAuth(): array
{
    if (
        !isset($_SESSION['user']) ||
        !is_array($_SESSION['user']) ||
        !isset($_SESSION['user']['id'])
    ) {
        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'É necessário iniciar sessão.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Garantir que a ligação à base de dados está disponível.
    global $pdo;

    require_once __DIR__ . '/../config/database.php';

    // Consultar os dados atuais do utilizador.
    $stmt = $pdo->prepare(
        'SELECT id, nome, email, tipo_utilizador, ativo
         FROM users
         WHERE id = :id
         LIMIT 1'
    );

    $stmt->execute([
        'id' => (int) $_SESSION['user']['id']
    ]);

    $user = $stmt->fetch();

    // Rejeitar sessões de contas inexistentes ou desativadas.
    if (!$user || (int) $user['ativo'] !== 1) {
        $_SESSION = [];

        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();

            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }

        session_destroy();

        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'Esta conta encontra-se desativada ou já não existe.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Atualizar a sessão com os dados atuais da base de dados.
    $_SESSION['user'] = [
        'id' => (int) $user['id'],
        'nome' => $user['nome'],
        'email' => $user['email'],
        'tipo_utilizador' => $user['tipo_utilizador']
    ];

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
