<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PrdInput extends Model
{
    protected $fillable = [
        'prd_id',
        'idea_text',
        'tech_preference_mode',
        'tech_stack',
        'clarification_questions',
        'clarification_answers',
    ];

    protected $casts = [
        'tech_stack' => 'array',
        'clarification_questions' => 'array',
        'clarification_answers' => 'array',
    ];

    public function prd(): BelongsTo
    {
        return $this->belongsTo(Prd::class);
    }
}
