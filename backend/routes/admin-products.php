<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

requireAdmin();

$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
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
                p.created_at,
                p.updated_at,
                c.nome AS categoria_nome
            FROM products p
            INNER JOIN categories c ON p.categoria_id = c.id
            ORDER BY p.id DESC'
        );

        echo json_encode([
            'success' => true,
            'data' => $stmt->fetchAll()
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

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
        $categoriaId = filter_var($data['categoria_id'] ?? null, FILTER_VALIDATE_INT);
        $nome = trim($data['nome'] ?? '');
        $descricao = trim($data['descricao'] ?? '');
        $preco = $data['preco'] ?? null;
        $imagem = trim($data['imagem'] ?? '');
        $stock = filter_var($data['stock'] ?? null, FILTER_VALIDATE_INT);

        if (
            ($method === 'PUT' && (!$id || $id < 1)) ||
            !$categoriaId ||
            $categoriaId < 1 ||
            $nome === '' ||
            !is_numeric($preco) ||
            !is_finite((float) $preco) ||
            (float) $preco < 0 ||
            $stock === false ||
            $stock === null ||
            $stock < 0
        ) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Preencha corretamente todos os campos obrigatórios.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $categoryStmt = $pdo->prepare(
            'SELECT id, ativo FROM categories WHERE id = :id'
        );
        $categoryStmt->execute(['id' => $categoriaId]);

        $category = $categoryStmt->fetch();

        if (!$category) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'A categoria selecionada não existe.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        if ((int) $category['ativo'] !== 1) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Não é possível associar produtos a uma categoria inativa.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        if ($method === 'POST') {
            $stmt = $pdo->prepare(
                'INSERT INTO products
                    (categoria_id, nome, descricao, preco, imagem, stock, ativo)
                 VALUES
                    (:categoria_id, :nome, :descricao, :preco, :imagem, :stock, 1)'
            );

            $stmt->execute([
                'categoria_id' => $categoriaId,
                'nome' => $nome,
                'descricao' => $descricao !== '' ? $descricao : null,
                'preco' => $preco,
                'imagem' => $imagem !== '' ? $imagem : null,
                'stock' => $stock
            ]);

            http_response_code(201);

            echo json_encode([
                'success' => true,
                'message' => 'Produto criado com sucesso.',
                'data' => ['id' => (int) $pdo->lastInsertId()]
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        $stmt = $pdo->prepare(
            'UPDATE products
             SET categoria_id = :categoria_id,
                 nome = :nome,
                 descricao = :descricao,
                 preco = :preco,
                 imagem = :imagem,
                 stock = :stock
             WHERE id = :id'
        );

        $stmt->execute([
            'categoria_id' => $categoriaId,
            'nome' => $nome,
            'descricao' => $descricao !== '' ? $descricao : null,
            'preco' => $preco,
            'imagem' => $imagem !== '' ? $imagem : null,
            'stock' => $stock,
            'id' => $id
        ]);

        echo json_encode([
            'success' => true,
            'message' => 'Produto atualizado com sucesso.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    if ($method === 'PATCH') {
        $data = json_decode(file_get_contents('php://input'), true);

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
                'message' => 'Dados inválidos para alterar o estado do produto.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $stmt = $pdo->prepare(
            'UPDATE products SET ativo = :ativo WHERE id = :id'
        );

        $stmt->execute([
            'ativo' => $ativo,
            'id' => $id
        ]);

        echo json_encode([
            'success' => true,
            'message' => 'Estado do produto atualizado com sucesso.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Método não permitido.'
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    error_log('Erro na gestão de produtos: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao gerir os produtos.'
    ], JSON_UNESCAPED_UNICODE);
}
