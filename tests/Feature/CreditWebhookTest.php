<?php

namespace Tests\Feature;

use App\Models\Prd;
use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CreditWebhookTest extends TestCase
{
    use RefreshDatabase;

    public function test_payment_webhook_successfully_activates_subscription(): void
    {
        $plan = SubscriptionPlan::create([
            'name' => 'Pro',
            'price_monthly' => 150000,
            'prd_limit_per_month' => null,
            'ai_models_included' => json_encode(['gemini-1.5-flash']),
        ]);

        $user = User::factory()->create();

        $subscription = Subscription::create([
            'user_id' => $user->id,
            'plan_id' => $plan->id,
            'status' => 'pending',
            'current_period_start' => now(),
            'current_period_end' => now(),
            'payment_gateway_ref' => 'ref_123',
        ]);

        $response = $this->postJson('/api/webhooks/payment', [
            'payment_gateway_ref' => 'ref_123',
            'status' => 'success',
        ]);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Subscription updated']);

        $this->assertDatabaseHas('subscriptions', [
            'id' => $subscription->id,
            'status' => 'active',
        ]);

        $this->assertTrue($subscription->fresh()->current_period_end->isAfter(now()->addDays(29)));
    }

    public function test_payment_webhook_marks_subscription_as_past_due_on_failure(): void
    {
        $plan = SubscriptionPlan::create([
            'name' => 'Pro',
            'price_monthly' => 150000,
            'prd_limit_per_month' => null,
            'ai_models_included' => json_encode(['gemini-1.5-flash']),
        ]);

        $user = User::factory()->create();

        $subscription = Subscription::create([
            'user_id' => $user->id,
            'plan_id' => $plan->id,
            'status' => 'active',
            'current_period_start' => now(),
            'current_period_end' => now()->addMonth(),
            'payment_gateway_ref' => 'ref_456',
        ]);

        $response = $this->postJson('/api/webhooks/payment', [
            'payment_gateway_ref' => 'ref_456',
            'status' => 'failure',
        ]);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Subscription updated']);

        $this->assertDatabaseHas('subscriptions', [
            'id' => $subscription->id,
            'status' => 'past_due',
        ]);
    }

    public function test_webhook_validation_prevents_matching_null_or_empty_ref(): void
    {
        $response = $this->postJson('/api/webhooks/payment', [
            'status' => 'success',
        ]);

        $response->assertStatus(422);
    }

    public function test_suspended_user_is_blocked_from_api_by_middleware(): void
    {
        $user = User::factory()->suspended()->create();

        $response = $this->actingAs($user)->getJson('/api/user');

        $response->assertStatus(403)
            ->assertJson(['message' => 'Akun Anda ditangguhkan atau tidak aktif.']);
    }

    public function test_prd_limit_is_correctly_enforced(): void
    {
        $user = User::factory()->create();

        $freePlan = SubscriptionPlan::create([
            'name' => 'Free',
            'price_monthly' => 0,
            'prd_limit_per_month' => 1,
            'ai_models_included' => json_encode(['gemini-1.5-flash']),
        ]);

        Subscription::create([
            'user_id' => $user->id,
            'plan_id' => $freePlan->id,
            'status' => 'active',
            'current_period_start' => now()->startOfMonth(),
            'current_period_end' => now()->endOfMonth(),
        ]);

        // First PRD should succeed
        $response1 = $this->actingAs($user)->postJson('/api/prds');
        $response1->assertStatus(201);

        // Second PRD should fail because the limit is 1
        $response2 = $this->actingAs($user)->postJson('/api/prds');
        $response2->assertStatus(403)
            ->assertJsonPath('message', 'Anda telah mencapai batas maksimum pembuatan PRD untuk periode langganan saat ini. Silakan upgrade ke paket Pro untuk membuat PRD tanpa batas.');
    }
}
