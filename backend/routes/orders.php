<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user = requireAuth();

// Apenas clientes podem criar encomendas.
if (($user['tipo_utilizador'] ?? '') !== 'cliente') {
    http_response_code(403);

    echo json_encode([
        'success' => false,
        'message' => 'Apenas clientes podem criar encomendas.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Receber os dados enviados pelo frontend.
$data = json_decode(file_get_contents('php://input'), true);

if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Dados da encomenda inválidos.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Dados de entrega.
$telefone = trim((string) ($data['telefone_contacto'] ?? ''));
$morada = trim((string) ($data['morada_envio'] ?? ''));
$codigoPostal = trim((string) ($data['codigo_postal'] ?? ''));
$cidade = trim((string) ($data['cidade'] ?? ''));
$pais = trim((string) ($data['pais'] ?? 'Portugal'));

// Método de pagamento simulado.
$metodo = $data['metodo'] ?? '';

// Validar dados obrigatórios.
if (
    $telefone === '' ||
    strlen($telefone) > 20 ||
    $morada === '' ||
    strlen($morada) > 200 ||
    $codigoPostal === '' ||
    strlen($codigoPostal) > 20 ||
    $cidade === '' ||
    strlen($cidade) > 100 ||
    $pais === '' ||
    strlen($pais) > 100
) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Preenche corretamente todos os dados de entrega.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Validar método de pagamento.
$metodosPermitidos = [
    'cartao',
    'referencia',
    'contra_entrega'
];

if (!in_array($metodo, $metodosPermitidos, true)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Método de pagamento inválido.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Validar produtos e quantidades.
if (
    !isset($data['items']) ||
    !is_array($data['items']) ||
    count($data['items']) === 0
) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'A encomenda não contém produtos.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$quantities = [];

foreach ($data['items'] as $item) {
    if (!is_array($item)) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Dados dos produtos inválidos.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    $productId = filter_var(
        $item['product_id'] ?? null,
        FILTER_VALIDATE_INT
    );

    $quantity = filter_var(
        $item['quantity'] ?? null,
        FILTER_VALIDATE_INT
    );

    if (
        $productId === false ||
        $productId <= 0 ||
        $quantity === false ||
        $quantity <= 0
    ) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Produto ou quantidade inválidos.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Agrupar produtos repetidos.
    if (!isset($quantities[$productId])) {
        $quantities[$productId] = 0;
    }

    $quantities[$productId] += $quantity;
}

try {
    // Iniciar transação.
    $pdo->beginTransaction();

    $products = [];
    $subtotalCentimos = 0;

    // Consultar produtos e bloquear as respetivas linhas.
    foreach ($quantities as $productId => $quantity) {
        $stmt = $pdo->prepare(
            'SELECT id, nome, preco, stock, ativo
             FROM products
             WHERE id = :id
             FOR UPDATE'
        );

        $stmt->execute([
            'id' => $productId
        ]);

        $product = $stmt->fetch();

        if (!$product || (int) $product['ativo'] !== 1) {
            throw new RuntimeException(
                'Um dos produtos já não está disponível.',
                409
            );
        }

        if ((int) $product['stock'] < $quantity) {
            throw new RuntimeException(
                'Stock insuficiente para o produto: ' .
                $product['nome'],
                409
            );
        }

        // Calcular o preço em cêntimos.
        $precoCentimos = (int) round(
            (float) $product['preco'] * 100
        );

        $subtotalProduto = $precoCentimos * $quantity;

        $subtotalCentimos += $subtotalProduto;

        $products[] = [
            'id' => (int) $product['id'],
            'quantity' => $quantity,
            'preco_centimos' => $precoCentimos,
            'subtotal_centimos' => $subtotalProduto
        ];
    }

    // Por enquanto, o envio é gratuito.
    $custoEnvioCentimos = 0;

    $totalCentimos = $subtotalCentimos + $custoEnvioCentimos;

    // Converter cêntimos para formato decimal SQL.
    $subtotal = number_format(
        $subtotalCentimos / 100,
        2,
        '.',
        ''
    );

    $custoEnvio = number_format(
        $custoEnvioCentimos / 100,
        2,
        '.',
        ''
    );

    $total = number_format(
        $totalCentimos / 100,
        2,
        '.',
        ''
    );

    // Criar a encomenda.
    $stmt = $pdo->prepare(
        'INSERT INTO orders (
            user_id,
            telefone_contacto,
            morada_envio,
            codigo_postal,
            cidade,
            pais,
            subtotal,
            custo_envio,
            total
        ) VALUES (
            :user_id,
            :telefone,
            :morada,
            :codigo_postal,
            :cidade,
            :pais,
            :subtotal,
            :custo_envio,
            :total
        )'
    );

    $stmt->execute([
        'user_id' => $user['id'],
        'telefone' => $telefone,
        'morada' => $morada,
        'codigo_postal' => $codigoPostal,
        'cidade' => $cidade,
        'pais' => $pais,
        'subtotal' => $subtotal,
        'custo_envio' => $custoEnvio,
        'total' => $total
    ]);

    $orderId = (int) $pdo->lastInsertId();

    // Registar os produtos da encomenda e atualizar stock.
    foreach ($products as $product) {
        $stmt = $pdo->prepare(
            'INSERT INTO order_items (
                order_id,
                product_id,
                quantidade,
                preco_unitario,
                subtotal
            ) VALUES (
                :order_id,
                :product_id,
                :quantidade,
                :preco_unitario,
                :subtotal
            )'
        );

        $stmt->execute([
            'order_id' => $orderId,
            'product_id' => $product['id'],
            'quantidade' => $product['quantity'],
            'preco_unitario' => number_format(
                $product['preco_centimos'] / 100,
                2,
                '.',
                ''
            ),
            'subtotal' => number_format(
                $product['subtotal_centimos'] / 100,
                2,
                '.',
                ''
            )
        ]);

        $stmt = $pdo->prepare(
            'UPDATE products
             SET stock = stock - :quantity
             WHERE id = :id AND stock >= :quantity'
        );

        $stmt->execute([
            'quantity' => $product['quantity'],
            'id' => $product['id']
        ]);

        if ($stmt->rowCount() !== 1) {
            throw new RuntimeException(
                'Não foi possível atualizar o stock.',
                409
            );
        }
    }

    // Criar uma referência fictícia apenas para o método referência.
    $referencia = null;

    if ($metodo === 'referencia') {
        $referencia = 'SIM-' . strtoupper(bin2hex(random_bytes(4)));
    }

    // Registar pagamento simulado.
    $stmt = $pdo->prepare(
        'INSERT INTO payments (
            order_id,
            metodo,
            estado,
            valor,
            referencia
        ) VALUES (
            :order_id,
            :metodo,
            :estado,
            :valor,
            :referencia
        )'
    );

    $stmt->execute([
        'order_id' => $orderId,
        'metodo' => $metodo,
        'estado' => 'pendente',
        'valor' => $total,
        'referencia' => $referencia
    ]);

    // Confirmar todas as operações.
    $pdo->commit();

    http_response_code(201);

    echo json_encode([
        'success' => true,
        'message' => 'Encomenda registada com sucesso.',
        'data' => [
            'order_id' => $orderId,
            'subtotal' => $subtotal,
            'custo_envio' => $custoEnvio,
            'total' => $total,
            'metodo' => $metodo,
            'pagamento_estado' => 'pendente',
            'referencia' => $referencia
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    if ($e instanceof RuntimeException && $e->getCode() === 409) {
        http_response_code(409);

        echo json_encode([
            'success' => false,
            'message' => $e->getMessage()
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    error_log('Erro ao criar encomenda: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao registar a encomenda.'
    ], JSON_UNESCAPED_UNICODE);
}
