<?php

<<<<<<< HEAD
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
use App\Http\Controllers\Api\JoinRequestController;
use App\Http\Controllers\Api\PublicController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| مسارات المصادقة العامة
|--------------------------------------------------------------------------
*/
Route::prefix('public')->middleware('throttle:60,1,public')->group(function () {
    Route::get('cases', [PublicController::class, 'cases']);
    Route::get('cases/{id}', [PublicController::class, 'showCase'])->whereNumber('id');
    Route::get('stats', [PublicController::class, 'stats']);
    Route::get('medical-facilities', [PublicController::class, 'facilities']);
    Route::get('charities', [PublicController::class, 'charities']);
});
Route::post('join-requests', [JoinRequestController::class, 'store'])->middleware('throttle:6,1,join');

$registerAuthRoutes = function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
};

Route::prefix('auth')->middleware('throttle:6,1,auth')->group($registerAuthRoutes);

// توافقية مع المسارات القديمة إن كان الفرونت يستخدمها مباشرة
Route::middleware('throttle:6,1,auth')->group($registerAuthRoutes);

/*
|--------------------------------------------------------------------------
| مسارات محمية (تحتاج توكن)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    // بيانات المستخدم الحالي
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/user', [AuthController::class, 'me']);

    // تسجيل الخروج
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    /*
    |--------------------------------------------------------------------------
    | مسارات خاصة بالأدمن فقط
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:admin')->group(function () {
        Route::get('join-requests', [JoinRequestController::class, 'index']);
        Route::post('join-requests/{joinRequest}/approve', [JoinRequestController::class, 'approve']);
        Route::post('join-requests/{joinRequest}/reject', [JoinRequestController::class, 'reject']);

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

        // إدارة تصنيفات الحالات الطبية (القراءة متاحة للجميع بالأسفل)
        Route::apiResource('case-categories', CaseCategoryController::class)
            ->only(['store', 'update', 'destroy']);
    });

    /*
    |--------------------------------------------------------------------------
    | الموارد الأساسية
    |--------------------------------------------------------------------------
    */

    // تصنيفات الحالات الطبية (قراءة فقط للمستخدمين؛ التعديل للأدمن بالأعلى)
    Route::apiResource('case-categories', CaseCategoryController::class)
        ->only(['index', 'show']);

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
    Route::patch('medical-cases/{medical_case}/verification-status', [MedicalCaseController::class, 'updateVerificationStatus'])
        ->name('medical-cases.verification-status');
    Route::patch('medical-cases/{medical_case}/funding-status', [MedicalCaseController::class, 'updateFundingStatus'])
        ->name('medical-cases.funding-status');
    Route::apiResource('medical-cases', MedicalCaseController::class);

    // تحديثات الحالة الطبية
    Route::apiResource('case-updates', CaseUpdateController::class);

    // مستندات الحالة الطبية
    Route::get('case-documents/{case_document}/download', [CaseDocumentController::class, 'download']);
    Route::apiResource('case-documents', CaseDocumentController::class);

    // التحقق الميداني
    Route::apiResource('field-verifications', FieldVerificationController::class);

    // التبرعات
    Route::post('donations/{donation}/complete', [DonationController::class, 'complete']);
    Route::apiResource('donations', DonationController::class)->only(['index', 'show', 'store']);

    // السجل المالي
    Route::apiResource('financial-ledgers', FinancialLedgerController::class)->only(['index', 'show']);

    // الإشعارات
    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::patch('notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::apiResource('notifications', NotificationController::class)->only(['index', 'show']);

    // حساب أولوية الحالة
    Route::post('medical-cases/{medical_case}/priority-score', [CasePriorityScoreController::class, 'calculate']);
    Route::apiResource('case-priority-scores', CasePriorityScoreController::class)->only(['index', 'show']);

    // موظفو الجمعيات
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
=======
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
>>>>>>> origin/main
