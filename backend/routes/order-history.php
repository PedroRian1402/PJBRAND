<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user = requireAuth();

try {
    $stmt = $pdo->prepare("
        SELECT
            o.id,
            o.data,
            o.estado,
            o.subtotal,
            o.custo_envio,
            o.total,
            o.morada_envio,
            o.codigo_postal,
            o.cidade,
            o.pais,
            p.metodo AS metodo_pagamento,
            p.estado AS estado_pagamento
        FROM orders o
        LEFT JOIN payments p ON p.order_id = o.id
        WHERE o.user_id = :user_id
        ORDER BY o.data DESC, o.id DESC
    ");

    $stmt->execute([
        'user_id' => $user['id']
    ]);

    $orders = $stmt->fetchAll();

    foreach ($orders as &$order) {
        $itemsStmt = $pdo->prepare("
            SELECT
                oi.product_id,
                p.nome AS produto,
                oi.quantidade,
                oi.preco_unitario,
                oi.subtotal
            FROM order_items oi
            LEFT JOIN products p ON p.id = oi.product_id
            WHERE oi.order_id = :order_id
        ");

        $itemsStmt->execute([
            'order_id' => $order['id']
        ]);

        $order['items'] = $itemsStmt->fetchAll();

        $order['id'] = (int) $order['id'];
        $order['subtotal'] = (float) $order['subtotal'];
        $order['custo_envio'] = (float) $order['custo_envio'];
        $order['total'] = (float) $order['total'];

        foreach ($order['items'] as &$item) {
            $item['product_id'] = (int) $item['product_id'];
            $item['quantidade'] = (int) $item['quantidade'];
            $item['preco_unitario'] = (float) $item['preco_unitario'];
            $item['subtotal'] = (float) $item['subtotal'];
        }

        unset($item);
    }

    unset($order);

    echo json_encode([
        'success' => true,
        'data' => $orders
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {
    error_log($e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Não foi possível carregar o histórico de encomendas.'
    ], JSON_UNESCAPED_UNICODE);
}
