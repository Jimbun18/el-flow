<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PrdTask extends Model
{
    protected $fillable = [
        'prd_version_id',
        'phase_number',
        'tasks',
    ];

    protected $casts = [
        'phase_number' => 'integer',
        'tasks' => 'array',
    ];

    public function version(): BelongsTo
    {
        return $this->belongsTo(PrdVersion::class, 'prd_version_id');
    }
}
