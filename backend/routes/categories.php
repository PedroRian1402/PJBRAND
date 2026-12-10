<?php

require_once __DIR__ . '/../config/database.php';

try {
    $stmt = $pdo->query(
        'SELECT id, nome, descricao, created_at
         FROM categories
         WHERE ativo = 1
         ORDER BY nome ASC'
    );

    $categories = $stmt->fetchAll();

    echo json_encode([
        'success' => true,
        'data' => $categories
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro ao consultar categorias: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Erro ao consultar categorias.'
    ], JSON_UNESCAPED_UNICODE);
}
