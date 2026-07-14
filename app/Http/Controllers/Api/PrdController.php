<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\GeneratePrdDocumentJob;
use App\Jobs\GenerateQuestionsJob;
use App\Jobs\GenerateStructureJob;
use App\Jobs\GenerateTaskBreakdownJob;
use App\Models\Prd;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrdController extends Controller
{
    /**
     * List all PRDs for the authenticated user
     */
    public function index(Request $request): JsonResponse
    {
        $query = $request->user()->prds()->withCount('versions');

        if ($search = $request->query('search')) {
            $query->where('title', 'like', "%{$search}%");
        }

        $prds = $query->orderByDesc('updated_at')->paginate(12);

        return response()->json($prds);
    }

    /**
     * Create a new PRD
     */
    public function store(Request $request): JsonResponse
    {
        if ($request->user()->hasExceededPrdLimit()) {
            return response()->json([
                'message' => 'Anda telah mencapai batas maksimum pembuatan PRD untuk periode langganan saat ini. Silakan upgrade ke paket Pro untuk membuat PRD tanpa batas.',
            ], 403);
        }

        $prd = $request->user()->prds()->create([
            'title' => 'PRD Baru',
            'status' => 'draft',
        ]);

        return response()->json($prd, 201);
    }

    /**
     * Get a single PRD with all relations
     */
    public function show(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        $prd->load([
            'input',
            'structure',
            'activeVersion.tasks',
            'versions' => fn ($q) => $q->select('id', 'prd_id', 'version_number', 'is_active', 'created_at'),
            'generationLogs' => fn ($q) => $q->latest()->limit(5),
        ]);

        return response()->json($prd);
    }

    /**
     * Delete a PRD
     */
    public function destroy(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);
        $prd->delete();

        return response()->json(['message' => 'PRD berhasil dihapus.']);
    }

    /**
     * Save initial idea + tech preference
     */
    public function saveInput(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        $validated = $request->validate([
            'idea_text' => ['required', 'string', 'min:10', 'max:2000'],
            'tech_preference_mode' => ['required', 'in:ai_choose,manual'],
            'tech_stack' => ['nullable', 'array'],
            'tech_stack.frontend' => ['nullable', 'string'],
            'tech_stack.backend' => ['nullable', 'string'],
            'tech_stack.database' => ['nullable', 'string'],
            'tech_stack.deployment' => ['nullable', 'string'],
        ]);

        $prd->input()->updateOrCreate(
            ['prd_id' => $prd->id],
            $validated
        );

        // Auto-update title from idea
        $title = mb_substr($validated['idea_text'], 0, 80);
        $prd->update([
            'title' => $title,
            'status' => 'input',
        ]);

        return response()->json($prd->load('input'));
    }

    /**
     * Trigger AI to generate clarification questions
     */
    public function generateQuestions(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        if (! $prd->input) {
            return response()->json(['message' => 'Simpan ide awal terlebih dahulu.'], 422);
        }

        GenerateQuestionsJob::dispatch($prd);

        return response()->json(['message' => 'Memproses pertanyaan klarifikasi...', 'status' => 'processing']);
    }

    /**
     * Save user's answers to clarification questions
     */
    public function answerQuestions(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        $validated = $request->validate([
            'answers' => ['required', 'array'],
        ]);

        $prd->input->update([
            'clarification_answers' => $validated['answers'],
        ]);

        return response()->json($prd->load('input'));
    }

    /**
     * Trigger AI to generate feature structure
     */
    public function generateStructure(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        if (! $prd->input || empty($prd->input->clarification_answers)) {
            return response()->json(['message' => 'Jawab pertanyaan klarifikasi terlebih dahulu.'], 422);
        }

        GenerateStructureJob::dispatch($prd);

        return response()->json(['message' => 'Memproses struktur fitur...', 'status' => 'processing']);
    }

    /**
     * Update structure manually
     */
    public function updateStructure(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        $validated = $request->validate([
            'structure_data' => ['required', 'array'],
        ]);

        $prd->structure()->updateOrCreate(
            ['prd_id' => $prd->id],
            ['structure_data' => $validated['structure_data']]
        );

        return response()->json($prd->load('structure'));
    }

    /**
     * Approve structure
     */
    public function approveStructure(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        if (! $prd->structure) {
            return response()->json(['message' => 'Belum ada struktur untuk diapprove.'], 422);
        }

        $prd->structure->update(['is_approved' => true]);

        return response()->json(['message' => 'Struktur disetujui.']);
    }

    /**
     * Generate PRD document
     */
    public function generatePrd(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        if (! $prd->structure || ! $prd->structure->is_approved) {
            return response()->json(['message' => 'Setujui struktur fitur terlebih dahulu.'], 422);
        }

        GeneratePrdDocumentJob::dispatch($prd);

        return response()->json(['message' => 'Memproses dokumen PRD...', 'status' => 'processing']);
    }

    /**
     * Update PRD content manually
     */
    public function updatePrdContent(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        $validated = $request->validate([
            'content_markdown' => ['required', 'string'],
        ]);

        $activeVersion = $prd->activeVersion;
        if (! $activeVersion) {
            return response()->json(['message' => 'Belum ada versi PRD.'], 422);
        }

        $activeVersion->update([
            'content_markdown' => $validated['content_markdown'],
        ]);

        return response()->json($prd->load('activeVersion'));
    }

    /**
     * Regenerate PRD (creates new version)
     */
    public function regeneratePrd(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        GeneratePrdDocumentJob::dispatch($prd);

        return response()->json(['message' => 'Membuat versi PRD baru...', 'status' => 'processing']);
    }

    /**
     * Generate task breakdown
     */
    public function generateTasks(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        if (! $prd->activeVersion) {
            return response()->json(['message' => 'Belum ada dokumen PRD.'], 422);
        }

        GenerateTaskBreakdownJob::dispatch($prd);

        return response()->json(['message' => 'Memproses task breakdown...', 'status' => 'processing']);
    }

    /**
     * Get generation status (for polling)
     */
    public function status(Request $request, Prd $prd): JsonResponse
    {
        $this->authorize($request, $prd);

        $prd->load([
            'input',
            'structure',
            'activeVersion.tasks',
            'generationLogs' => fn ($q) => $q->latest()->limit(1),
        ]);

        $latestLog = $prd->generationLogs->first();

        return response()->json([
            'prd_status' => $prd->status,
            'latest_generation' => $latestLog ? [
                'stage' => $latestLog->stage,
                'status' => $latestLog->status,
                'error_message' => $latestLog->error_message,
            ] : null,
            'data' => $prd,
        ]);
    }

    /**
     * Get a specific PRD version
     */
    public function getVersion(Request $request, Prd $prd, int $versionNumber): JsonResponse
    {
        $this->authorize($request, $prd);

        $version = $prd->versions()->where('version_number', $versionNumber)->firstOrFail();

        return response()->json($version->load('tasks'));
    }

    /**
     * Check ownership
     */
    private function authorize(Request $request, Prd $prd): void
    {
        if ($prd->user_id !== $request->user()->id && ! $request->user()->isSuperAdmin()) {
            abort(403, 'Tidak memiliki akses ke PRD ini.');
        }
    }
}
