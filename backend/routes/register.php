
<?php

require_once __DIR__ . '/../config/database.php';

$data = json_decode(file_get_contents('php://input'), true);

$nome = trim($data['nome'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if ($nome === '' || $email === '' || $password === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Todos os campos são obrigatórios.'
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

if (strlen($password) < 8) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'A palavra-passe deve ter pelo menos 8 caracteres.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    $stmt = $pdo->prepare(
        'SELECT id FROM users WHERE email = :email'
    );

    $stmt->execute(['email' => $email]);

    if ($stmt->fetch()) {
        http_response_code(409);

        echo json_encode([
            'success' => false,
            'message' => 'Este email já está registado.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare(
        'INSERT INTO users (nome, email, password)
         VALUES (:nome, :email, :password)'
    );

    $stmt->execute([
        'nome' => $nome,
        'email' => $email,
        'password' => $hashedPassword
    ]);

    http_response_code(201);

    echo json_encode([
        'success' => true,
        'message' => 'Conta criada com sucesso.',
        'data' => [
            'id' => (int) $pdo->lastInsertId(),
            'nome' => $nome,
            'email' => $email
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro no registo: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao criar a conta.'
    ], JSON_UNESCAPED_UNICODE);
}
