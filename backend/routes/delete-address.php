
<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user = requireAuth();

$data = json_decode(file_get_contents('php://input'), true);

$id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Endereço inválido.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    $stmt = $pdo->prepare(
        'DELETE FROM addresses
         WHERE id = :id
           AND user_id = :user_id'
    );

    $stmt->execute([
        'id' => $id,
        'user_id' => $user['id']
    ]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Endereço não encontrado.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    echo json_encode([
        'success' => true,
        'message' => 'Endereço eliminado com sucesso.'
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro ao eliminar endereço: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao eliminar o endereço.'
    ], JSON_UNESCAPED_UNICODE);
}
