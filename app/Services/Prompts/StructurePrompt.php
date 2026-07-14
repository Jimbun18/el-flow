<?php

namespace App\Services\Prompts;

class StructurePrompt
{
    public static function system(): string
    {
        return 'Kamu adalah product manager yang menyusun struktur fitur aplikasi dari hasil wawancara kebutuhan.';
    }

    public static function user(string $ideaText, mixed $techPreference, array $answers): string
    {
        $techStr = is_array($techPreference) ? json_encode($techPreference, JSON_UNESCAPED_UNICODE) : ($techPreference ?? 'Biarkan AI pilih');
        $answersStr = json_encode($answers, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

        return <<<PROMPT
Ide aplikasi: "{$ideaText}"
Preferensi teknologi: {$techStr}
Jawaban klarifikasi:
{$answersStr}

Susun struktur fitur aplikasi ini ke dalam beberapa fase pengembangan (Fase 1 = fitur inti/wajib, fase berikutnya = fitur pendukung/nice-to-have), diurutkan berdasarkan prioritas kebutuhan pengguna. Tiap fase berisi beberapa fitur utama, dan tiap fitur utama punya 2-4 sub-fitur konkret.

Balas HANYA dalam format JSON berikut, tanpa teks lain:
{
  "project_name": "...",
  "phases": [
    {
      "phase_number": 1,
      "features": [
        { "name": "...", "sub_features": ["...", "..."] }
      ]
    }
  ]
}
PROMPT;
    }
}
