<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user = requireAuth();

$data = json_decode(file_get_contents('php://input'), true);

$morada = trim($data['morada'] ?? '');
$codigoPostal = trim($data['codigo_postal'] ?? '');
$cidade = trim($data['cidade'] ?? '');
$pais = trim($data['pais'] ?? 'Portugal');

if (
    $morada === '' ||
    $codigoPostal === '' ||
    $cidade === '' ||
    $pais === ''
) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Todos os campos são obrigatórios.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    $stmt = $pdo->prepare(
        'INSERT INTO addresses (
            user_id,
            morada,
            codigo_postal,
            cidade,
            pais
        ) VALUES (
            :user_id,
            :morada,
            :codigo_postal,
            :cidade,
            :pais
        )'
    );

    $stmt->execute([
        'user_id' => $user['id'],
        'morada' => $morada,
        'codigo_postal' => $codigoPostal,
        'cidade' => $cidade,
        'pais' => $pais
    ]);

    $addressId = (int) $pdo->lastInsertId();

    http_response_code(201);

    echo json_encode([
        'success' => true,
        'message' => 'Endereço adicionado com sucesso.',
        'data' => [
            'id' => $addressId,
            'morada' => $morada,
            'codigo_postal' => $codigoPostal,
            'cidade' => $cidade,
            'pais' => $pais
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro ao criar endereço: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao adicionar o endereço.'
    ], JSON_UNESCAPED_UNICODE);
}
