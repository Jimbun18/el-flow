<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password', 'role', 'status'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function prds(): HasMany
    {
        return $this->hasMany(Prd::class);
    }

    public function subscription(): HasOne
    {
        return $this->hasOne(Subscription::class);
    }

    public function credit(): HasOne
    {
        return $this->hasOne(Credit::class);
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'superadmin';
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function hasExceededPrdLimit(): bool
    {
        $subscription = $this->subscription()->with('plan')->where('status', 'active')->first();
        if (! $subscription || ! $subscription->plan) {
            $limit = 3; // Default Free limit
        } else {
            $limit = $subscription->plan->prd_limit_per_month;
        }

        if ($limit === null) {
            return false; // Unlimited
        }

        $startDate = $subscription ? $subscription->current_period_start : now()->startOfMonth();
        $endDate = $subscription ? $subscription->current_period_end : now()->endOfMonth();

        $count = $this->prds()
            ->whereBetween('created_at', [$startDate, $endDate])
            ->count();

        return $count >= $limit;
    }
}
