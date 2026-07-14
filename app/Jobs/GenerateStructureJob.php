<?php

namespace App\Jobs;

use App\Models\GenerationLog;
use App\Models\Prd;
use App\Services\AiProviderService;
use App\Services\Prompts\StructurePrompt;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class GenerateStructureJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 2;

    public int $timeout = 120;

    public function __construct(
        public Prd $prd
    ) {}

    public function handle(AiProviderService $ai): void
    {
        $log = GenerationLog::create([
            'prd_id' => $this->prd->id,
            'stage' => 'structure',
            'status' => 'processing',
        ]);

        try {
            $input = $this->prd->input;
            $techPref = $input->tech_preference_mode === 'manual'
                ? $input->tech_stack
                : 'Biarkan AI pilih';

            $result = $ai->generate(
                StructurePrompt::system(),
                StructurePrompt::user(
                    $input->idea_text,
                    $techPref,
                    $input->clarification_answers ?? []
                )
            );

            $content = $this->extractJson($result['content']);
            $decoded = json_decode($content, true);

            if (! $decoded || ! isset($decoded['phases'])) {
                throw new \RuntimeException('Response AI tidak mengandung format structure yang valid');
            }

            // Upsert structure
            $this->prd->structure()->updateOrCreate(
                ['prd_id' => $this->prd->id],
                [
                    'structure_data' => $decoded,
                    'is_approved' => false,
                ]
            );

            $this->prd->update(['status' => 'structuring']);

            $log->update([
                'status' => 'completed',
                'model_used' => $result['model'],
                'prompt_tokens' => $result['prompt_tokens'],
                'completion_tokens' => $result['completion_tokens'],
            ]);
        } catch (\Throwable $e) {
            Log::error('GenerateStructureJob failed', ['error' => $e->getMessage()]);
            $log->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    private function extractJson(string $text): string
    {
        if (preg_match('/```(?:json)?\s*([\s\S]*?)```/', $text, $matches)) {
            return trim($matches[1]);
        }

        return trim($text);
    }
}
