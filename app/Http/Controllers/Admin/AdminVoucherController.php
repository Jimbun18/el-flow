<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Voucher;
use App\Models\VoucherRedemption;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminVoucherController extends Controller
{
    public function index(): JsonResponse
    {
        $vouchers = Voucher::with(['plan', 'creator'])->orderBy('id', 'desc')->paginate(20);

        return response()->json($vouchers);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'nullable|string|unique:vouchers,code',
            'type' => 'required|in:free_days,free_plan,credit_bonus',
            'value' => 'required|integer|min:1',
            'plan_id' => 'required_if:type,free_days,free_plan|nullable|exists:subscription_plans,id',
            'max_redemptions' => 'nullable|integer|min:1',
            'expires_at' => 'nullable|date|after:today',
        ]);

        $validated['code'] = strtoupper($validated['code'] ?? 'ELFLOW-'.Str::random(6));
        $validated['created_by'] = $request->user()->id;
        $validated['status'] = 'active';

        $voucher = Voucher::create($validated);

        return response()->json($voucher, 201);
    }

    public function update(Request $request, Voucher $voucher): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:active,disabled',
        ]);

        $voucher->update($validated);

        return response()->json($voucher);
    }

    public function redemptions(Voucher $voucher): JsonResponse
    {
        $redemptions = VoucherRedemption::with('user')
            ->where('voucher_id', $voucher->id)
            ->orderBy('id', 'desc')
            ->paginate(20);

        return response()->json($redemptions);
    }
}
