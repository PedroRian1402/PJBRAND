<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

requireAdmin();

// =========================================
// GET /admin/orders
// Listar todas as encomendas
// =========================================

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $orderId = filter_var(
        $_GET['id'] ?? null,
        FILTER_VALIDATE_INT
    );

    // Consultar os detalhes de uma encomenda.
    if (isset($_GET['id'])) {
        if ($orderId === false || $orderId <= 0) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'message' => 'Número de encomenda inválido.'
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        $stmt = $pdo->prepare(
            'SELECT
                o.id,
                o.user_id,
                u.nome AS cliente_nome,
                u.email AS cliente_email,
                o.telefone_contacto,
                o.data,
                o.estado,
                o.morada_envio,
                o.codigo_postal,
                o.cidade,
                o.pais,
                o.subtotal,
                o.custo_envio,
                o.total,
                pay.metodo AS metodo_pagamento,
                pay.estado AS estado_pagamento,
                pay.valor AS valor_pagamento,
                pay.referencia AS referencia_pagamento,
                pay.data_pagamento
             FROM orders o
             INNER JOIN users u ON u.id = o.user_id
             LEFT JOIN payments pay ON pay.order_id = o.id
             WHERE o.id = :id'
        );

        $stmt->execute([
            'id' => $orderId
        ]);

        $order = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$order) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'message' => 'Encomenda não encontrada.'
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        $stmt = $pdo->prepare(
            'SELECT
                oi.product_id,
                p.nome AS produto,
                oi.quantidade,
                oi.preco_unitario,
                oi.subtotal
             FROM order_items oi
             LEFT JOIN products p ON p.id = oi.product_id
             WHERE oi.order_id = :order_id
             ORDER BY oi.id ASC'
        );

        $stmt->execute([
            'order_id' => $orderId
        ]);

        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($items as &$item) {
            $item['product_id'] = (int) $item['product_id'];
            $item['quantidade'] = (int) $item['quantidade'];
            $item['preco_unitario'] = (float) $item['preco_unitario'];
            $item['subtotal'] = (float) $item['subtotal'];
        }

        unset($item);

        $order['id'] = (int) $order['id'];
        $order['user_id'] = (int) $order['user_id'];
        $order['subtotal'] = (float) $order['subtotal'];
        $order['custo_envio'] = (float) $order['custo_envio'];
        $order['total'] = (float) $order['total'];
        $order['valor_pagamento'] = $order['valor_pagamento'] !== null
            ? (float) $order['valor_pagamento']
            : null;

        $order['items'] = $items;

        echo json_encode([
            'success' => true,
            'data' => $order
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Listar todas as encomendas.
    $stmt = $pdo->query(
        'SELECT
            o.id,
            o.user_id,
            u.nome AS cliente_nome,
            u.email AS cliente_email,
            o.data,
            o.estado,
            o.total,
            pay.metodo AS metodo_pagamento,
            pay.estado AS estado_pagamento
         FROM orders o
         INNER JOIN users u ON u.id = o.user_id
         LEFT JOIN payments pay ON pay.order_id = o.id
         ORDER BY o.data DESC, o.id DESC'
    );

    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($orders as &$order) {
        $order['id'] = (int) $order['id'];
        $order['user_id'] = (int) $order['user_id'];
        $order['total'] = (float) $order['total'];
    }

    unset($order);

    echo json_encode([
        'success' => true,
        'data' => $orders
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// =========================================
// PATCH /admin/orders
// Atualizar estado de uma encomenda
// =========================================

if ($_SERVER['REQUEST_METHOD'] === 'PATCH') {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!is_array($data)) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Dados inválidos.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    $orderId = filter_var(
        $data['id'] ?? null,
        FILTER_VALIDATE_INT
    );

    $newStatus = $data['estado'] ?? '';

    $allowedStatuses = [
        'pendente',
        'em_preparacao',
        'enviada',
        'em_distribuicao',
        'entregue',
        'cancelada'
    ];

    if ($orderId === false || $orderId <= 0) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Número de encomenda inválido.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    if (!in_array($newStatus, $allowedStatuses, true)) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Estado de encomenda inválido.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    try {
        $pdo->beginTransaction();

        // Bloquear a encomenda durante a atualização.
        $stmt = $pdo->prepare(
            'SELECT id, estado
             FROM orders
             WHERE id = :id
             FOR UPDATE'
        );

        $stmt->execute([
            'id' => $orderId
        ]);

        $order = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$order) {
            $pdo->rollBack();

            http_response_code(404);

            echo json_encode([
                'success' => false,
                'message' => 'Encomenda não encontrada.'
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        $currentStatus = $order['estado'];

        // Não permitir reativar uma encomenda cancelada.
        if ($currentStatus === 'cancelada' && $newStatus !== 'cancelada') {
            $pdo->rollBack();

            http_response_code(409);

            echo json_encode([
                'success' => false,
                'message' => 'Uma encomenda cancelada não pode voltar a ser reativada.'
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        // Não permitir cancelar encomendas já expedidas ou entregues.
        if (
            $newStatus === 'cancelada' &&
            !in_array($currentStatus, ['pendente', 'em_preparacao'], true)
        ) {
            $pdo->rollBack();

            http_response_code(409);

            echo json_encode([
                'success' => false,
                'message' => 'Só é possível cancelar encomendas pendentes ou em preparação.'
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        // Se o estado não mudou, não é necessário atualizar.
        if ($currentStatus === $newStatus) {
            $pdo->commit();

            echo json_encode([
                'success' => true,
                'message' => 'A encomenda já se encontra nesse estado.'
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        // Ao cancelar, repor o stock dos produtos.
        if ($newStatus === 'cancelada') {
            $stmt = $pdo->prepare(
                'SELECT product_id, quantidade
                 FROM order_items
                 WHERE order_id = :order_id'
            );

            $stmt->execute([
                'order_id' => $orderId
            ]);

            $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

            foreach ($items as $item) {
                $stmt = $pdo->prepare(
                    'UPDATE products
                     SET stock = stock + :quantidade
                     WHERE id = :product_id'
                );

                $stmt->execute([
                    'quantidade' => (int) $item['quantidade'],
                    'product_id' => (int) $item['product_id']
                ]);
            }
        }

        // Atualizar o estado da encomenda.
        $stmt = $pdo->prepare(
            'UPDATE orders
             SET estado = :estado
             WHERE id = :id'
        );

        $stmt->execute([
            'estado' => $newStatus,
            'id' => $orderId
        ]);

        $pdo->commit();

        echo json_encode([
            'success' => true,
            'message' => 'Estado da encomenda atualizado com sucesso.'
        ], JSON_UNESCAPED_UNICODE);

    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }

        error_log(
            'Erro ao atualizar encomenda: ' . $e->getMessage()
        );

        http_response_code(500);

        echo json_encode([
            'success' => false,
            'message' => 'Ocorreu um erro ao atualizar a encomenda.'
        ], JSON_UNESCAPED_UNICODE);
    }

    exit;
}
