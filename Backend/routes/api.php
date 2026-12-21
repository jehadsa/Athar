<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\CaseCategoryController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\PermissionController;

use App\Http\Controllers\Api\MedicalFacilityController;
use App\Http\Controllers\Api\CharityController;
use App\Http\Controllers\Api\PatientController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\ExpertController;
use App\Http\Controllers\Api\DonorController;
use App\Http\Controllers\Api\MedicalCaseController;
use App\Http\Controllers\Api\CaseUpdateController;
use App\Http\Controllers\Api\CaseDocumentController;
use App\Http\Controllers\Api\FieldVerificationController;
use App\Http\Controllers\Api\DonationController;
use App\Http\Controllers\Api\FinancialLedgerController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\CasePriorityScoreController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\CharityUserController;
use App\Http\Controllers\Api\MedicalFacilityUserController;
use App\Http\Controllers\Api\RolePermissionController;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // سجلات التدقيق وإدارة الأدوار والصلاحيات (أدمن فقط)
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('audit-logs', AuditLogController::class)
            ->only(['index', 'show'])
            ->parameters(['audit-logs' => 'auditLog']);

        Route::apiResource('roles', RoleController::class);
        Route::apiResource('permissions', PermissionController::class);
        Route::apiResource('users', UserController::class);

        // صلاحيات الأدوار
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

    // موظفو الجمعيات
    Route::get('charities/{charity}/users', [CharityUserController::class, 'index']);
    Route::post('charities/{charity}/users', [CharityUserController::class, 'store']);
    Route::put('charities/{charity}/users/{user}', [CharityUserController::class, 'update']);
    Route::delete('charities/{charity}/users/{user}', [CharityUserController::class, 'destroy']);

    // موظفو المنشآت الطبية
    Route::get('medical-facilities/{medical_facility}/users', [MedicalFacilityUserController::class, 'index']);
    Route::post('medical-facilities/{medical_facility}/users', [MedicalFacilityUserController::class, 'store']);
    Route::put('medical-facilities/{medical_facility}/users/{user}', [MedicalFacilityUserController::class, 'update']);
    Route::delete('medical-facilities/{medical_facility}/users/{user}', [MedicalFacilityUserController::class, 'destroy']);
});
