<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user = requireAuth();

$data = json_decode(file_get_contents('php://input'), true);

$id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
$morada = trim($data['morada'] ?? '');
$codigoPostal = trim($data['codigo_postal'] ?? '');
$cidade = trim($data['cidade'] ?? '');
$pais = trim($data['pais'] ?? '');

if (!$id || $id <= 0) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Endereço inválido.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if (
    $morada === '' ||
    $codigoPostal === '' ||
    $cidade === '' ||
    $pais === ''
) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Todos os campos são obrigatórios.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    $stmt = $pdo->prepare(
        'UPDATE addresses
         SET morada = :morada,
             codigo_postal = :codigo_postal,
             cidade = :cidade,
             pais = :pais
         WHERE id = :id
           AND user_id = :user_id'
    );

    $stmt->execute([
        'morada' => $morada,
        'codigo_postal' => $codigoPostal,
        'cidade' => $cidade,
        'pais' => $pais,
        'id' => $id,
        'user_id' => $user['id']
    ]);

    if ($stmt->rowCount() === 0) {
        $check = $pdo->prepare(
            'SELECT id FROM addresses
             WHERE id = :id AND user_id = :user_id'
        );

        $check->execute([
            'id' => $id,
            'user_id' => $user['id']
        ]);

        if (!$check->fetch()) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'message' => 'Endereço não encontrado.'
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }
    }

    echo json_encode([
        'success' => true,
        'message' => 'Endereço atualizado com sucesso.',
        'data' => [
            'id' => $id,
            'morada' => $morada,
            'codigo_postal' => $codigoPostal,
            'cidade' => $cidade,
            'pais' => $pais
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Erro ao atualizar endereço: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao atualizar o endereço.'
    ], JSON_UNESCAPED_UNICODE);
}
