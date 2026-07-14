<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminUserController extends Controller
{
    public function index(Request $request)
    {
        $users = User::withCount('prds')->orderBy('id', 'desc')->paginate(20);

        return response()->json($users);
    }

    public function updateStatus(Request $request, User $user)
    {
        $validated = $request->validate(['status' => 'required|in:active,suspended']);
        $user->update(['status' => $validated['status']]);

        return response()->json(['message' => 'User status updated', 'user' => $user]);
    }

    public function resetPassword(Request $request, User $user)
    {
        $newPassword = Str::random(12);
        $user->update(['password' => Hash::make($newPassword)]);

        return response()->json(['message' => 'Password reset successfully', 'new_password' => $newPassword]);
    }
}
