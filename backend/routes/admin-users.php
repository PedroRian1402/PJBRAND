<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$currentUser = requireAdmin();

$method = $_SERVER['REQUEST_METHOD'];

try {
    // GET: listar utilizadores ou consultar detalhes
    if ($method === 'GET') {
        $id = $_GET['id'] ?? null;

        if ($id !== null) {
            $id = filter_var($id, FILTER_VALIDATE_INT);

            if (!$id || $id < 1) {
                http_response_code(400);

                echo json_encode([
                    'success' => false,
                    'message' => 'ID de utilizador inválido.'
                ], JSON_UNESCAPED_UNICODE);

                exit;
            }

            $stmt = $pdo->prepare(
                'SELECT
                    u.id,
                    u.nome,
                    u.email,
                    u.tipo_utilizador,
                    u.ativo,
                    u.created_at,
                    u.updated_at,
                    COUNT(o.id) AS total_encomendas
                 FROM users u
                 LEFT JOIN orders o ON o.user_id = u.id
                 WHERE u.id = :id
                 GROUP BY
                    u.id,
                    u.nome,
                    u.email,
                    u.tipo_utilizador,
                    u.ativo,
                    u.created_at,
                    u.updated_at'
            );

            $stmt->execute(['id' => $id]);
            $user = $stmt->fetch();

            if (!$user) {
                http_response_code(404);

                echo json_encode([
                    'success' => false,
                    'message' => 'Utilizador não encontrado.'
                ], JSON_UNESCAPED_UNICODE);

                exit;
            }

            $user['id'] = (int) $user['id'];
            $user['ativo'] = (int) $user['ativo'];
            $user['total_encomendas'] = (int) $user['total_encomendas'];

            echo json_encode([
                'success' => true,
                'data' => $user
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        $stmt = $pdo->query(
            'SELECT
                u.id,
                u.nome,
                u.email,
                u.tipo_utilizador,
                u.ativo,
                u.created_at,
                COUNT(o.id) AS total_encomendas
             FROM users u
             LEFT JOIN orders o ON o.user_id = u.id
             GROUP BY
                u.id,
                u.nome,
                u.email,
                u.tipo_utilizador,
                u.ativo,
                u.created_at
             ORDER BY u.created_at DESC, u.id DESC'
        );

        $users = $stmt->fetchAll();

        foreach ($users as &$user) {
            $user['id'] = (int) $user['id'];
            $user['ativo'] = (int) $user['ativo'];
            $user['total_encomendas'] = (int) $user['total_encomendas'];
        }

        unset($user);

        echo json_encode([
            'success' => true,
            'data' => $users
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // PATCH: alterar tipo de utilizador e/ou estado da conta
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

        $hasTipo = array_key_exists('tipo_utilizador', $data);
        $hasAtivo = array_key_exists('ativo', $data);

        $tipo = $data['tipo_utilizador'] ?? null;
        $ativo = $data['ativo'] ?? null;

        if (
            !$id ||
            $id < 1 ||
            (!$hasTipo && !$hasAtivo) ||
            ($hasTipo && !in_array(
                $tipo,
                ['cliente', 'administrador'],
                true
            )) ||
            ($hasAtivo && !in_array($ativo, [0, 1], true))
        ) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'message' => 'Dados inválidos para atualizar o utilizador.'
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        $pdo->beginTransaction();

        // Serializar alterações administrativas a utilizadores.
        // Evita decisões concorrentes sobre o último administrador.
        $pdo->query(
            'SELECT id FROM users FOR UPDATE'
        )->fetchAll();

        $stmt = $pdo->prepare(
            'SELECT id, tipo_utilizador, ativo
             FROM users
             WHERE id = :id'
        );

        $stmt->execute(['id' => $id]);
        $targetUser = $stmt->fetch();

        if (!$targetUser) {
            $pdo->rollBack();

            http_response_code(404);

            echo json_encode([
                'success' => false,
                'message' => 'Utilizador não encontrado.'
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        $currentTipo = $targetUser['tipo_utilizador'];
        $currentAtivo = (int) $targetUser['ativo'];

        $newTipo = $hasTipo ? $tipo : $currentTipo;
        $newAtivo = $hasAtivo ? $ativo : $currentAtivo;

        // Impedir alterações às próprias permissões ou estado.
        if (
            (int) $id === (int) $currentUser['id'] &&
            (
                $newTipo !== 'administrador' ||
                $newAtivo !== 1
            )
        ) {
            $pdo->rollBack();

            http_response_code(403);

            echo json_encode([
                'success' => false,
                'message' => 'Não pode remover as próprias permissões administrativas nem desativar a sua conta.'
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        // Proteger o último administrador ativo.
        $isCurrentlyActiveAdmin =
            $currentTipo === 'administrador' &&
            $currentAtivo === 1;

        $willRemainActiveAdmin =
            $newTipo === 'administrador' &&
            $newAtivo === 1;

        if ($isCurrentlyActiveAdmin && !$willRemainActiveAdmin) {
            $countStmt = $pdo->query(
                "SELECT COUNT(*)
                 FROM users
                 WHERE tipo_utilizador = 'administrador'
                   AND ativo = 1"
            );

            $activeAdmins = (int) $countStmt->fetchColumn();

            if ($activeAdmins <= 1) {
                $pdo->rollBack();

                http_response_code(409);

                echo json_encode([
                    'success' => false,
                    'message' => 'Não é possível remover ou desativar o último administrador ativo.'
                ], JSON_UNESCAPED_UNICODE);

                exit;
            }
        }

        $stmt = $pdo->prepare(
            'UPDATE users
             SET tipo_utilizador = :tipo,
                 ativo = :ativo
             WHERE id = :id'
        );

        $stmt->execute([
            'tipo' => $newTipo,
            'ativo' => $newAtivo,
            'id' => $id
        ]);

        $pdo->commit();

        echo json_encode([
            'success' => true,
            'message' => 'Utilizador atualizado com sucesso.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Método não permitido.'
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log('Erro na gestão de utilizadores: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Ocorreu um erro ao gerir os utilizadores.'
    ], JSON_UNESCAPED_UNICODE);
}
