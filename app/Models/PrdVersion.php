<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PrdVersion extends Model
{
    protected $fillable = [
        'prd_id',
        'version_number',
        'content_markdown',
        'is_active',
    ];

    protected $casts = [
        'version_number' => 'integer',
        'is_active' => 'boolean',
    ];

    public function prd(): BelongsTo
    {
        return $this->belongsTo(Prd::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(PrdTask::class)->orderBy('phase_number');
    }
}
