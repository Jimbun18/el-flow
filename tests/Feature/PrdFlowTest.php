<?php

namespace Tests\Feature;

use App\Models\Prd;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PrdFlowTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private User $otherUser;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->otherUser = User::factory()->create();

        // Seed default plans so limit check does not crash
        SubscriptionPlan::create([
            'id' => 1,
            'name' => 'Free',
            'price_monthly' => 0,
            'prd_limit_per_month' => 3,
            'ai_models_included' => json_encode(['gemini-1.5-flash']),
        ]);
    }

    public function test_user_can_list_and_create_prd(): void
    {
        $response = $this->actingAs($this->user)->getJson('/api/prds');
        $response->assertStatus(200)
            ->assertJsonStructure(['data', 'current_page']);

        $responseCreate = $this->actingAs($this->user)->postJson('/api/prds');
        $responseCreate->assertStatus(201)
            ->assertJsonPath('status', 'draft');

        $this->assertDatabaseHas('prds', [
            'user_id' => $this->user->id,
            'status' => 'draft',
        ]);
    }

    public function test_user_cannot_access_others_prd(): void
    {
        $prd = Prd::create([
            'user_id' => $this->otherUser->id,
            'title' => 'Other User PRD',
            'status' => 'draft',
        ]);

        $responseGet = $this->actingAs($this->user)->getJson("/api/prds/{$prd->id}");
        $responseGet->assertStatus(403);

        $responseDelete = $this->actingAs($this->user)->deleteJson("/api/prds/{$prd->id}");
        $responseDelete->assertStatus(403);
    }

    public function test_complete_prd_generation_flow(): void
    {
        // 1. Create Draft
        $prd = $this->user->prds()->create([
            'title' => 'Test PRD',
            'status' => 'draft',
        ]);

        // 2. Save Input
        $responseInput = $this->actingAs($this->user)->postJson("/api/prds/{$prd->id}/input", [
            'idea_text' => 'Saya ingin membuat aplikasi monitoring server berbasis Slack bot.',
            'tech_preference_mode' => 'ai_choose',
        ]);

        $responseInput->assertStatus(200);
        $this->assertDatabaseHas('prd_inputs', [
            'prd_id' => $prd->id,
            'idea_text' => 'Saya ingin membuat aplikasi monitoring server berbasis Slack bot.',
        ]);

        // 3. Generate Questions (dispatches GenerateQuestionsJob)
        $responseQuestions = $this->actingAs($this->user)->postJson("/api/prds/{$prd->id}/generate-questions");
        $responseQuestions->assertStatus(200)
            ->assertJsonPath('status', 'processing');

        $prd->refresh();
        $this->assertEquals('clarifying', $prd->status);
        $this->assertNotNull($prd->input->clarification_questions);
        $this->assertCount(5, $prd->input->clarification_questions);

        // 4. Answer Questions
        $answers = [
            ['question_id' => 1, 'answer' => 'Sysadmin dan DevOps'],
            ['question_id' => 2, 'answer' => 'Melihat status server dalam satu dashboard'],
            ['question_id' => 3, 'answer' => 'Koneksi SSH, Notifikasi realtime, Integrasi Slack'],
            ['question_id' => 4, 'answer' => 'Lebih cepat karena lewat Slack bot tanpa buka browser'],
            ['question_id' => 5, 'answer' => 'Daily checkup harian otomatis'],
        ];

        $responseAnswer = $this->actingAs($this->user)->postJson("/api/prds/{$prd->id}/answer-questions", [
            'answers' => $answers,
        ]);
        $responseAnswer->assertStatus(200);
        $this->assertEquals($answers, $prd->fresh()->input->clarification_answers);

        // 5. Generate Structure
        $responseStructure = $this->actingAs($this->user)->postJson("/api/prds/{$prd->id}/generate-structure");
        $responseStructure->assertStatus(200)
            ->assertJsonPath('status', 'processing');

        $prd->refresh();
        $this->assertEquals('structuring', $prd->status);
        $this->assertNotNull($prd->structure);
        $this->assertFalse($prd->structure->is_approved);

        // 6. Manual Update Structure
        $newStructure = $prd->structure->structure_data;
        $newStructure['project_name'] = 'Updated Slack Server Bot';

        $responseUpdate = $this->actingAs($this->user)->putJson("/api/prds/{$prd->id}/structure", [
            'structure_data' => $newStructure,
        ]);
        $responseUpdate->assertStatus(200);
        $this->assertEquals('Updated Slack Server Bot', $prd->fresh()->structure->structure_data['project_name']);

        // 7. Approve Structure
        $responseApprove = $this->actingAs($this->user)->postJson("/api/prds/{$prd->id}/approve-structure");
        $responseApprove->assertStatus(200);
        $this->assertTrue($prd->fresh()->structure->is_approved);

        // 8. Generate PRD Document
        $responsePrd = $this->actingAs($this->user)->postJson("/api/prds/{$prd->id}/generate-prd");
        $responsePrd->assertStatus(200)
            ->assertJsonPath('status', 'processing');

        $prd->refresh();
        $this->assertEquals('documenting', $prd->status);
        $this->assertNotNull($prd->activeVersion);
        $this->assertTrue($prd->activeVersion->is_active);

        // 9. Manual Update PRD Content
        $responseEditPrd = $this->actingAs($this->user)->putJson("/api/prds/{$prd->id}/prd-content", [
            'content_markdown' => '# PRD: Updated Slack Server Bot Custom Content',
        ]);
        $responseEditPrd->assertStatus(200);
        $this->assertEquals('# PRD: Updated Slack Server Bot Custom Content', $prd->fresh()->activeVersion->content_markdown);

        // 10. Generate Task Breakdown
        $responseTasks = $this->actingAs($this->user)->postJson("/api/prds/{$prd->id}/generate-tasks");
        $responseTasks->assertStatus(200)
            ->assertJsonPath('status', 'processing');

        $prd->refresh();
        $this->assertEquals('completed', $prd->status);
        $this->assertCount(3, $prd->activeVersion->tasks); // mock returns 3 phases
    }
}
