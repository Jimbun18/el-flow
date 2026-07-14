<?php

namespace Tests\Feature;

use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Models\Voucher;
use App\Models\VoucherRedemption;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VoucherTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_redeem_credit_bonus_voucher(): void
    {
        $user = User::factory()->create();

        $voucher = Voucher::create([
            'code' => 'CREDIT100',
            'type' => 'credit_bonus',
            'value' => 100,
            'status' => 'active',
            'created_by' => User::factory()->create(['role' => 'superadmin'])->id,
        ]);

        $response = $this->actingAs($user)->postJson('/api/vouchers/redeem', [
            'code' => 'CREDIT100',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'message' => 'Voucher berhasil digunakan!',
                'type' => 'credit_bonus',
                'value' => 100,
            ]);

        $this->assertDatabaseHas('credits', [
            'user_id' => $user->id,
            'balance' => 100,
        ]);

        $this->assertDatabaseHas('credit_transactions', [
            'user_id' => $user->id,
            'amount' => 100,
            'type' => 'add',
        ]);

        $this->assertDatabaseHas('voucher_redemptions', [
            'voucher_id' => $voucher->id,
            'user_id' => $user->id,
        ]);

        $this->assertEquals(1, $voucher->fresh()->redeemed_count);
    }

    public function test_user_can_redeem_free_days_voucher(): void
    {
        $user = User::factory()->create();
        $plan = SubscriptionPlan::create([
            'name' => 'Pro',
            'price_monthly' => 150000,
            'prd_limit_per_month' => null,
            'ai_models_included' => json_encode(['gemini-1.5-flash']),
        ]);

        $voucher = Voucher::create([
            'code' => 'PRO30DAYS',
            'type' => 'free_days',
            'value' => 30,
            'plan_id' => $plan->id,
            'status' => 'active',
            'created_by' => User::factory()->create(['role' => 'superadmin'])->id,
        ]);

        $response = $this->actingAs($user)->postJson('/api/vouchers/redeem', [
            'code' => 'PRO30DAYS',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'message' => 'Voucher berhasil digunakan!',
                'type' => 'free_days',
                'value' => 30,
            ]);

        $this->assertDatabaseHas('subscriptions', [
            'user_id' => $user->id,
            'plan_id' => $plan->id,
            'status' => 'active',
        ]);

        $subscription = Subscription::where('user_id', $user->id)->first();
        $this->assertTrue($subscription->current_period_end->isAfter(now()->addDays(29)));
    }

    public function test_cannot_redeem_expired_voucher(): void
    {
        $user = User::factory()->create();

        $voucher = Voucher::create([
            'code' => 'EXPIREDV',
            'type' => 'credit_bonus',
            'value' => 50,
            'status' => 'active',
            'expires_at' => now()->subDay(),
            'created_by' => User::factory()->create(['role' => 'superadmin'])->id,
        ]);

        $response = $this->actingAs($user)->postJson('/api/vouchers/redeem', [
            'code' => 'EXPIREDV',
        ]);

        $response->assertStatus(400)
            ->assertJson(['message' => 'Voucher ini telah kedaluwarsa.']);
    }

    public function test_cannot_redeem_out_of_stock_voucher(): void
    {
        $user = User::factory()->create();

        $voucher = Voucher::create([
            'code' => 'LIMIT1',
            'type' => 'credit_bonus',
            'value' => 50,
            'status' => 'active',
            'max_redemptions' => 1,
            'redeemed_count' => 1,
            'created_by' => User::factory()->create(['role' => 'superadmin'])->id,
        ]);

        $response = $this->actingAs($user)->postJson('/api/vouchers/redeem', [
            'code' => 'LIMIT1',
        ]);

        $response->assertStatus(400)
            ->assertJson(['message' => 'Kupon voucher ini telah habis dipakai.']);
    }

    public function test_cannot_redeem_same_voucher_twice(): void
    {
        $user = User::factory()->create();

        $voucher = Voucher::create([
            'code' => 'ONCEV',
            'type' => 'credit_bonus',
            'value' => 50,
            'status' => 'active',
            'created_by' => User::factory()->create(['role' => 'superadmin'])->id,
        ]);

        VoucherRedemption::create([
            'voucher_id' => $voucher->id,
            'user_id' => $user->id,
            'redeemed_at' => now(),
        ]);

        $response = $this->actingAs($user)->postJson('/api/vouchers/redeem', [
            'code' => 'ONCEV',
        ]);

        $response->assertStatus(400)
            ->assertJson(['message' => 'Anda sudah pernah menggunakan kode voucher ini.']);
    }
}
