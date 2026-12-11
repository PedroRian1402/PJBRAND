<?php

require_once __DIR__ . '/../config/database.php';

try {
    $stmt = $pdo->query(
        'SELECT
            p.id,
            p.categoria_id,
            p.nome,
            p.descricao,
            p.preco,
            p.imagem,
            p.stock,
            p.ativo,
            p.destaque,
            p.created_at,
            p.updated_at,
            c.nome AS categoria_nome
        FROM products p
        INNER JOIN categories c ON p.categoria_id = c.id
        WHERE p.ativo = 1 AND c.ativo = 1
        ORDER BY p.id ASC'
    );

    $products = $stmt->fetchAll();

    echo json_encode([
        'success' => true,
        'data' => $products
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro ao consultar produtos: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Erro ao consultar produtos.'
    ], JSON_UNESCAPED_UNICODE);
}