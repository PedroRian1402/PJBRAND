<?php

require_once __DIR__ . '/../middleware/auth.php';

$user = requireAuth();

echo json_encode([
    'success' => true,
    'data' => $user
], JSON_UNESCAPED_UNICODE);
