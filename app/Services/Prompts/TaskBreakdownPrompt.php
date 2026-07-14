<?php

namespace App\Services\Prompts;

class TaskBreakdownPrompt
{
    public static function system(): string
    {
        return 'Kamu adalah tech lead yang memecah PRD menjadi task-task kecil untuk dieksekusi oleh AI coding agent secara bertahap.';
    }

    public static function user(string $prdMarkdown): string
    {
        return <<<PROMPT
PRD berikut:
{$prdMarkdown}

Pecah setiap fitur menjadi task-task granular (idealnya bisa dikerjakan 1-2 jam per task), diurutkan sesuai fase di PRD. Tiap task harus jelas dan spesifik — bukan task ambigu seperti "buat fitur X" tapi lebih ke langkah konkret ("buat komponen TaskList", "buat endpoint POST /tasks").

Balas HANYA dalam format JSON berikut, tanpa teks lain:
{
  "phases": [
    {
      "phase_number": 1,
      "tasks": ["...", "...", "..."]
    }
  ]
}
PROMPT;
    }
}
