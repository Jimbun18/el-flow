<?php

namespace App\Services\Prompts;

class PrdDocumentPrompt
{
    public static function system(): string
    {
        return 'Kamu adalah product manager yang menulis PRD final untuk developer.';
    }

    public static function user(string $ideaText, mixed $techPreference, array $answers, array $structure): string
    {
        $techStr = is_array($techPreference) ? json_encode($techPreference, JSON_UNESCAPED_UNICODE) : ($techPreference ?? 'Biarkan AI pilih');
        $answersStr = json_encode($answers, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        $structureStr = json_encode($structure, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

        return <<<PROMPT
Konteks proyek:
- Ide awal: "{$ideaText}"
- Preferensi teknologi: {$techStr}
- Jawaban klarifikasi: {$answersStr}
- Struktur fitur (disetujui user): {$structureStr}

Susun dokumen PRD lengkap dalam format markdown dengan bagian berikut:
1. Ringkasan proyek
2. Masalah yang diselesaikan
3. Target pengguna
4. Tech stack (sesuai preferensi di atas)
5. Fitur per fase (gunakan struktur yang sudah disetujui, jangan ubah)
6. Yang TIDAK dibuat di fase ini
7. Ukuran keberhasilan (success metrics)

Tulis dengan bahasa jelas dan ringkas, siap dipakai sebagai instruksi ke AI coding agent. Balas hanya isi dokumen markdown, tanpa penjelasan tambahan.
PROMPT;
    }
}
