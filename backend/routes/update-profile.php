<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user = requireAuth();

$data = json_decode(file_get_contents('php://input'), true);

$nome = trim($data['nome'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));

if ($nome === '' || $email === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Nome e email são obrigatórios.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'O endereço de email não é válido.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    // Verificar se o email já pertence a outro utilizador
    $stmt = $pdo->prepare(
        'SELECT id FROM users
         WHERE email = :email AND id != :id'
    );

    $stmt->execute([
        'email' => $email,
        'id' => $user['id']
    ]);

    if ($stmt->fetch()) {
        http_response_code(409);

        echo json_encode([
            'success' => false,
            'message' => 'Este email já está associado a outra conta.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Atualizar os dados do utilizador
    $stmt = $pdo->prepare(
        'UPDATE users
         SET nome = :nome, email = :email
         WHERE id = :id'
    );

    $stmt->execute([
        'nome' => $nome,
        'email' => $email,
        'id' => $user['id']
    ]);

    // Atualizar os dados guardados na sessão
    $_SESSION['user']['nome'] = $nome;
    $_SESSION['user']['email'] = $email;

    echo json_encode([
        'success' => true,
        'message' => 'Perfil atualizado com sucesso.',
        'data' => $_SESSION['user']
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro ao atualizar perfil: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao atualizar o perfil.'
    ], JSON_UNESCAPED_UNICODE);
}
