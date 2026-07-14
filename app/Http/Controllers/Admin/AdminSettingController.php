<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\FeatureFlag;
use Illuminate\Http\Request;

class AdminSettingController extends Controller
{
    public function features()
    {
        return response()->json(FeatureFlag::all());
    }

    public function toggleFeature(Request $request, FeatureFlag $featureFlag)
    {
        $featureFlag->update(['is_enabled' => ! $featureFlag->is_enabled]);

        return response()->json($featureFlag);
    }
}
