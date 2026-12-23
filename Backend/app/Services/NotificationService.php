<?php

namespace App\Services;

use App\Models\MedicalCase;
use App\Models\Notification;
use App\Models\User;

class NotificationService
{
    public function send(
        ?int $userId,
        string $type,
        string $title,
        string $message,
        ?int $medicalCaseId = null,
        string $channel = 'in_app'
    ): ?Notification {
        // عمود medical_case_id غير قابل لـ null في جدول notifications
        if (! $userId || ! $medicalCaseId) {
            return null;
        }

        return Notification::create([
            'user_id'         => $userId,
            'medical_case_id' => $medicalCaseId,
            'type'            => $type,
            'title'           => $title,
            'message'         => $message,
            'channel'         => $channel,
            'is_read'         => false,
            'read_at'         => null,
        ]);
    }

    public function notifyAdmins(
        string $type,
        string $title,
        string $message,
        ?int $medicalCaseId = null
    ): void {
        $adminIds = User::whereHas('role', function ($query) {
            $query->where('name', 'admin');
        })->pluck('id');

        foreach ($adminIds as $adminId) {
            $this->send($adminId, $type, $title, $message, $medicalCaseId);
        }
    }

    public function notifyCaseCreated(MedicalCase $medicalCase): void
    {
        $this->notifyAdmins(
            'case_created',
            'حالة طبية جديدة',
            "تم تقديم حالة جديدة ({$medicalCase->case_number}) وهي بانتظار المراجعة.",
            $medicalCase->id
        );
    }

    public function notifyVerificationChanged(
        MedicalCase $medicalCase,
        string $newStatus,
        ?string $reason = null
    ): void {
        $medicalCase->loadMissing('patient');
        $patientUserId = $medicalCase->patient?->user_id;

        switch ($newStatus) {
            case 'under_review':
                $this->send(
                    $patientUserId,
                    'case_under_review',
                    'حالتك قيد المراجعة',
                    "بدأت مراجعة الحالة ({$medicalCase->case_number}).",
                    $medicalCase->id
                );
                break;

            case 'approved':
                $this->send(
                    $patientUserId,
                    'case_approved',
                    'تم اعتماد حالتك',
                    "تم اعتماد الحالة ({$medicalCase->case_number}) ونشرها للتمويل.",
                    $medicalCase->id
                );
                break;

            case 'rejected':
                $this->send(
                    $patientUserId,
                    'case_rejected',
                    'تم رفض الحالة',
                    "تم رفض الحالة ({$medicalCase->case_number}). السبب: {$reason}",
                    $medicalCase->id
                );
                break;

            case 'needs_revision':
                $this->send(
                    $patientUserId,
                    'case_needs_revision',
                    'الحالة تحتاج تعديلاً',
                    "يرجى تعديل الحالة ({$medicalCase->case_number}). الملاحظة: {$reason}",
                    $medicalCase->id
                );
                break;

            case 'pending':
                $this->notifyAdmins(
                    'case_resubmitted',
                    'إعادة إرسال حالة',
                    "تم تعديل الحالة ({$medicalCase->case_number}) وإعادة إرسالها للمراجعة.",
                    $medicalCase->id
                );
                break;
        }
    }

    public function notifyDonationCompleted(
        MedicalCase $medicalCase,
        ?int $donorUserId,
        float $amount,
        string $currency = 'USD',
        bool $isFullyFunded = false
    ): void {
        $medicalCase->loadMissing('patient');
        $patientUserId   = $medicalCase->patient?->user_id;
        $formattedAmount = number_format($amount, 2) . ' ' . strtoupper($currency);

        // إشعار للمتبرع
        $this->send(
            $donorUserId,
            'donation_completed',
            'تم إتمام تبرعك بنجاح',
            "شكراً لمساهمتك بمبلغ {$formattedAmount} لصالح الحالة ({$medicalCase->case_number}).",
            $medicalCase->id
        );

        // إشعار للمريض (دون كشف هوية المتبرع)
        $this->send(
            $patientUserId,
            'donation_received',
            'وصل تبرع جديد لحالتك',
            "تم استلام تبرع بقيمة {$formattedAmount} للحالة ({$medicalCase->case_number}).",
            $medicalCase->id
        );

        if ($isFullyFunded) {
            $this->send(
                $patientUserId,
                'case_funded',
                'اكتمل تمويل حالتك',
                "وصلت الحالة ({$medicalCase->case_number}) إلى المبلغ المطلوب بالكامل.",
                $medicalCase->id
            );

            $this->notifyAdmins(
                'case_funded',
                'اكتمال تمويل حالة',
                "الحالة ({$medicalCase->case_number}) اكتمل تمويلها بالكامل.",
                $medicalCase->id
            );
        }
    }

    public function notifyFieldVerificationRecorded(
        MedicalCase $medicalCase,
        string $verificationType,
        bool $medicalApproved,
        bool $financialApproved
    ): void {
        $parts = [];
        if ($medicalApproved) {
            $parts[] = 'طبياً';
        }
        if ($financialApproved) {
            $parts[] = 'مالياً';
        }

        $summary = count($parts) > 0
            ? 'تم اعتماد التحقق ' . implode(' و', $parts)
            : 'تم تسجيل تقرير تحقق ميداني';

        $this->notifyAdmins(
            'field_verification_recorded',
            'تحديث تحقق ميداني',
            "{$summary} ({$verificationType}) للحالة ({$medicalCase->case_number}).",
            $medicalCase->id
        );
    }
}
