<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Credit;
use App\Models\CreditTransaction;
use Illuminate\Http\Request;

class AdminCreditController extends Controller
{
    public function index(Request $request)
    {
        $credits = Credit::with('user')->paginate(20);

        return response()->json($credits);
    }

    public function transactions(Request $request)
    {
        $transactions = CreditTransaction::with('user')->orderBy('id', 'desc')->paginate(20);

        return response()->json($transactions);
    }

    public function adjust(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'amount' => 'required|integer|min:1',
            'type' => 'required|in:add,deduct',
            'description' => 'nullable|string',
        ]);

        $credit = Credit::firstOrCreate(['user_id' => $validated['user_id']], ['balance' => 0]);

        $adjustment = $validated['amount'];
        if ($validated['type'] === 'deduct') {
            $adjustment = -$validated['amount'];
        }

        $credit->increment('balance', $adjustment);

        CreditTransaction::create([
            'user_id' => $validated['user_id'],
            'amount' => $adjustment,
            'type' => $validated['type'],
            'description' => $validated['description'] ?? 'Credit adjustment by superadmin',
        ]);

        return response()->json(['message' => 'Credits adjusted successfully', 'balance' => $credit->balance]);
    }
}
