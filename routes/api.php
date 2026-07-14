<?php

use App\Http\Controllers\Admin\AdminCreditController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminGenerationLogController;
use App\Http\Controllers\Admin\AdminPrdController;
use App\Http\Controllers\Admin\AdminProviderController;
use App\Http\Controllers\Admin\AdminSettingController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\AdminVoucherController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PaymentWebhookController;
use App\Http\Controllers\Api\PrdController;
use App\Http\Controllers\Api\PricingController;
use App\Http\Controllers\Api\SubscriptionController;
use App\Http\Controllers\Api\VoucherController;
use Illuminate\Support\Facades\Route;

// Auth routes (public)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Billing & Pricing
Route::get('/pricing', [PricingController::class, 'index']);
Route::post('/webhooks/payment', [PaymentWebhookController::class, 'handle']);

// Protected routes
Route::middleware(['auth:sanctum', 'active_user'])->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // PRD CRUD
    Route::get('/prds', [PrdController::class, 'index']);
    Route::post('/prds', [PrdController::class, 'store']);
    Route::get('/prds/{prd}', [PrdController::class, 'show']);
    Route::delete('/prds/{prd}', [PrdController::class, 'destroy']);

    // PRD Flow
    Route::post('/prds/{prd}/input', [PrdController::class, 'saveInput']);
    Route::post('/prds/{prd}/generate-questions', [PrdController::class, 'generateQuestions']);
    Route::post('/prds/{prd}/answer-questions', [PrdController::class, 'answerQuestions']);
    Route::post('/prds/{prd}/generate-structure', [PrdController::class, 'generateStructure']);
    Route::put('/prds/{prd}/structure', [PrdController::class, 'updateStructure']);
    Route::post('/prds/{prd}/approve-structure', [PrdController::class, 'approveStructure']);
    Route::post('/prds/{prd}/generate-prd', [PrdController::class, 'generatePrd']);
    Route::put('/prds/{prd}/prd-content', [PrdController::class, 'updatePrdContent']);
    Route::post('/prds/{prd}/regenerate-prd', [PrdController::class, 'regeneratePrd']);
    Route::post('/prds/{prd}/generate-tasks', [PrdController::class, 'generateTasks']);
    Route::get('/prds/{prd}/status', [PrdController::class, 'status']);
    Route::get('/prds/{prd}/versions/{versionNumber}', [PrdController::class, 'getVersion']);

    // Subscriptions
    Route::get('/subscriptions/me', [SubscriptionController::class, 'me']);
    Route::post('/subscriptions/checkout', [SubscriptionController::class, 'checkout']);
    Route::post('/subscriptions/cancel', [SubscriptionController::class, 'cancel']);

    // Vouchers
    Route::post('/vouchers/redeem', [VoucherController::class, 'redeem']);

    // Superadmin Routes
    Route::middleware('superadmin')->prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminDashboardController::class, 'index']);

        Route::get('/users', [AdminUserController::class, 'index']);
        Route::put('/users/{user}/status', [AdminUserController::class, 'updateStatus']);
        Route::post('/users/{user}/reset-password', [AdminUserController::class, 'resetPassword']);

        Route::get('/logs', [AdminGenerationLogController::class, 'index']);
        Route::get('/prds', [AdminPrdController::class, 'index']);

        Route::apiResource('/providers', AdminProviderController::class)->except(['show']);
        Route::put('/providers/{providerConfig}/toggle', [AdminProviderController::class, 'toggleActive']);
        Route::put('/providers/{providerConfig}/default', [AdminProviderController::class, 'setDefault']);

        Route::get('/credits', [AdminCreditController::class, 'index']);
        Route::get('/credits/transactions', [AdminCreditController::class, 'transactions']);
        Route::post('/credits/adjust', [AdminCreditController::class, 'adjust']);

        Route::get('/settings/features', [AdminSettingController::class, 'features']);
        Route::put('/settings/features/{featureFlag}', [AdminSettingController::class, 'toggleFeature']);

        // Vouchers Admin
        Route::apiResource('/vouchers', AdminVoucherController::class)->except(['show', 'destroy']);
        Route::get('/vouchers/{voucher}/redemptions', [AdminVoucherController::class, 'redemptions']);
    });
});
