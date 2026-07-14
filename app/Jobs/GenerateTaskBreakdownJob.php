<?php

namespace App\Jobs;

use App\Models\GenerationLog;
use App\Models\Prd;
use App\Services\AiProviderService;
use App\Services\Prompts\TaskBreakdownPrompt;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class GenerateTaskBreakdownJob implements ShouldQueue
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
            'stage' => 'tasks',
            'status' => 'processing',
        ]);

        try {
            $activeVersion = $this->prd->activeVersion;

            if (! $activeVersion) {
                throw new \RuntimeException('Tidak ada versi PRD aktif untuk di-breakdown');
            }

            $result = $ai->generate(
                TaskBreakdownPrompt::system(),
                TaskBreakdownPrompt::user($activeVersion->content_markdown)
            );

            $content = $this->extractJson($result['content']);
            $decoded = json_decode($content, true);

            if (! $decoded || ! isset($decoded['phases'])) {
                throw new \RuntimeException('Response AI tidak mengandung format tasks yang valid');
            }

            // Delete old tasks for this version
            $activeVersion->tasks()->delete();

            // Create new tasks
            foreach ($decoded['phases'] as $phase) {
                $activeVersion->tasks()->create([
                    'phase_number' => $phase['phase_number'],
                    'tasks' => $phase['tasks'],
                ]);
            }

            $this->prd->update(['status' => 'completed']);

            $log->update([
                'status' => 'completed',
                'model_used' => $result['model'],
                'prompt_tokens' => $result['prompt_tokens'],
                'completion_tokens' => $result['completion_tokens'],
            ]);
        } catch (\Throwable $e) {
            Log::error('GenerateTaskBreakdownJob failed', ['error' => $e->getMessage()]);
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
