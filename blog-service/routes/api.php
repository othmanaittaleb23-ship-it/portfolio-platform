<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\CommentController;

Route::apiResource('articles', ArticleController::class);
Route::get('articles/{article}/comments', [CommentController::class, 'index']);
Route::post('articles/{article}/comments', [CommentController::class, 'store']);
Route::delete('comments/{comment}', [CommentController::class, 'destroy']);
Route::post('articles/{article}/like', [ArticleController::class, 'like']);
