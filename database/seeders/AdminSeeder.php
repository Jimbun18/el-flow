<?php

namespace Database\Seeders;

use App\Models\Credit;
use App\Models\FeatureFlag;
use App\Models\ProviderConfig;
use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create default users
        $superadmin = User::firstOrCreate(
            ['email' => 'fatahulqorib@gmail.com'],
            [
                'name' => 'Fatahul Qorib',
                'password' => Hash::make('password123'),
                'role' => 'superadmin',
                'status' => 'active',
            ]
        );

        $user = User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => Hash::make('password'),
                'role' => 'user',
                'status' => 'active',
            ]
        );

        // 2. Feature Flags
        FeatureFlag::updateOrCreate(['name' => 'registration_enabled'], ['is_enabled' => true]);
        FeatureFlag::updateOrCreate(['name' => 'credit_system'], ['is_enabled' => false]);
        FeatureFlag::updateOrCreate(['name' => 'maintenance_mode'], ['is_enabled' => false]);

        // 3. AI Providers
        ProviderConfig::updateOrCreate(['name' => 'Gemini'], [
            'api_key' => Crypt::encryptString('mock-gemini-key'),
            'is_active' => true,
            'is_default' => true,
            'rate_limit' => 100,
            'default_model' => 'gemini-1.5-flash',
        ]);
        ProviderConfig::updateOrCreate(['name' => 'OpenAI'], [
            'api_key' => Crypt::encryptString('mock-openai-key'),
            'is_active' => false,
            'is_default' => false,
            'rate_limit' => 60,
            'default_model' => 'gpt-4o',
        ]);

        // 4. Subscription Plans
        $freePlan = SubscriptionPlan::updateOrCreate(['name' => 'Free'], [
            'price_monthly' => 0,
            'prd_limit_per_month' => 3,
            'ai_models_included' => json_encode(['gemini-1.5-flash']),
        ]);

        $proPlan = SubscriptionPlan::updateOrCreate(['name' => 'Pro'], [
            'price_monthly' => 150000,
            'prd_limit_per_month' => null,
            'ai_models_included' => json_encode(['gemini-1.5-flash', 'gemini-1.5-pro', 'gpt-4o']),
        ]);

        // 5. User Credits & Subscriptions
        foreach (User::all() as $u) {
            Credit::updateOrCreate(['user_id' => $u->id], ['balance' => 100]);

            // Assign Free subscription by default starting now
            Subscription::updateOrCreate(
                ['user_id' => $u->id],
                [
                    'plan_id' => $freePlan->id,
                    'status' => 'active',
                    'current_period_start' => now(),
                    'current_period_end' => now()->addMonth(),
                ]
            );
        }
    }
}
