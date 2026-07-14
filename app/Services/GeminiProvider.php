<?php

namespace App\Services;

use App\Models\ProviderConfig;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class GeminiProvider implements AiProviderService
{
    private string $apiKey;

    private string $model;

    public function __construct()
    {
        try {
            $config = ProviderConfig::where('name', 'Gemini')
                ->where('is_active', true)
                ->first();

            if ($config) {
                $this->apiKey = $config->api_key ? Crypt::decryptString($config->api_key) : '';
                $this->model = $config->default_model ?? config('services.gemini.model', 'gemini-2.5-flash');
            } else {
                $this->apiKey = config('services.gemini.api_key') ?? '';
                $this->model = config('services.gemini.model', 'gemini-2.5-flash');
            }
        } catch (\Throwable $e) {
            $this->apiKey = config('services.gemini.api_key') ?? '';
            $this->model = config('services.gemini.model', 'gemini-2.5-flash');
        }
    }

    public function generate(string $systemPrompt, string $userPrompt): array
    {
        if (empty($this->apiKey) || str_starts_with($this->apiKey, 'mock-')) {
            Log::info('Gemini API key is empty or mock. Using high-quality mock generator for testing.');

            return $this->generateMockResponse($systemPrompt, $userPrompt);
        }

        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$this->model}:generateContent?key={$this->apiKey}";

        $payload = [
            'system_instruction' => [
                'parts' => [
                    ['text' => $systemPrompt],
                ],
            ],
            'contents' => [
                [
                    'parts' => [
                        ['text' => $userPrompt],
                    ],
                ],
            ],
            'generationConfig' => [
                'temperature' => 0.7,
                'topP' => 0.95,
                'maxOutputTokens' => 8192,
            ],
        ];

        $response = Http::timeout(120)
            ->withHeaders(['Content-Type' => 'application/json'])
            ->post($url, $payload);

        if (! $response->successful()) {
            Log::error('Gemini API Error', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
            throw new RuntimeException('Gemini API gagal: '.$response->status().' - '.$response->body());
        }

        $data = $response->json();

        $content = $data['candidates'][0]['content']['parts'][0]['text'] ?? '';
        $usageMetadata = $data['usageMetadata'] ?? [];

        return [
            'content' => $content,
            'prompt_tokens' => $usageMetadata['promptTokenCount'] ?? 0,
            'completion_tokens' => $usageMetadata['candidatesTokenCount'] ?? 0,
            'model' => $this->model,
        ];
    }

    private function generateMockResponse(string $systemPrompt, string $userPrompt): array
    {
        $content = '';

        if (str_contains($systemPrompt, 'asisten yang membantu menyusun PRD')) {
            $content = json_encode([
                'questions' => [
                    [
                        'id' => 1,
                        'question' => 'Siapa target pengguna utama aplikasi Anda?',
                        'quick_options' => ['Developer solo / Indie hacker', 'Founder non-teknis / Pengusaha', 'Mahasiswa / Pelajar', 'Manajer Produk / PM'],
                    ],
                    [
                        'id' => 2,
                        'question' => 'Apa fitur utama yang harus ada dalam versi pertama (MVP)?',
                        'quick_options' => ['Manajemen database & CRUD', 'Dashboard analisis & grafik', 'Otomatisasi / Integrasi AI', 'Kolaborasi real-time multi-user'],
                    ],
                    [
                        'id' => 3,
                        'question' => 'Bagaimana preferensi interaksi awal pengguna saat mendaftar?',
                        'quick_options' => ['Login sekali klik (OAuth Google)', 'Email & Password konvensional', 'Tanpa login (bisa langsung coba)', 'Onboarding interaktif'],
                    ],
                    [
                        'id' => 4,
                        'question' => 'Apa keunggulan aplikasi ini dibanding cara lama atau kompetitor?',
                        'quick_options' => ['Lebih cepat & ringan', 'UI/UX jauh lebih modern', 'Integrasi AI yang pintar', 'Gratis / Murah'],
                    ],
                    [
                        'id' => 5,
                        'question' => 'Bagaimana cara membuat pengguna kembali menggunakan aplikasi ini secara berkala?',
                        'quick_options' => ['Notifikasi pengingat otomatis', 'Laporan mingguan via email', 'Gamifikasi / Badge pencapaian', 'Pembaruan data real-time'],
                    ],
                ],
            ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        } elseif (str_contains($systemPrompt, 'menyusun struktur fitur aplikasi')) {
            $content = json_encode([
                'project_name' => 'El Flow AI PRD Generator Project',
                'phases' => [
                    [
                        'phase_number' => 1,
                        'features' => [
                            [
                                'name' => 'Autentikasi & Manajemen Akun',
                                'sub_features' => ['Pendaftaran & Masuk via Email/Password', 'Verifikasi Email', 'Reset Password'],
                            ],
                            [
                                'name' => 'Dashboard Utama & Input Ide',
                                'sub_features' => ['Daftar Proyek PRD', 'Form Input Ide Aplikasi', 'Preferensi Teknologi'],
                            ],
                            [
                                'name' => 'Wawancara & Klarifikasi Ide',
                                'sub_features' => ['Generasi Pertanyaan Klarifikasi', 'Input Jawaban', 'Menyimpan State Jawaban'],
                            ],
                        ],
                    ],
                    [
                        'phase_number' => 2,
                        'features' => [
                            [
                                'name' => 'Mind Map & Visualisasi Struktur',
                                'sub_features' => ['Generasi Peta Fitur', 'Edit Struktur Manual', 'Approve Struktur'],
                            ],
                            [
                                'name' => 'Penyusunan PRD & Versi',
                                'sub_features' => ['Generasi Dokumen PRD Markdown', 'Edit PRD Manual', 'Riwayat Versi PRD'],
                            ],
                        ],
                    ],
                    [
                        'phase_number' => 3,
                        'features' => [
                            [
                                'name' => 'Checklist Task Breakdown',
                                'sub_features' => ['Generasi Task Granular', 'Checklist Interaktif', 'Salin Tasks & Export'],
                            ],
                        ],
                    ],
                ],
            ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        } elseif (str_contains($systemPrompt, 'menulis PRD final untuk developer')) {
            $content = <<<'MARKDOWN'
# PRD: El Flow AI PRD Generator

## 1. Ringkasan Proyek
El Flow adalah alat bantu berbasis web yang dirancang untuk membantu developer dan founder mengubah ide aplikasi mentah menjadi dokumen PRD yang terstruktur serta breakdown task yang siap dieksekusi oleh AI coding agent.

## 2. Masalah yang Diselesaikan
- Developer sering langsung menulis kode tanpa perencanaan yang matang, menyebabkan struktur database berantakan.
- AI coding agent sering menghasilkan kode yang tidak terarah karena kurangnya petunjuk yang spesifik dan granular.

## 3. Target Pengguna
- **Solo Developer & Indie Hackers** yang ingin mempercepat proses perencanaan aplikasi.
- **Product Managers & Founders** yang ingin merumuskan konsep aplikasi secara detail sebelum diserahkan ke tim engineering.

## 4. Tech Stack
- **Frontend**: React SPA dengan Vite, Vanilla CSS modern, React Router, Axios.
- **Backend**: Laravel 12 API, Laravel Sanctum, MySQL, Queue database driver.
- **AI Provider**: Google Gemini API (atau high-quality Mock fallback).

## 5. Fitur Utama Per Fase
### Fase 1: Dasar Aplikasi & Alur Masukan
- Autentikasi dengan token Sanctum.
- Form masukan ide aplikasi (1-3 kalimat) & pemilihan preferensi teknologi (AI/Manual).
- Pertanyaan klarifikasi dinamis (5 pertanyaan per ide).

### Fase 2: Peta Fitur & Generasi Dokumen
- Visualisasi struktur fitur (mind map) berbasis fase pengembangan.
- Fitur edit manual struktur (tambah/hapus fase dan fitur).
- Generasi dokumen PRD lengkap dalam format markdown dengan dukungan riwayat versi.

### Fase 3: Pemecahan Task
- Breakdown dokumen PRD menjadi task-task kecil (granular) yang selesai dalam 1-2 jam per task.
- Fitur salin ke clipboard untuk dimasukkan langsung ke Cursor/Claude Code.

## 6. Yang TIDAK Dibuat di Fase Ini
- Integrasi langsung ke API Claude/Cursor (copy-paste manual).
- Kolaborasi multi-user dalam satu dokumen PRD.

## 7. Ukuran Keberhasilan (Success Metrics)
- Pengguna dapat menyelesaikan alur dari ide awal hingga menyalin task breakdown dalam waktu kurang dari 5 menit.
- Struktur fitur yang dihasilkan AI relevan dan mudah dipahami.
MARKDOWN;
        } elseif (str_contains($systemPrompt, 'memecah PRD menjadi task-task kecil')) {
            $content = json_encode([
                'phases' => [
                    [
                        'phase_number' => 1,
                        'tasks' => [
                            'Buat migrasi database untuk tabel prds dan prd_inputs',
                            'Buat API endpoint POST /api/register dan POST /api/login untuk otentikasi',
                            'Buat form login dan register dengan layout glassmorphism di frontend',
                            'Buat endpoint POST /api/prds untuk inisialisasi dokumen baru',
                            'Buat komponen UI InputIde untuk deskripsi awal aplikasi',
                            'Buat endpoint POST /api/prds/{id}/generate-questions untuk membuat pertanyaan klarifikasi',
                            'Buat UI PertanyaanKlarifikasi dengan dukungan opsi cepat (chips)',
                        ],
                    ],
                    [
                        'phase_number' => 2,
                        'tasks' => [
                            'Buat endpoint POST /api/prds/{id}/generate-structure untuk merumuskan struktur fitur',
                            'Buat visualisasi tree view / mind map dari struktur fase di frontend',
                            'Tambahkan fungsi tambah/hapus fase dan fitur secara dinamis di UI struktur',
                            'Buat endpoint POST /api/prds/{id}/generate-prd untuk menghasilkan dokumen markdown',
                            'Buat markdown viewer dengan mode edit manual PRD di frontend',
                        ],
                    ],
                    [
                        'phase_number' => 3,
                        'tasks' => [
                            'Buat endpoint POST /api/prds/{id}/generate-tasks untuk breakdown task',
                            'Buat halaman checklist task breakdown per fase di frontend',
                            'Tambahkan tombol copy to clipboard untuk menyalin task breakdown',
                        ],
                    ],
                ],
            ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        } else {
            $content = 'Respon AI Mock generic untuk pengujian alur.';
        }

        return [
            'content' => $content,
            'prompt_tokens' => 120,
            'completion_tokens' => 250,
            'model' => 'mock-generator-service',
        ];
    }
}
