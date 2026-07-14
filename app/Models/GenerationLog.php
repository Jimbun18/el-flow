<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GenerationLog extends Model
{
    protected $fillable = [
        'prd_id',
        'stage',
        'model_used',
        'prompt_tokens',
        'completion_tokens',
        'status',
        'error_message',
    ];

    protected $casts = [
        'prompt_tokens' => 'integer',
        'completion_tokens' => 'integer',
    ];

    public function prd(): BelongsTo
    {
        return $this->belongsTo(Prd::class);
    }
}
