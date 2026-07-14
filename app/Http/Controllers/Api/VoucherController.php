<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Credit;
use App\Models\CreditTransaction;
use App\Models\Subscription;
use App\Models\Voucher;
use App\Models\VoucherRedemption;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;

class VoucherController extends Controller
{
    public function redeem(Request $request): JsonResponse
    {
        $user = $request->user();

        $key = 'voucher-redeem:'.$user->id;
        if (RateLimiter::tooManyAttempts($key, 5)) {
            $seconds = RateLimiter::availableIn($key);

            return response()->json([
                'message' => "Terlalu banyak percobaan gagal. Silakan coba lagi dalam {$seconds} detik.",
            ], 429);
        }

        $validated = $request->validate([
            'code' => 'required|string',
        ]);

        $code = strtoupper($validated['code']);

        $voucher = Voucher::where('code', $code)->first();

        if (! $voucher || $voucher->status !== 'active') {
            RateLimiter::hit($key, 3600);

            return response()->json(['message' => 'Kode voucher tidak valid atau telah dinonaktifkan.'], 400);
        }

        if ($voucher->expires_at && $voucher->expires_at->isPast()) {
            return response()->json(['message' => 'Voucher ini telah kedaluwarsa.'], 400);
        }

        if ($voucher->max_redemptions !== null && $voucher->redeemed_count >= $voucher->max_redemptions) {
            return response()->json(['message' => 'Kupon voucher ini telah habis dipakai.'], 400);
        }

        $alreadyRedeemed = VoucherRedemption::where('voucher_id', $voucher->id)
            ->where('user_id', $user->id)
            ->exists();

        if ($alreadyRedeemed) {
            return response()->json(['message' => 'Anda sudah pernah menggunakan kode voucher ini.'], 400);
        }

        DB::transaction(function () use ($voucher, $user) {
            if ($voucher->type === 'credit_bonus') {
                $credit = Credit::firstOrCreate(['user_id' => $user->id], ['balance' => 0]);
                $credit->increment('balance', $voucher->value);

                // Log credit transaction
                CreditTransaction::create([
                    'user_id' => $user->id,
                    'amount' => $voucher->value,
                    'type' => 'add',
                    'description' => "Redeemed voucher {$voucher->code}",
                ]);
            } elseif ($voucher->type === 'free_plan' || $voucher->type === 'free_days') {
                $subscription = Subscription::firstOrCreate(
                    ['user_id' => $user->id],
                    [
                        'plan_id' => $voucher->plan_id,
                        'status' => 'active',
                        'current_period_start' => now(),
                        'current_period_end' => now(),
                    ]
                );

                if ($subscription->plan_id !== $voucher->plan_id) {
                    $subscription->plan_id = $voucher->plan_id;
                }

                $days = $voucher->value;
                if ($subscription->current_period_end->isPast()) {
                    $subscription->current_period_end = now()->addDays($days);
                } else {
                    $subscription->current_period_end = $subscription->current_period_end->addDays($days);
                }

                $subscription->status = 'active';
                $subscription->save();
            }

            VoucherRedemption::create([
                'voucher_id' => $voucher->id,
                'user_id' => $user->id,
                'redeemed_at' => now(),
            ]);

            $voucher->increment('redeemed_count');
        });

        RateLimiter::clear($key);

        return response()->json([
            'message' => 'Voucher berhasil digunakan!',
            'type' => $voucher->type,
            'value' => $voucher->value,
        ]);
    }
}
