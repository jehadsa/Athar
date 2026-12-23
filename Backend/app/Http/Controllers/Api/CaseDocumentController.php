<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CaseDocument;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CaseDocumentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = CaseDocument::query()->latest();

        if ($request->filled('medical_case_id')) {
            $query->where('medical_case_id', $request->integer('medical_case_id'));
        }

        return response()->json($query->paginate(15));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'medical_case_id' => ['required', 'integer', 'exists:medical_cases,id'],
            'doc_type'        => ['required', 'string', 'max:30'],
            'is_confidential' => ['sometimes', 'boolean'],
            'file'            => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,doc,docx', 'max:10240'],
        ]);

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
        return response()->json($caseDocument);
    }

    public function update(Request $request, CaseDocument $caseDocument): JsonResponse
    {
        $data = $request->validate([
            'doc_type'        => ['sometimes', 'string', 'max:30'],
            'is_confidential' => ['sometimes', 'boolean'],
        ]);

        $caseDocument->update($data);

        return response()->json($caseDocument);
    }

    public function destroy(CaseDocument $caseDocument): Response
    {
        if ($caseDocument->file_path) {
            Storage::disk('local')->delete($caseDocument->file_path);
        }

        $caseDocument->delete();

        return response()->noContent();
    }

    public function download(CaseDocument $caseDocument): StreamedResponse|JsonResponse
    {
        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk('local');

        if (! $caseDocument->file_path || ! $disk->exists($caseDocument->file_path)) {
            return response()->json(['message' => 'File not found.'], 404);
        }

        $downloadName = $caseDocument->original_name ?: basename($caseDocument->file_path);

        return $disk->download($caseDocument->file_path, $downloadName);
    }
}
