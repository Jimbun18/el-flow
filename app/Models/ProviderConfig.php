<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProviderConfig extends Model
{
    protected $fillable = ['name', 'api_key', 'is_active', 'is_default', 'rate_limit', 'default_model'];

    protected $hidden = ['api_key'];

    protected $casts = ['is_active' => 'boolean', 'is_default' => 'boolean'];
}
