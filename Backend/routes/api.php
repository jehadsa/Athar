<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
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

/*
|--------------------------------------------------------------------------
| مسارات عامة (ما تحتاج توكن)
|--------------------------------------------------------------------------
*/

// تسجيل مستخدم جديد (مريض أو متبرع)
Route::post('/register', [AuthController::class, 'register']);

// تسجيل الدخول
Route::post('/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| مسارات محمية (تحتاج توكن)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // بيانات المستخدم الحالي
    Route::get('/me', [AuthController::class, 'me']);

    // تسجيل الخروج
    Route::post('/logout', [AuthController::class, 'logout']);

    /*
    |--------------------------------------------------------------------------
    | مسارات خاصة بالأدمن فقط
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:admin')->group(function () {

        // سجلات التدقيق
        Route::apiResource('audit-logs', AuditLogController::class)
            ->only(['index', 'show'])
            ->parameters(['audit-logs' => 'auditLog']);

        // إدارة الأدوار
        Route::apiResource('roles', RoleController::class);

        // إدارة الصلاحيات
        Route::apiResource('permissions', PermissionController::class);

        // إدارة المستخدمين
        Route::apiResource('users', UserController::class);

        // ربط الصلاحيات بالأدوار
        Route::get('roles/{role}/permissions', [RolePermissionController::class, 'index']);
        Route::post('roles/{role}/permissions', [RolePermissionController::class, 'attach']);
        Route::put('roles/{role}/permissions', [RolePermissionController::class, 'sync']);
        Route::delete('roles/{role}/permissions/{permission}', [RolePermissionController::class, 'detach']);
    });

    /*
    |--------------------------------------------------------------------------
    | الموارد الأساسية
    |--------------------------------------------------------------------------
    */

    // تصنيفات الحالات الطبية
    Route::apiResource('case-categories', CaseCategoryController::class);

    // المنشآت الطبية
    Route::apiResource('medical-facilities', MedicalFacilityController::class);

    // الجمعيات الخيرية
    Route::apiResource('charities', CharityController::class);

    // المرضى
    Route::apiResource('patients', PatientController::class);

    // الخبراء الطبيين
    Route::apiResource('experts', ExpertController::class);

    // المتبرعين
    Route::apiResource('donors', DonorController::class);

    // الحالات الطبية
    // تغيير حالات التحقق والتمويل للحالة الطبية
    Route::patch('medical-cases/{medical_case}/verification-status', [MedicalCaseController::class, 'updateVerificationStatus']);
    Route::patch('medical-cases/{medical_case}/funding-status', [MedicalCaseController::class, 'updateFundingStatus']);
    Route::apiResource('medical-cases', MedicalCaseController::class);

    // تحديثات الحالة الطبية
    Route::apiResource('case-updates', CaseUpdateController::class);

    // مستندات الحالة الطبية
    Route::get('case-documents/{case_document}/download', [CaseDocumentController::class, 'download']); // تحميل الملف
    Route::apiResource('case-documents', CaseDocumentController::class);

    // التحقق الميداني
    Route::apiResource('field-verifications', FieldVerificationController::class);

    // التبرعات
    Route::post('donations/{donation}/complete', [DonationController::class, 'complete']); // إكمال التبرع
    Route::apiResource('donations', DonationController::class)->only(['index', 'show', 'store']);

    // السجل المالي
    Route::apiResource('financial-ledgers', FinancialLedgerController::class)->only(['index', 'show']);

    // الإشعارات
    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead']); // تعليم الكل كمقروء
    Route::patch('notifications/{notification}/read', [NotificationController::class, 'markAsRead']); // تعليم إشعار واحد
    Route::apiResource('notifications', NotificationController::class)->only(['index', 'show']);

    // حساب أولوية الحالة
    Route::post('medical-cases/{medical_case}/priority-score', [CasePriorityScoreController::class, 'calculate']);
    Route::apiResource('case-priority-scores', CasePriorityScoreController::class)->only(['index', 'show']);

    /*
    |--------------------------------------------------------------------------
    | ربط المستخدمين بالجهات
    |--------------------------------------------------------------------------
    */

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