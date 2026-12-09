<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user = requireAuth();

$data = json_decode(file_get_contents('php://input'), true);

$passwordAtual = $data['password_atual'] ?? '';
$novaPassword = $data['nova_password'] ?? '';
$confirmarPassword = $data['confirmar_password'] ?? '';

if (
    $passwordAtual === '' ||
    $novaPassword === '' ||
    $confirmarPassword === ''
) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Todos os campos são obrigatórios.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if (strlen($novaPassword) < 8) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'A nova palavra-passe deve ter pelo menos 8 caracteres.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if ($novaPassword !== $confirmarPassword) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'A confirmação da palavra-passe não corresponde.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    // Obter a palavra-passe atual guardada na base de dados
    $stmt = $pdo->prepare(
        'SELECT password FROM users WHERE id = :id'
    );

    $stmt->execute([
        'id' => $user['id']
    ]);

    $userData = $stmt->fetch();

    if (
        !$userData ||
        !password_verify($passwordAtual, $userData['password'])
    ) {
        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'A palavra-passe atual está incorreta.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Criar o hash da nova palavra-passe
    $hashedPassword = password_hash(
        $novaPassword,
        PASSWORD_DEFAULT
    );

    // Guardar a nova palavra-passe
    $stmt = $pdo->prepare(
        'UPDATE users
         SET password = :password
         WHERE id = :id'
    );

    $stmt->execute([
        'password' => $hashedPassword,
        'id' => $user['id']
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Palavra-passe alterada com sucesso.'
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro ao alterar palavra-passe: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao alterar a palavra-passe.'
    ], JSON_UNESCAPED_UNICODE);
}
