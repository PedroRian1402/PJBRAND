<?php

require_once __DIR__ . '/../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if ($email === '' || $password === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Email e palavra-passe são obrigatórios.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    $stmt = $pdo->prepare(
        'SELECT id, nome, email, password, tipo_utilizador, ativo
         FROM users
         WHERE email = :email'
    );

    $stmt->execute(['email' => $email]);

    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'Email ou palavra-passe incorretos.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Impedir o login de contas desativadas.
    if ((int) $user['ativo'] !== 1) {
        http_response_code(403);

        echo json_encode([
            'success' => false,
            'message' => 'Esta conta encontra-se desativada. Contacte a administração.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    session_regenerate_id(true);

    $_SESSION['user'] = [
        'id' => (int) $user['id'],
        'nome' => $user['nome'],
        'email' => $user['email'],
        'tipo_utilizador' => $user['tipo_utilizador']
    ];

    http_response_code(200);

    echo json_encode([
        'success' => true,
        'message' => 'Sessão iniciada com sucesso.',
        'data' => $_SESSION['user']
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro no login: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao iniciar sessão.'
    ], JSON_UNESCAPED_UNICODE);
}
