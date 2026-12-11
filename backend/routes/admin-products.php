<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

requireAdmin();

$method = $_SERVER['REQUEST_METHOD'];

// Permitir edição multipart através de POST com _method=PUT.
if (
    $method === 'POST' &&
    ($_POST['_method'] ?? '') === 'PUT'
) {
    $method = 'PUT';
}

$uploadDirectory = __DIR__ . '/../uploads/products/';
$maxFileSize = 5 * 1024 * 1024;

$allowedMimeTypes = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
];

$newImagePath = null;

function sendProductResponse(
    int $status,
    array $response
): void {
    http_response_code($status);

    echo json_encode(
        $response,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}

function removeManagedProductImage(
    ?string $image
): void {
    if (!$image) {
        return;
    }

    $filename = basename($image);

    if (
        !preg_match(
            '/^[a-f0-9]{32}\.(jpg|png|webp)$/i',
            $filename
        )
    ) {
        return;
    }

    $expectedPrefix = 'uploads/products/';

    if (!str_starts_with($image, $expectedPrefix)) {
        return;
    }

    $path = __DIR__ . '/../' . $image;

    if (is_file($path)) {
        unlink($path);
    }
}

try {
    // Listar todos os produtos para a administração.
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
                p.destaque,
                p.created_at,
                p.updated_at,
                c.nome AS categoria_nome
            FROM products p
            INNER JOIN categories c ON p.categoria_id = c.id
            ORDER BY p.id DESC'
        );

        sendProductResponse(200, [
            'success' => true,
            'data' => $stmt->fetchAll()
        ]);
    }

    // Criar ou editar produtos.
    if ($method === 'POST' || $method === 'PUT') {
        $contentType = $_SERVER['CONTENT_TYPE'] ?? '';

        if (
            str_contains(
                strtolower($contentType),
                'multipart/form-data'
            )
        ) {
            $data = $_POST;
        } else {
            $data = json_decode(
                file_get_contents('php://input'),
                true
            );
        }

        if (!is_array($data)) {
            sendProductResponse(400, [
                'success' => false,
                'message' => 'Dados inválidos.'
            ]);
        }

        $id = filter_var(
            $data['id'] ?? null,
            FILTER_VALIDATE_INT
        );

        $categoriaId = filter_var(
            $data['categoria_id'] ?? null,
            FILTER_VALIDATE_INT
        );

        $nome = trim($data['nome'] ?? '');
        $descricao = trim($data['descricao'] ?? '');
        $preco = $data['preco'] ?? null;

        $stock = filter_var(
            $data['stock'] ?? null,
            FILTER_VALIDATE_INT
        );

        $destaque = filter_var(
            $data['destaque'] ?? '0',
            FILTER_VALIDATE_INT
        );

        // Validar os dados recebidos.
        if (
            $destaque === false ||
            !in_array($destaque, [0, 1], true) ||
            ($method === 'PUT' && (!$id || $id < 1)) ||
            !$categoriaId ||
            $categoriaId < 1 ||
            $nome === '' ||
            mb_strlen($nome) > 150 ||
            !is_numeric($preco) ||
            !is_finite((float) $preco) ||
            (float) $preco < 0 ||
            $stock === false ||
            $stock === null ||
            $stock < 0
        ) {
            sendProductResponse(400, [
                'success' => false,
                'message' => 'Preencha corretamente todos os campos obrigatórios.'
            ]);
        }

        // Confirmar que a categoria existe e está ativa.
        $categoryStmt = $pdo->prepare(
            'SELECT id, ativo FROM categories WHERE id = :id'
        );

        $categoryStmt->execute([
            'id' => $categoriaId
        ]);

        $category = $categoryStmt->fetch();

        if (!$category) {
            sendProductResponse(400, [
                'success' => false,
                'message' => 'A categoria selecionada não existe.'
            ]);
        }

        if ((int) $category['ativo'] !== 1) {
            sendProductResponse(400, [
                'success' => false,
                'message' => 'Não é possível associar produtos a uma categoria inativa.'
            ]);
        }

        $oldImage = null;

        // Obter a imagem atual quando estamos a editar.
        if ($method === 'PUT') {
            $existingStmt = $pdo->prepare(
                'SELECT imagem FROM products WHERE id = :id'
            );

            $existingStmt->execute([
                'id' => $id
            ]);

            $existingProduct = $existingStmt->fetch();

            if (!$existingProduct) {
                sendProductResponse(404, [
                    'success' => false,
                    'message' => 'Produto não encontrado.'
                ]);
            }

            $oldImage = $existingProduct['imagem'];
        }

        $image = $method === 'PUT'
            ? $oldImage
            : null;

        // Compatibilidade com o envio JSON anterior.
        if (
            !isset($_FILES['imagem']) &&
            array_key_exists('imagem', $data)
        ) {
            $image = trim($data['imagem'] ?? '') ?: null;
        }

        // Processamento da imagem enviada.
        if (isset($_FILES['imagem'])) {
            $file = $_FILES['imagem'];

            if ($file['error'] !== UPLOAD_ERR_OK) {
                sendProductResponse(400, [
                    'success' => false,
                    'message' => 'Ocorreu um erro ao enviar a imagem.'
                ]);
            }

            if ($file['size'] > $maxFileSize) {
                sendProductResponse(400, [
                    'success' => false,
                    'message' => 'A imagem não pode ultrapassar 5 MB.'
                ]);
            }

            if (!is_uploaded_file($file['tmp_name'])) {
                sendProductResponse(400, [
                    'success' => false,
                    'message' => 'Ficheiro de imagem inválido.'
                ]);
            }

            $imageInfo = getimagesize($file['tmp_name']);

            if ($imageInfo === false) {
                sendProductResponse(400, [
                    'success' => false,
                    'message' => 'O ficheiro enviado não é uma imagem válida.'
                ]);
            }

            // Validar dimensões da imagem.
            [$imageWidth, $imageHeight] = $imageInfo;

            $maxImageDimension = 6000;

            if (
                $imageWidth < 1 ||
                $imageHeight < 1 ||
                $imageWidth > $maxImageDimension ||
                $imageHeight > $maxImageDimension
            ) {
                sendProductResponse(400, [
                    'success' => false,
                    'message' => 'A imagem não pode ultrapassar 6000 píxeis de largura ou altura.'
                ]);
            }

            // Validar o MIME real através do Fileinfo.
            $finfo = new finfo(FILEINFO_MIME_TYPE);
            $mimeType = $finfo->file($file['tmp_name']);

            // Confirmar que o MIME coincide com o formato identificado.
            if (
                !isset($allowedMimeTypes[$mimeType]) ||
                $mimeType !== $imageInfo['mime']
            ) {
                sendProductResponse(400, [
                    'success' => false,
                    'message' => 'Formato não permitido. Utiliza JPEG, PNG ou WebP.'
                ]);
            }

            if (!is_dir($uploadDirectory)) {
                if (!mkdir($uploadDirectory, 0755, true)) {
                    throw new RuntimeException(
                        'Não foi possível preparar a pasta de imagens.'
                    );
                }
            }

            $filename = bin2hex(random_bytes(16))
                . '.'
                . $allowedMimeTypes[$mimeType];

            $destination = $uploadDirectory . $filename;

            if (!move_uploaded_file(
                $file['tmp_name'],
                $destination
            )) {
                throw new RuntimeException(
                    'Não foi possível guardar a imagem.'
                );
            }

            $image = 'uploads/products/' . $filename;
            $newImagePath = $destination;
        }

        // Criar um novo produto.
        if ($method === 'POST') {
            $stmt = $pdo->prepare(
                'INSERT INTO products
                    (
                        categoria_id,
                        nome,
                        descricao,
                        preco,
                        imagem,
                        stock,
                        ativo,
                        destaque
                    )
                VALUES
                    (
                        :categoria_id,
                        :nome,
                        :descricao,
                        :preco,
                        :imagem,
                        :stock,
                        1,
                        :destaque
                    )'
            );

            $stmt->execute([
                'categoria_id' => $categoriaId,
                'nome' => $nome,
                'descricao' => $descricao !== '' ? $descricao : null,
                'preco' => $preco,
                'imagem' => $image,
                'stock' => $stock,
                'destaque' => $destaque
            ]);

            sendProductResponse(201, [
                'success' => true,
                'message' => 'Produto criado com sucesso.',
                'data' => [
                    'id' => (int) $pdo->lastInsertId()
                ]
            ]);
        }

        // Atualizar um produto existente.
        $stmt = $pdo->prepare(
            'UPDATE products
             SET categoria_id = :categoria_id,
                 nome = :nome,
                 descricao = :descricao,
                 preco = :preco,
                 imagem = :imagem,
                 stock = :stock,
                 destaque = :destaque
             WHERE id = :id'
        );

        $stmt->execute([
            'categoria_id' => $categoriaId,
            'nome' => $nome,
            'descricao' => $descricao !== '' ? $descricao : null,
            'preco' => $preco,
            'imagem' => $image,
            'stock' => $stock,
            'destaque' => $destaque,
            'id' => $id
        ]);

        // Apagar a imagem anterior apenas depois da atualização.
        if (
            $newImagePath !== null &&
            $oldImage !== $image
        ) {
            removeManagedProductImage($oldImage);
        }

        sendProductResponse(200, [
            'success' => true,
            'message' => 'Produto atualizado com sucesso.'
        ]);
    }

    // Ativar ou desativar produtos.
    if ($method === 'PATCH') {
        $data = json_decode(
            file_get_contents('php://input'),
            true
        );

        if (!is_array($data)) {
            sendProductResponse(400, [
                'success' => false,
                'message' => 'Dados inválidos.'
            ]);
        }

        $id = filter_var(
            $data['id'] ?? null,
            FILTER_VALIDATE_INT
        );

        $ativo = $data['ativo'] ?? null;

        if (
            !$id ||
            $id < 1 ||
            !in_array($ativo, [0, 1], true)
        ) {
            sendProductResponse(400, [
                'success' => false,
                'message' => 'Dados inválidos para alterar o estado do produto.'
            ]);
        }

        $stmt = $pdo->prepare(
            'UPDATE products SET ativo = :ativo WHERE id = :id'
        );

        $stmt->execute([
            'ativo' => $ativo,
            'id' => $id
        ]);

        sendProductResponse(200, [
            'success' => true,
            'message' => 'Estado do produto atualizado com sucesso.'
        ]);
    }

    sendProductResponse(405, [
        'success' => false,
        'message' => 'Método não permitido.'
    ]);
} catch (Throwable $e) {
    // Se a operação falhar, remover a imagem que acabou de ser enviada.
    if ($newImagePath !== null && is_file($newImagePath)) {
        unlink($newImagePath);
    }

    error_log(
        'Erro na gestão de produtos: ' . $e->getMessage()
    );

    sendProductResponse(500, [
        'success' => false,
        'message' => 'Ocorreu um erro ao gerir os produtos.'
    ]);
}
