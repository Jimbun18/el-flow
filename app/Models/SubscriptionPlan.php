<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubscriptionPlan extends Model
{
    protected $fillable = ['name', 'price_monthly', 'prd_limit_per_month', 'ai_models_included'];
}
