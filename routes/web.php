<?php

use Illuminate\Support\Facades\Route;

// Frontend FlipPlay (folder frontend/) disajikan dari domain yang sama dengan API.
Route::get('/', fn () => response()->file(base_path('frontend/index.html')));

Route::get('/{page}.html', fn (string $page) => response()->file(base_path("frontend/{$page}.html")))
    ->whereIn('page', ['index', 'login', 'register', 'creator-studio']);

Route::get('/css/style.css', fn () => response()->file(base_path('frontend/css/style.css'), [
    'Content-Type' => 'text/css; charset=UTF-8',
]));

Route::get('/js/{script}.js', fn (string $script) => response()->file(base_path("frontend/js/{$script}.js"), [
    'Content-Type' => 'text/javascript; charset=UTF-8',
]))->whereIn('script', ['config', 'api', 'auth', 'catalog', 'creator-studio']);
