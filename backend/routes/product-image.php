<?php

$imageFilename = basename($imageFilename ?? '');

if (
    !preg_match(
        '/^[a-f0-9]{32}\.(jpg|png|webp)$/i',
        $imageFilename
    )
) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Nome de imagem inválido.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$uploadDirectory = __DIR__ . '/../uploads/products/';
$imagePath = $uploadDirectory . $imageFilename;

if (!is_file($imagePath)) {
    http_response_code(404);
    echo json_encode([
        'success' => false,
        'message' => 'Imagem não encontrada.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$mimeType = mime_content_type($imagePath);

$allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
];

if (!in_array($mimeType, $allowedMimeTypes, true)) {
    http_response_code(404);
    echo json_encode([
        'success' => false,
        'message' => 'Formato de imagem não permitido.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

header('Content-Type: ' . $mimeType);
header('Content-Length: ' . filesize($imagePath));
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=31536000, immutable');

readfile($imagePath);
exit;
