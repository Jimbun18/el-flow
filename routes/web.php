<?php

use Illuminate\Support\Facades\Route;

Route::any('{any}', function () {
    $path = public_path('build/index.html');
    if (file_exists($path)) {
        return file_get_contents($path);
    }

    return response('Frontend build not found. Silakan jalankan `npm run build` atau gunakan Vite dev server di port 5173.', 404);
})->where('any', '^(?!api|sanctum).*$');
