<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\GenerationLog;
use App\Models\Prd;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    public function index()
    {
        return response()->json([
            'total_users' => User::count(),
            'total_prds' => Prd::count(),
            'total_generations_today' => GenerationLog::whereDate('created_at', today())->count(),
            'total_generations_week' => GenerationLog::whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
            'generations_by_stage' => GenerationLog::select('stage', DB::raw('count(*) as count'))->groupBy('stage')->get(),
        ]);
    }
}
