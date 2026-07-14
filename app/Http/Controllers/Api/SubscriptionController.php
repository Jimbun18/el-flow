<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubscriptionController extends Controller
{
    public function me(Request $request): JsonResponse
    {
        $subscription = Subscription::with('plan')
            ->where('user_id', $request->user()->id)
            ->first();

        return response()->json($subscription);
    }

    public function checkout(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'plan_id' => 'required|exists:subscription_plans,id',
        ]);

        $user = $request->user();
        $plan = SubscriptionPlan::find($validated['plan_id']);

        $subscription = Subscription::updateOrCreate(
            ['user_id' => $user->id],
            [
                'plan_id' => $plan->id,
                'status' => 'active',
                'current_period_start' => now(),
                'current_period_end' => now()->addMonth(),
                'payment_gateway_ref' => 'mock_gateway_'.uniqid(),
            ]
        );

        return response()->json([
            'message' => 'Langganan berhasil diperbarui (Simulasi)',
            'subscription' => $subscription->load('plan'),
        ]);
    }

    public function cancel(Request $request): JsonResponse
    {
        $subscription = Subscription::where('user_id', $request->user()->id)->firstOrFail();

        $subscription->update([
            'status' => 'canceled',
        ]);

        return response()->json([
            'message' => 'Langganan berhasil dibatalkan dan akan turun ke Free setelah periode aktif berakhir.',
            'subscription' => $subscription->load('plan'),
        ]);
    }
}
