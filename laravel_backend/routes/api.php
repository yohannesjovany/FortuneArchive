<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\PostController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
| All routes are prefixed with /api automatically by bootstrap/app.php
*/

Route::middleware('api')->group(function () {
    // Posts list (with search & category filter via query params)
    Route::get('/posts', [PostController::class, 'index']);

    // Single post
    Route::get('/posts/{id}', [PostController::class, 'show'])->whereNumber('id');

    // Explicit search endpoint
    Route::get('/search', [PostController::class, 'search']);

    // Categories with counts
    Route::get('/categories', [PostController::class, 'categories']);
});
