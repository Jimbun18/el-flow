<?php

namespace App\Providers;

use App\Services\AiProviderService;
use App\Services\GeminiProvider;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(AiProviderService::class, GeminiProvider::class);
    }

    public function boot(): void
    {
        //
    }
}
