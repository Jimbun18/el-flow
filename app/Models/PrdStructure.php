<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PrdStructure extends Model
{
    protected $fillable = [
        'prd_id',
        'structure_data',
        'is_approved',
    ];

    protected $casts = [
        'structure_data' => 'array',
        'is_approved' => 'boolean',
    ];

    public function prd(): BelongsTo
    {
        return $this->belongsTo(Prd::class);
    }
}
