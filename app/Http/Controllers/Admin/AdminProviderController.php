<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProviderConfig;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;

class AdminProviderController extends Controller
{
    public function index()
    {
        return response()->json(ProviderConfig::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|unique:provider_configs',
            'api_key' => 'required|string',
            'is_active' => 'boolean',
            'is_default' => 'boolean',
            'rate_limit' => 'nullable|integer',
            'default_model' => 'nullable|string',
        ]);

        $validated['api_key'] = Crypt::encryptString($validated['api_key']);

        $provider = ProviderConfig::create($validated);

        return response()->json($provider, 201);
    }

    public function update(Request $request, ProviderConfig $providerConfig)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|unique:provider_configs,name,'.$providerConfig->id,
            'api_key' => 'nullable|string',
            'is_active' => 'boolean',
            'is_default' => 'boolean',
            'rate_limit' => 'nullable|integer',
            'default_model' => 'nullable|string',
        ]);

        if (! empty($validated['api_key'])) {
            $validated['api_key'] = Crypt::encryptString($validated['api_key']);
        } else {
            unset($validated['api_key']);
        }

        $providerConfig->update($validated);

        return response()->json($providerConfig);
    }

    public function destroy(ProviderConfig $providerConfig)
    {
        $providerConfig->delete();

        return response()->json(['message' => 'Deleted successfully']);
    }

    public function toggleActive(Request $request, ProviderConfig $providerConfig)
    {
        $providerConfig->update(['is_active' => ! $providerConfig->is_active]);

        return response()->json($providerConfig);
    }

    public function setDefault(Request $request, ProviderConfig $providerConfig)
    {
        ProviderConfig::query()->update(['is_default' => false]);
        $providerConfig->update(['is_default' => true]);

        return response()->json($providerConfig);
    }
}
