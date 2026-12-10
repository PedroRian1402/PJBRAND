<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

requireAdmin();

$method = $_SERVER['REQUEST_METHOD'];

try {
    // GET: listar todas as categorias
    if ($method === 'GET') {
        $stmt = $pdo->query(
            'SELECT
                c.id,
                c.nome,
                c.descricao,
                c.ativo,
                c.created_at,
                COUNT(CASE WHEN p.ativo = 1 THEN 1 END) AS produtos_ativos
             FROM categories c
             LEFT JOIN products p ON p.categoria_id = c.id
             GROUP BY
                c.id,
                c.nome,
                c.descricao,
                c.ativo,
                c.created_at
             ORDER BY c.nome ASC'
        );

        echo json_encode([
            'success' => true,
            'data' => $stmt->fetchAll()
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // POST e PUT: criar ou atualizar categoria
    if ($method === 'POST' || $method === 'PUT') {
        $data = json_decode(file_get_contents('php://input'), true);

        if (!is_array($data)) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Dados inválidos.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
        $nome = isset($data['nome']) && is_string($data['nome'])
            ? trim($data['nome'])
            : '';
        $descricao = isset($data['descricao']) && is_string($data['descricao'])
            ? trim($data['descricao'])
            : '';

        if (
            ($method === 'PUT' && (!$id || $id < 1)) ||
            $nome === '' ||
            mb_strlen($nome) > 100
        ) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Preenche corretamente o nome da categoria.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        if ($method === 'POST') {
            $stmt = $pdo->prepare(
                'INSERT INTO categories (nome, descricao, ativo)
                 VALUES (:nome, :descricao, 1)'
            );

            $stmt->execute([
                'nome' => $nome,
                'descricao' => $descricao !== '' ? $descricao : null
            ]);

            http_response_code(201);

            echo json_encode([
                'success' => true,
                'message' => 'Categoria criada com sucesso.',
                'data' => [
                    'id' => (int) $pdo->lastInsertId()
                ]
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        $checkStmt = $pdo->prepare(
            'SELECT id FROM categories WHERE id = :id'
        );
        $checkStmt->execute(['id' => $id]);

        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode([
                'success' => false,
                'message' => 'Categoria não encontrada.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $stmt = $pdo->prepare(
            'UPDATE categories
             SET nome = :nome,
                 descricao = :descricao
             WHERE id = :id'
        );

        $stmt->execute([
            'nome' => $nome,
            'descricao' => $descricao !== '' ? $descricao : null,
            'id' => $id
        ]);

        echo json_encode([
            'success' => true,
            'message' => 'Categoria atualizada com sucesso.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // PATCH: ativar ou desativar categoria
    if ($method === 'PATCH') {
        $data = json_decode(file_get_contents('php://input'), true);

        if (!is_array($data)) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Dados inválidos.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
        $ativo = $data['ativo'] ?? null;

        if (
            !$id ||
            $id < 1 ||
            !in_array($ativo, [0, 1], true)
        ) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Dados inválidos para alterar o estado da categoria.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $checkStmt = $pdo->prepare(
            'SELECT id FROM categories WHERE id = :id'
        );
        $checkStmt->execute(['id' => $id]);

        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode([
                'success' => false,
                'message' => 'Categoria não encontrada.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        // Impedir desativação quando existem produtos ativos associados
        if ($ativo === 0) {
            $productsStmt = $pdo->prepare(
                'SELECT COUNT(*)
                 FROM products
                 WHERE categoria_id = :id
                   AND ativo = 1'
            );

            $productsStmt->execute(['id' => $id]);
            $activeProducts = (int) $productsStmt->fetchColumn();

            if ($activeProducts > 0) {
                http_response_code(409);
                echo json_encode([
                    'success' => false,
                    'message' => 'Não é possível desativar esta categoria porque existem produtos ativos associados.'
                ], JSON_UNESCAPED_UNICODE);
                exit;
            }
        }

        $stmt = $pdo->prepare(
            'UPDATE categories
             SET ativo = :ativo
             WHERE id = :id'
        );

        $stmt->execute([
            'ativo' => $ativo,
            'id' => $id
        ]);

        echo json_encode([
            'success' => true,
            'message' => 'Estado da categoria atualizado com sucesso.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Método não permitido.'
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro na gestão de categorias: ' . $e->getMessage());

    // Nome duplicado
    if ($e->getCode() === '23000') {
        http_response_code(409);

        echo json_encode([
            'success' => false,
            'message' => 'Já existe uma categoria com esse nome.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao gerir as categorias.'
    ], JSON_UNESCAPED_UNICODE);
}
