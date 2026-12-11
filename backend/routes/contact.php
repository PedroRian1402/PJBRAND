<?php

require_once __DIR__ . '/../config/database.php';

// Ler e interpretar os dados enviados pelo frontend
$data = json_decode(file_get_contents('php://input'), true);

// Verificar se os dados recebidos são válidos
if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Os dados enviados são inválidos.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Obter e limpar os campos
$nome = trim($data['nome'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$assunto = trim($data['assunto'] ?? '');
$mensagem = trim($data['mensagem'] ?? '');

// Validar campos obrigatórios
if (
    $nome === '' ||
    $email === '' ||
    $assunto === '' ||
    $mensagem === ''
) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Todos os campos são obrigatórios.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Validar comprimentos dos campos
if (
    mb_strlen($nome) > 100 ||
    mb_strlen($email) > 150 ||
    mb_strlen($assunto) > 150 ||
    mb_strlen($mensagem) > 3000
) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Um ou mais campos ultrapassam o limite permitido.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Validar formato do email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'O endereço de email não é válido.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    // Preparar inserção da mensagem
    $stmt = $pdo->prepare(
        'INSERT INTO contact_messages
            (nome, email, assunto, mensagem)
         VALUES
            (:nome, :email, :assunto, :mensagem)'
    );

    $stmt->execute([
        ':nome' => $nome,
        ':email' => $email,
        ':assunto' => $assunto,
        ':mensagem' => $mensagem
    ]);

    http_response_code(201);

    echo json_encode([
        'success' => true,
        'message' => 'A tua mensagem foi enviada com sucesso!'
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {
    error_log('Erro ao guardar mensagem de contacto: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Não foi possível enviar a mensagem. Tenta novamente mais tarde.'
    ], JSON_UNESCAPED_UNICODE);
}