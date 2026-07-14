<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Prd extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'status',
        'active_version',
    ];

    protected $casts = [
        'active_version' => 'integer',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function input(): HasOne
    {
        return $this->hasOne(PrdInput::class);
    }

    public function structure(): HasOne
    {
        return $this->hasOne(PrdStructure::class);
    }

    public function versions(): HasMany
    {
        return $this->hasMany(PrdVersion::class)->orderByDesc('version_number');
    }

    public function activeVersion(): HasOne
    {
        return $this->hasOne(PrdVersion::class)->where('is_active', true);
    }

    public function generationLogs(): HasMany
    {
        return $this->hasMany(GenerationLog::class)->orderByDesc('created_at');
    }

    public function latestLog(): HasOne
    {
        return $this->hasOne(GenerationLog::class)->latestOfMany();
    }
}
