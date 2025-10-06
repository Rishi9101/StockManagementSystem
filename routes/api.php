<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Middleware\AdminMiddleware;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('categories', CategoryController::class);

    // ✅ Put search route BEFORE resource routes to avoid conflicts
    Route::get('/products/search', [ProductController::class, 'search']);
    Route::apiResource('products', ProductController::class);

    Route::apiResource('orders', OrderController::class)->only(['index', 'store', 'show']);

    Route::get('/invoices/{orderId}', [InvoiceController::class, 'show']);
    Route::get('/invoices/{orderId}/generate', [InvoiceController::class, 'generate']);

    // Admin routes protected by AdminMiddleware
    Route::prefix('admin/reports')->middleware(AdminMiddleware::class)->group(function () {
        Route::get('/daily-sales', [ReportController::class, 'dailySales']);
        Route::get('/sales-by-date-range', [ReportController::class, 'salesByDateRange']);
        Route::get('/stock-levels', [ReportController::class, 'stockLevels']);
    });
});
