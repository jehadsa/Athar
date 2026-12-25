<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CaseDocument;
use App\Models\MedicalCase;
use App\Models\User;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CaseDocumentController extends Controller
{
    private function isPrivilegedDocumentUser(User $user): bool
    {
        return $user->hasRole('admin')
            || $user->charities()->exists()
            || $user->medicalFacilities()->exists()
            || $user->expert()->exists();
    }

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', CaseDocument::class);

        $validated = $request->validate([
            'medical_case_id' => ['nullable', 'integer'],
            'per_page'        => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $user = $request->user();
        $query = CaseDocument::query()
            ->with('medicalCase')
            ->latest();

        if (! $this->isPrivilegedDocumentUser($user)) {
            $patientId = $user->patient?->id;

            if ($patientId === null) {
                return response()->json([
                    'data'  => [],
                    'total' => 0,
                ]);
            }

            $query->whereHas('medicalCase', function ($q) use ($patientId) {
                $q->where('patient_id', $patientId);
            });
        }

        $query->whereHas('medicalCase', fn ($q) => $q->relatedTo($request->user()));

        if (array_key_exists('medical_case_id', $validated) && $validated['medical_case_id'] !== null) {
            $query->where('medical_case_id', $validated['medical_case_id']);
        }

        return response()->json(
            $query->paginate($validated['per_page'] ?? 15)
        );
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('create', CaseDocument::class);

        $data = $request->validate([
            'medical_case_id' => ['required', 'integer', 'exists:medical_cases,id'],
            'doc_type'        => ['required', 'string', 'max:30'],
            'is_confidential' => ['sometimes', 'boolean'],
            'file'            => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,doc,docx', 'max:10240'],
        ]);

        $case = MedicalCase::findOrFail($data['medical_case_id']);
        $user = $request->user();

        $patientId = $user->patient?->id;
        $isOwner = $patientId !== null && (int) $case->patient_id === (int) $patientId;

        if (! $case->isRelatedTo($user)) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $file = $request->file('file');
        $path = $file->store('case-documents/' . $data['medical_case_id'], 'local');

        $document = CaseDocument::create([
            'medical_case_id' => $data['medical_case_id'],
            'doc_type'        => $data['doc_type'],
            'file_path'       => $path,
            'original_name'   => Str::limit($file->getClientOriginalName(), 255, ''),
            'mime_type'       => $file->getMimeType(),
            'is_confidential' => $data['is_confidential'] ?? false,
        ]);

        return response()->json($document, 201);
    }

    public function show(CaseDocument $caseDocument): JsonResponse
    {
        Gate::authorize('view', $caseDocument);

        return response()->json($caseDocument);
    }

    public function update(Request $request, CaseDocument $caseDocument): JsonResponse
    {
        Gate::authorize('update', $caseDocument);

        $data = $request->validate([
            'doc_type'        => ['sometimes', 'string', 'max:30'],
            'is_confidential' => ['sometimes', 'boolean'],
        ]);

        $caseDocument->update($data);

        return response()->json($caseDocument);
    }

    public function destroy(CaseDocument $caseDocument): Response
    {
        Gate::authorize('delete', $caseDocument);

        if ($caseDocument->file_path) {
            Storage::disk('local')->delete($caseDocument->file_path);
        }

        $caseDocument->delete();

        return response()->noContent();
    }

    public function download(CaseDocument $caseDocument): StreamedResponse|JsonResponse
    {
        Gate::authorize('download', $caseDocument);

        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk('local');

        if (! $caseDocument->file_path || ! $disk->exists($caseDocument->file_path)) {
            return response()->json(['message' => 'File not found.'], 404);
        }

        $downloadName = $caseDocument->original_name ?: basename($caseDocument->file_path);

        return $disk->download($caseDocument->file_path, $downloadName);
    }
}
