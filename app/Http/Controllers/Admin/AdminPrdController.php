<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Prd;
use Illuminate\Http\Request;

class AdminPrdController extends Controller
{
    public function index(Request $request)
    {
        $prds = Prd::with('user')->orderBy('id', 'desc')->paginate(20);

        return response()->json($prds);
    }
}
