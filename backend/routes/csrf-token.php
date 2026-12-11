<?php

if (
    !isset($_SESSION['csrf_token']) ||
    !is_string($_SESSION['csrf_token'])
) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

echo json_encode([
    'success' => true,
    'data' => [
        'token' => $_SESSION['csrf_token']
    ]
], JSON_UNESCAPED_UNICODE);