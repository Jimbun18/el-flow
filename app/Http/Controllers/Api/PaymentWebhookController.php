<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Subscription;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentWebhookController extends Controller
{
    public function handle(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'payment_gateway_ref' => 'required|string',
            'status' => 'required|string',
        ]);

        $ref = $validated['payment_gateway_ref'];
        $status = $validated['status'];

        $subscription = Subscription::where('payment_gateway_ref', $ref)->first();

        if ($subscription) {
            if ($status === 'success') {
                $subscription->update([
                    'status' => 'active',
                    'current_period_end' => now()->addMonth(),
                ]);
            } elseif ($status === 'failure') {
                $subscription->update([
                    'status' => 'past_due',
                ]);
            }

            return response()->json(['message' => 'Subscription updated']);
        }

        return response()->json(['message' => 'Ref not found'], 404);
    }
}
