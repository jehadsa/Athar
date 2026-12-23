<?php

use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CaseCategoryController;
use App\Http\Controllers\Api\CaseDocumentController;
use App\Http\Controllers\Api\CasePriorityScoreController;
use App\Http\Controllers\Api\CaseUpdateController;
use App\Http\Controllers\Api\CharityController;
use App\Http\Controllers\Api\CharityUserController;
use App\Http\Controllers\Api\DonationController;
use App\Http\Controllers\Api\DonorController;
use App\Http\Controllers\Api\ExpertController;
use App\Http\Controllers\Api\FieldVerificationController;
use App\Http\Controllers\Api\FinancialLedgerController;
use App\Http\Controllers\Api\MedicalCaseController;
use App\Http\Controllers\Api\MedicalFacilityController;
use App\Http\Controllers\Api\MedicalFacilityUserController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PatientController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\RolePermissionController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// مسارات المصادقة العامة
Route::prefix('auth')->middleware('throttle:6,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);

    // سجلات التدقيق وإدارة الأدوار والصلاحيات (أدمن فقط)
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('audit-logs', AuditLogController::class)
            ->only(['index', 'show'])
            ->parameters(['audit-logs' => 'auditLog']);

        Route::apiResource('roles', RoleController::class);
        Route::apiResource('permissions', PermissionController::class);
        Route::apiResource('users', UserController::class);

        Route::get('roles/{role}/permissions', [RolePermissionController::class, 'index']);
        Route::post('roles/{role}/permissions', [RolePermissionController::class, 'attach']);
        Route::put('roles/{role}/permissions', [RolePermissionController::class, 'sync']);
        Route::delete('roles/{role}/permissions/{permission}', [RolePermissionController::class, 'detach']);
    });

    Route::apiResource('case-categories', CaseCategoryController::class);
    Route::apiResource('medical-facilities', MedicalFacilityController::class);
    Route::apiResource('charities', CharityController::class);
    Route::apiResource('patients', PatientController::class);
    Route::apiResource('experts', ExpertController::class);
    Route::apiResource('donors', DonorController::class);
    Route::apiResource('medical-cases', MedicalCaseController::class);
    Route::apiResource('case-updates', CaseUpdateController::class);

    Route::get('case-documents/{case_document}/download', [CaseDocumentController::class, 'download']);
    Route::apiResource('case-documents', CaseDocumentController::class);


    Route::apiResource('field-verifications', FieldVerificationController::class);

    Route::post('donations/{donation}/complete', [DonationController::class, 'complete']);
    Route::apiResource('donations', DonationController::class)->only(['index', 'show', 'store']);

    Route::apiResource('financial-ledgers', FinancialLedgerController::class)->only(['index', 'show']);

    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::patch('notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::apiResource('notifications', NotificationController::class)->only(['index', 'show']);

    Route::post('medical-cases/{medical_case}/priority-score', [CasePriorityScoreController::class, 'calculate']);
    Route::apiResource('case-priority-scores', CasePriorityScoreController::class)->only(['index', 'show']);



    // موظفو الجمعيات (بأسماء مسارات صريحة لتطابق الاختبارات و React)
    Route::prefix('charities/{charity}/users')
        ->name('charities.users.')
        ->group(function () {
            Route::get('/', [CharityUserController::class, 'index'])->name('index');
            Route::post('/', [CharityUserController::class, 'store'])->name('store');
            Route::match(['put', 'patch'], '/{user}', [CharityUserController::class, 'update'])->name('update');
            Route::delete('/{user}', [CharityUserController::class, 'destroy'])->name('destroy');
        });
   // موظفو المنشآت الطبية
    Route::prefix('medical-facilities/{medical_facility}/users')
        ->name('medical-facilities.users.')
        ->group(function () {
            Route::get('/', [MedicalFacilityUserController::class, 'index'])->name('index');
            Route::post('/', [MedicalFacilityUserController::class, 'store'])->name('store');
            Route::match(['put', 'patch'], '/{user}', [MedicalFacilityUserController::class, 'update'])->name('update');
            Route::delete('/{user}', [MedicalFacilityUserController::class, 'destroy'])->name('destroy');
        });
});
