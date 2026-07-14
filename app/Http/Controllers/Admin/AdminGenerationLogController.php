<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\GenerationLog;
use Illuminate\Http\Request;

class AdminGenerationLogController extends Controller
{
    public function index(Request $request)
    {
        $query = GenerationLog::with('user')->orderBy('id', 'desc');
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }
        if ($request->has('stage')) {
            $query->where('stage', $request->stage);
        }
        if ($request->has('model')) {
            $query->where('model', $request->model);
        }

        return response()->json($query->paginate(20));
    }
}
