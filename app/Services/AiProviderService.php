<?php

namespace App\Services;

interface AiProviderService
{
    /**
     * Send a prompt to the AI and get a response.
     *
     * @return array{content: string, prompt_tokens: int, completion_tokens: int, model: string}
     */
    public function generate(string $systemPrompt, string $userPrompt): array;
}
