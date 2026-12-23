<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\ViewerController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {

    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

Route::apiResource('media', MediaController::class)
    ->only(['index', 'show'])
    ->parameters(['media' => 'media']);

Route::middleware('auth:api')->group(function () {
    Route::apiResource('viewers', ViewerController::class)->only(['index', 'store', 'show']);

    Route::get('/viewers/{viewer}/watchlist', [ViewerController::class, 'watchlist'])
        ->name('viewers.watchlist.index');

    Route::post('/viewers/{viewer}/watchlist', [ViewerController::class, 'addToWatchlist'])
        ->name('viewers.watchlist.attach');

    Route::delete('/viewers/{viewer}/watchlist/{media}', [ViewerController::class, 'removeFromWatchlist'])
        ->name('viewers.watchlist.detach');

    Route::prefix('creator-studio')
        ->middleware('role:creator')
        ->name('creator-studio.')
        ->group(function () {
            Route::apiResource('media', MediaController::class)->parameters([
                'media' => 'media',
            ]);
        });
});
