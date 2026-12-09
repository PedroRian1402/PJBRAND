<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user = requireAuth();

try {
    $stmt = $pdo->prepare(
        'SELECT id, morada, codigo_postal, cidade, pais
         FROM addresses
         WHERE user_id = :user_id
         ORDER BY id DESC'
    );

    $stmt->execute([
        'user_id' => $user['id']
    ]);

    $addresses = $stmt->fetchAll();

    echo json_encode([
        'success' => true,
        'data' => $addresses
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro ao consultar endereços: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao consultar os endereços.'
    ], JSON_UNESCAPED_UNICODE);
}
