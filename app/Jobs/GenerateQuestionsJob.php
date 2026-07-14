<?php

namespace App\Jobs;

use App\Models\GenerationLog;
use App\Models\Prd;
use App\Services\AiProviderService;
use App\Services\Prompts\ClarificationPrompt;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class GenerateQuestionsJob implements ShouldQueue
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
            'stage' => 'clarification',
            'status' => 'processing',
        ]);

        try {
            $input = $this->prd->input;
            $techPref = $input->tech_preference_mode === 'manual'
                ? $input->tech_stack
                : 'Biarkan AI pilih';

            $result = $ai->generate(
                ClarificationPrompt::system(),
                ClarificationPrompt::user($input->idea_text, $techPref)
            );

            // Parse JSON from response
            $content = $this->extractJson($result['content']);
            $decoded = json_decode($content, true);

            if (! $decoded || ! isset($decoded['questions'])) {
                throw new \RuntimeException('Response AI tidak mengandung format questions yang valid');
            }

            $input->update([
                'clarification_questions' => $decoded['questions'],
            ]);

            $this->prd->update(['status' => 'clarifying']);

            $log->update([
                'status' => 'completed',
                'model_used' => $result['model'],
                'prompt_tokens' => $result['prompt_tokens'],
                'completion_tokens' => $result['completion_tokens'],
            ]);
        } catch (\Throwable $e) {
            Log::error('GenerateQuestionsJob failed', ['error' => $e->getMessage()]);
            $log->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);
            $this->prd->update(['status' => 'input']);
            throw $e;
        }
    }

    private function extractJson(string $text): string
    {
        // Remove markdown code blocks if present
        if (preg_match('/```(?:json)?\s*([\s\S]*?)```/', $text, $matches)) {
            return trim($matches[1]);
        }

        return trim($text);
    }
}
