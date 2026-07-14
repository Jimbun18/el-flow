<?php

namespace App\Jobs;

use App\Models\GenerationLog;
use App\Models\Prd;
use App\Services\AiProviderService;
use App\Services\Prompts\PrdDocumentPrompt;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class GeneratePrdDocumentJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 2;

    public int $timeout = 180;

    public function __construct(
        public Prd $prd
    ) {}

    public function handle(AiProviderService $ai): void
    {
        $log = GenerationLog::create([
            'prd_id' => $this->prd->id,
            'stage' => 'prd',
            'status' => 'processing',
        ]);

        try {
            $input = $this->prd->input;
            $structure = $this->prd->structure;

            $techPref = $input->tech_preference_mode === 'manual'
                ? $input->tech_stack
                : 'Biarkan AI pilih';

            $result = $ai->generate(
                PrdDocumentPrompt::system(),
                PrdDocumentPrompt::user(
                    $input->idea_text,
                    $techPref,
                    $input->clarification_answers ?? [],
                    $structure->structure_data
                )
            );

            // Determine version number
            $latestVersion = $this->prd->versions()->max('version_number') ?? 0;
            $newVersionNumber = $latestVersion + 1;

            // Deactivate old versions
            $this->prd->versions()->update(['is_active' => false]);

            // Create new version
            $this->prd->versions()->create([
                'version_number' => $newVersionNumber,
                'content_markdown' => $result['content'],
                'is_active' => true,
            ]);

            $this->prd->update([
                'status' => 'documenting',
                'active_version' => $newVersionNumber,
            ]);

            $log->update([
                'status' => 'completed',
                'model_used' => $result['model'],
                'prompt_tokens' => $result['prompt_tokens'],
                'completion_tokens' => $result['completion_tokens'],
            ]);
        } catch (\Throwable $e) {
            Log::error('GeneratePrdDocumentJob failed', ['error' => $e->getMessage()]);
            $log->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);
            throw $e;
        }
    }
}
