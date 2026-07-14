<?php

namespace App\Services\Prompts;

class ClarificationPrompt
{
    public static function system(): string
    {
        return 'Kamu adalah asisten yang membantu menyusun PRD (Product Requirement Document) untuk developer yang akan membangun aplikasi menggunakan AI coding agent.';
    }

    public static function user(string $ideaText, mixed $techPreference): string
    {
        $techStr = is_array($techPreference) ? json_encode($techPreference, JSON_UNESCAPED_UNICODE) : ($techPreference ?? 'Biarkan AI pilih');

        return <<<PROMPT
Berdasarkan ide aplikasi berikut, buatlah tepat 5 pertanyaan klarifikasi yang akan membantu memahami kebutuhan aplikasi secara lebih dalam. Pertanyaan harus mencakup: siapa penggunanya, kebutuhan utama saat pertama pakai, fitur wajib, keunggulan dibanding cara lama, dan alasan pengguna kembali memakai aplikasi.

Ide aplikasi: "{$ideaText}"
Preferensi teknologi: {$techStr}

Untuk setiap pertanyaan, sertakan juga 4-6 opsi jawaban cepat (chip) yang relevan dengan ide aplikasi ini, sebagai alternatif dari jawaban teks bebas.

Balas HANYA dalam format JSON berikut, tanpa teks lain:
{
  "questions": [
    { "id": 1, "question": "...", "quick_options": ["...", "...", "..."] }
  ]
}
PROMPT;
    }
}
