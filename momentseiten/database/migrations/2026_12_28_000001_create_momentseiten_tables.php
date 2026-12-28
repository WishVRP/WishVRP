<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    private function t(string $name, Closure $cb): void
    {
        Schema::create($name, function (Blueprint $t) use ($cb) {
            $t->id();
            $cb($t);
            $t->timestamps();
        });
    }

    /** CHECK-Constraint für Statuswerte */
    private function enum(string $table, string $col, array $values): void
    {
        $list = implode(',', array_map(fn ($v) => "'$v'", $values));
        DB::statement("ALTER TABLE $table ADD CONSTRAINT {$table}_{$col}_check CHECK ($col IN ($list))");
    }

    public function up(): void
    {
        $this->t('organizations', function ($t) {
            $t->string('name');
            $t->string('kind')->default('partner');
            $t->string('contact_email')->nullable();
        });
        Schema::table('users', function (Blueprint $t) {
            $t->string('role')->default('customer');
            $t->foreignId('organization_id')->nullable()->constrained()->nullOnDelete();
            $t->text('app_authentication_secret')->nullable();
            $t->text('app_authentication_recovery_codes')->nullable();
        });
        $this->enum('users', 'role', ['operator', 'designer', 'customer', 'partner']);

        $this->t('price_versions', function ($t) {
            $t->string('version')->unique();
            $t->jsonb('data');
            $t->boolean('active')->default(false);
            $t->string('note')->nullable();
        });

        $this->t('projects', function ($t) {
            $t->string('public_id', 32)->unique();
            $t->string('slug')->unique();
            $t->foreignId('owner_id')->nullable()->constrained('users')->nullOnDelete();
            $t->string('draft_token_hash', 64)->nullable()->index();
            $t->string('brand');
            $t->string('kind')->default('site');
            $t->string('occasion');
            $t->string('title');
            $t->string('status')->default('draft');
            $t->string('visibility')->default('private');
            $t->boolean('searchable')->default(false);
            $t->string('pin_hash')->nullable();
            $t->jsonb('content');
            $t->unsignedInteger('content_version')->default(1);
            $t->foreignId('published_revision_id')->nullable();
            $t->date('event_date')->nullable();
            $t->timestamp('expires_at')->nullable();
            $t->boolean('show_branding')->default(true);
            $t->string('legacy_contact')->nullable();
            $t->jsonb('settings')->default('{}');
            $t->boolean('is_demo')->default(false);
            $t->timestamp('delete_after')->nullable()->index();
            $t->index(['brand', 'status']);
        });
        $this->enum('projects', 'brand', ['eventvault', 'evermemory']);
        $this->enum('projects', 'kind', ['site', 'game']);
        $this->enum('projects', 'status', ['draft', 'published', 'blocked', 'expired']);
        $this->enum('projects', 'visibility', ['private', 'link', 'public']);

        $this->t('revisions', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->unsignedInteger('number');
            $t->jsonb('content');
            $t->string('reason')->default('publish');
            $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamp('approved_at')->nullable();
            $t->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $t->unique(['project_id', 'number']);
        });
        Schema::table('projects', fn (Blueprint $t) => $t->foreign('published_revision_id')->references('id')->on('revisions')->nullOnDelete());

        $this->t('memberships', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('role');
            $t->unique(['project_id', 'user_id']);
        });
        $this->enum('memberships', 'role', ['owner', 'manager', 'moderator', 'designer', 'family']);

        $this->t('invitations', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->string('email')->nullable();
            $t->string('role');
            $t->string('purpose')->default('member'); // member | transfer
            $t->string('token_hash', 64)->unique();
            $t->timestamp('expires_at');
            $t->timestamp('accepted_at')->nullable();
            $t->timestamp('revoked_at')->nullable();
        });

        $this->t('tables', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->unsignedSmallInteger('seats')->default(8);
            $t->unsignedSmallInteger('position')->default(0);
            $t->unique(['project_id', 'name']);
        });
        $this->t('teams', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('table_id')->nullable()->constrained()->nullOnDelete();
            $t->string('name');
            $t->unique(['project_id', 'name']);
        });

        $this->t('households', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->string('code_hash', 64)->nullable()->unique();
            $t->text('code_enc')->nullable();
            $t->string('contact')->nullable();
            $t->unsignedSmallInteger('max_guests')->default(2);
            $t->timestamp('responded_at')->nullable();
            $t->text('message')->nullable();
        });
        $this->t('event_parts', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->timestamp('starts_at')->nullable();
            $t->boolean('asks_meal')->default(false);
            $t->jsonb('meals')->default('[]');
        });
        $this->t('attendees', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('household_id')->constrained()->cascadeOnDelete();
            $t->foreignId('table_id')->nullable()->constrained()->nullOnDelete();
            $t->string('name');
            $t->text('dietary')->nullable(); // verschlüsselt, wird nach der Feier gelöscht
        });
        $this->t('rsvps', function ($t) {
            $t->foreignId('attendee_id')->constrained()->cascadeOnDelete();
            $t->foreignId('event_part_id')->constrained()->cascadeOnDelete();
            $t->boolean('attending');
            $t->string('meal')->nullable();
            $t->unique(['attendee_id', 'event_part_id']);
        });

        $this->t('guests', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('team_id')->nullable()->constrained()->nullOnDelete();
            $t->string('alias', 40);
            $t->string('token_hash', 64);
            $t->unsignedSmallInteger('jokers_used')->default(0);
            $t->timestamp('blocked_at')->nullable();
            $t->unique(['project_id', 'token_hash']);
        });

        $this->t('media', function ($t) {
            $t->string('public_id', 32)->unique();
            $t->foreignId('project_id')->nullable()->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('guest_id')->nullable()->constrained()->nullOnDelete();
            $t->string('purpose')->default('site'); // site|guest|guestbook|briefing|film|capsule
            $t->string('kind')->nullable(); // image|video|audio
            $t->string('mime')->nullable();
            $t->string('original_name')->nullable();
            $t->string('original_path')->nullable();
            $t->jsonb('variants')->default('{}');
            $t->unsignedBigInteger('bytes')->default(0);
            $t->unsignedInteger('width')->nullable();
            $t->unsignedInteger('height')->nullable();
            $t->unsignedInteger('duration')->nullable();
            $t->string('sha256', 64)->nullable();
            $t->string('status')->default('quarantine');
            $t->string('error')->nullable();
            $t->string('moderation')->default('pending');
            $t->boolean('public_consent')->default(false);
            $t->string('caption', 300)->nullable();
            $t->string('alt', 300)->nullable();
            $t->unsignedSmallInteger('focus_x')->default(50);
            $t->unsignedSmallInteger('focus_y')->default(50);
            $t->unsignedInteger('position')->default(0);
            $t->boolean('is_stock')->default(false);
            $t->index(['project_id', 'status', 'moderation']);
        });
        $this->enum('media', 'status', ['quarantine', 'ready', 'failed', 'infected']);
        $this->enum('media', 'moderation', ['pending', 'approved', 'rejected']);

        $this->t('uploads', function ($t) {
            $t->string('public_id', 32)->unique();
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->nullable();
            $t->foreignId('guest_id')->nullable()->constrained()->cascadeOnDelete();
            $t->string('client_key', 80);
            $t->string('name');
            $t->unsignedBigInteger('size');
            $t->unsignedBigInteger('received')->default(0);
            $t->jsonb('meta')->default('{}');
            $t->foreignId('media_id')->nullable()->constrained('media')->nullOnDelete();
            $t->timestamp('expires_at');
            $t->index(['project_id', 'client_key']);
        });

        $this->t('favorites', function ($t) {
            $t->foreignId('media_id')->constrained('media')->cascadeOnDelete();
            $t->foreignId('guest_id')->constrained()->cascadeOnDelete();
            $t->unique(['media_id', 'guest_id']);
        });

        $this->t('challenge_sets', function ($t) {
            $t->foreignId('project_id')->nullable()->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->jsonb('challenge_ids')->default('[]');
        });
        $this->t('challenges', function ($t) {
            $t->foreignId('project_id')->nullable()->constrained()->cascadeOnDelete();
            $t->foreignId('source_id')->nullable();
            $t->string('title', 200);
            $t->string('hint', 400)->nullable();
            $t->string('category');
            $t->string('medium')->default('foto'); // foto|video|text|ohne
            $t->string('age')->default('alle'); // alle|kinder|erwachsene
            $t->boolean('accessible')->default(true);
            $t->string('effort')->default('leicht');
            $t->string('moment')->default('jederzeit');
            $t->unsignedSmallInteger('points')->default(10);
            $t->boolean('secret')->default(false);
            $t->boolean('active')->default(true);
            $t->timestamp('unlock_at')->nullable();
            $t->unsignedSmallInteger('position')->default(0);
            $t->index(['project_id', 'active']);
        });
        $this->t('assignments', function ($t) {
            $t->foreignId('guest_id')->constrained()->cascadeOnDelete();
            $t->foreignId('challenge_id')->constrained()->cascadeOnDelete();
            $t->string('status')->default('open');
            $t->unique(['guest_id', 'challenge_id']);
        });
        $this->enum('assignments', 'status', ['open', 'skipped', 'submitted', 'approved', 'rejected']);
        $this->t('submissions', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('guest_id')->constrained()->cascadeOnDelete();
            $t->foreignId('team_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('challenge_id')->constrained()->cascadeOnDelete();
            $t->foreignId('media_id')->nullable()->constrained('media')->nullOnDelete();
            $t->text('text')->nullable();
            $t->string('client_key', 80);
            $t->string('status')->default('pending');
            $t->string('reason')->nullable();
            $t->foreignId('moderated_by')->nullable()->constrained('users')->nullOnDelete();
            $t->unique(['guest_id', 'client_key']);
            $t->index(['project_id', 'status']);
        });
        $this->enum('submissions', 'status', ['pending', 'approved', 'rejected', 'revoked']);
        // Journal: nur anfügen, nie ändern. idempotency_key verhindert doppelte Gutschriften.
        $this->t('point_entries', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('guest_id')->constrained()->cascadeOnDelete();
            $t->foreignId('team_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('submission_id')->nullable()->constrained()->nullOnDelete();
            $t->integer('points');
            $t->string('reason');
            $t->string('idempotency_key')->unique();
            $t->index(['project_id', 'guest_id']);
        });

        $this->t('bingo_cards', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('guest_id')->constrained()->cascadeOnDelete();
            $t->jsonb('fields');
            $t->jsonb('marked')->default('[]');
            $t->timestamp('bingo_at')->nullable();
            $t->unique(['project_id', 'guest_id']);
        });
        // Quizfragen, Umfragen und Awards teilen sich Fragen/Stimmen; Lösungen werden nie an Gäste ausgeliefert.
        $this->t('questions', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->string('kind'); // quiz|poll|award
            $t->string('text', 300);
            $t->jsonb('options')->default('[]');
            $t->unsignedSmallInteger('correct')->nullable();
            $t->string('state')->default('open'); // hidden|open|closed|revealed
            $t->unsignedSmallInteger('position')->default(0);
        });
        $this->enum('questions', 'state', ['hidden', 'open', 'closed', 'revealed']);
        $this->t('votes', function ($t) {
            $t->foreignId('question_id')->constrained()->cascadeOnDelete();
            $t->foreignId('guest_id')->constrained()->cascadeOnDelete();
            $t->unsignedSmallInteger('option')->nullable();
            $t->foreignId('media_id')->nullable()->constrained('media')->cascadeOnDelete();
            $t->unique(['question_id', 'guest_id']);
        });
        $this->t('songs', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('guest_id')->nullable()->constrained()->nullOnDelete();
            $t->string('title', 150);
            $t->string('artist', 150)->nullable();
            $t->string('key', 320);
            $t->string('status')->default('wish'); // wish|queued|played|declined
            $t->unique(['project_id', 'key']);
        });
        $this->t('song_votes', function ($t) {
            $t->foreignId('song_id')->constrained()->cascadeOnDelete();
            $t->foreignId('guest_id')->constrained()->cascadeOnDelete();
            $t->unique(['song_id', 'guest_id']);
        });

        $this->t('entries', function ($t) { // Gästebuch, Kondolenz, Familienbeitrag, Kerze
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('guest_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('media_id')->nullable()->constrained('media')->nullOnDelete();
            $t->string('kind')->default('guestbook'); // guestbook|condolence|family|candle
            $t->string('name', 80);
            $t->text('text')->nullable();
            $t->string('moderation')->default('pending');
            $t->index(['project_id', 'kind', 'moderation']);
        });
        $this->t('capsules', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('guest_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('media_id')->nullable()->constrained('media')->nullOnDelete();
            $t->string('name', 80);
            $t->text('text');
            $t->timestamp('opens_at');
            $t->timestamp('notified_at')->nullable();
        });

        $this->t('qr_targets', function ($t) {
            $t->string('code', 24)->unique();
            $t->foreignId('project_id')->nullable()->constrained()->nullOnDelete(); // Code bleibt nach Löschung reserviert
            $t->string('target')->default('site'); // site|play|guestbook|rsvp|upload
            $t->foreignId('table_id')->nullable()->constrained()->nullOnDelete();
            $t->string('label')->nullable();
            $t->boolean('engraved')->default(false);
            $t->timestamp('revoked_at')->nullable();
            $t->timestamp('expires_at')->nullable();
            $t->unsignedInteger('scans')->default(0);
        });
        $this->enum('qr_targets', 'target', ['site', 'play', 'guestbook', 'rsvp', 'upload']);

        $this->t('partners', function ($t) {
            $t->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $t->string('trade');
            $t->string('status')->default('applied');
            $t->string('code', 30)->nullable()->unique();
            $t->unsignedInteger('commission_bp')->default(2000);
            $t->unsignedInteger('customer_discount_bp')->default(0);
            $t->text('message')->nullable();
        });
        $this->enum('partners', 'status', ['applied', 'approved', 'rejected', 'paused']);
        $this->t('vouchers', function ($t) {
            $t->string('code', 40)->unique();
            $t->string('kind')->default('discount'); // discount|gift
            $t->unsignedInteger('amount')->nullable();
            $t->unsignedInteger('percent_bp')->nullable();
            $t->unsignedInteger('balance')->nullable();
            $t->unsignedInteger('max_uses')->nullable();
            $t->unsignedInteger('uses')->default(0);
            $t->timestamp('expires_at')->nullable();
            $t->boolean('active')->default(true);
        });

        $this->t('orders', function ($t) {
            $t->string('public_id', 32)->unique();
            $t->string('number')->unique();
            $t->foreignId('user_id')->constrained()->restrictOnDelete();
            $t->foreignId('project_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('partner_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('voucher_id')->nullable()->constrained()->nullOnDelete();
            $t->string('status')->default('pending');
            $t->string('currency', 3)->default('EUR');
            $t->unsignedInteger('total');
            $t->unsignedInteger('discount')->default(0);
            $t->unsignedInteger('refunded')->default(0);
            $t->unsignedSmallInteger('vat_rate')->default(0);
            $t->string('price_version');
            $t->jsonb('snapshot'); // eingefrorene Preise, Leistungen, Limits
            $t->text('billing')->nullable();
            $t->jsonb('consents')->default('{}');
            $t->string('source')->nullable();
            $t->string('idempotency_key')->nullable()->unique();
            $t->boolean('is_test')->default(true);
            $t->timestamp('paid_at')->nullable();
            $t->index(['status', 'paid_at']);
        });
        $this->enum('orders', 'status', ['pending', 'paid', 'canceled', 'failed', 'partially_refunded', 'refunded']);
        $this->t('order_items', function ($t) {
            $t->foreignId('order_id')->constrained()->cascadeOnDelete();
            $t->string('product');
            $t->string('name');
            $t->unsignedInteger('list_price');
            $t->unsignedInteger('price');
        });
        $this->t('payments', function ($t) {
            $t->foreignId('order_id')->constrained()->cascadeOnDelete();
            $t->string('gateway');
            $t->string('reference')->unique();
            $t->string('status')->default('open');
            $t->unsignedInteger('amount');
        });
        $this->t('payment_events', function ($t) {
            $t->string('gateway');
            $t->string('event_id');
            $t->string('type');
            $t->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $t->timestamp('occurred_at');
            $t->string('result')->default('processed');
            $t->unique(['gateway', 'event_id']);
        });
        $this->t('refunds', function ($t) {
            $t->foreignId('order_id')->constrained()->cascadeOnDelete();
            $t->string('reference')->unique();
            $t->unsignedInteger('amount');
            $t->string('reason')->nullable();
        });
        $this->t('entitlements', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('order_id')->nullable()->constrained()->cascadeOnDelete();
            $t->string('product');
            $t->jsonb('features');
            $t->jsonb('limits')->default('{}');
            $t->unsignedInteger('paid_value')->default(0);
            $t->timestamp('starts_at');
            $t->timestamp('expires_at');
            $t->timestamp('revoked_at')->nullable();
            $t->unique(['order_id', 'product', 'project_id']);
        });
        $this->t('commissions', function ($t) {
            $t->foreignId('partner_id')->constrained()->cascadeOnDelete();
            $t->foreignId('order_id')->constrained()->cascadeOnDelete();
            $t->foreignId('payout_id')->nullable();
            $t->integer('base');
            $t->integer('amount');
            $t->string('kind')->default('sale'); // sale|reversal
            $t->string('idempotency_key')->unique();
        });
        $this->t('payouts', function ($t) {
            $t->foreignId('partner_id')->constrained()->cascadeOnDelete();
            $t->integer('amount');
            $t->string('status')->default('open'); // open|paid – Auszahlung erfolgt manuell
            $t->timestamp('paid_at')->nullable();
            $t->string('note')->nullable();
        });

        $this->t('service_orders', function ($t) {
            $t->string('public_id', 32)->unique();
            $t->string('token_hash', 64)->index();
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('designer_id')->nullable()->constrained('users')->nullOnDelete();
            $t->string('product');
            $t->string('status')->default('entwurf');
            $t->jsonb('briefing')->default('{}');
            $t->date('due_on')->nullable();
            $t->unsignedSmallInteger('rounds_included')->default(1);
            $t->unsignedSmallInteger('rounds_used')->default(0);
            $t->foreignId('review_revision_id')->nullable()->constrained('revisions')->nullOnDelete();
            $t->foreignId('approved_revision_id')->nullable()->constrained('revisions')->nullOnDelete();
            $t->unsignedInteger('minutes_spent')->default(0);
            $t->unsignedInteger('quote_amount')->nullable();
            $t->index(['status', 'due_on']);
        });
        $this->enum('service_orders', 'status', ['entwurf', 'eingang', 'angaben_fehlen', 'gestaltung', 'vorschau', 'aenderungen', 'freigegeben', 'ausgeliefert', 'storniert']);
        $this->t('service_comments', function ($t) {
            $t->foreignId('service_order_id')->constrained()->cascadeOnDelete();
            $t->foreignId('revision_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->string('section_id', 40)->nullable();
            $t->text('body');
            $t->boolean('internal')->default(false);
            $t->timestamp('resolved_at')->nullable();
        });
        $this->t('plaques', function ($t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('qr_target_id')->constrained()->restrictOnDelete();
            $t->string('material');
            $t->string('size');
            $t->string('engraving', 200)->nullable();
            $t->text('address')->nullable();
            $t->string('status')->default('entwurf'); // entwurf|freigegeben|bestellt|versandt|zugestellt
            $t->timestamp('approved_at')->nullable();
            $t->string('tracking')->nullable();
        });

        $this->t('exports', function ($t) {
            $t->string('public_id', 32)->unique();
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->string('kind'); // zip|archive|film
            $t->string('status')->default('queued');
            $t->string('path')->nullable();
            $t->unsignedBigInteger('bytes')->default(0);
            $t->jsonb('options')->default('{}');
            $t->string('error')->nullable();
            $t->timestamp('expires_at')->nullable();
        });
        $this->t('reports', function ($t) { // Meldungen, Lösch- und Rechteanfragen, Kontakt, Verlängerungsfragen
            $t->foreignId('project_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('media_id')->nullable()->constrained('media')->nullOnDelete();
            $t->string('kind');
            $t->string('name')->nullable();
            $t->string('email')->nullable();
            $t->text('message');
            $t->string('status')->default('open');
        });
        $this->t('audit_logs', function ($t) {
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('project_id')->nullable()->constrained()->nullOnDelete();
            $t->string('action');
            $t->jsonb('meta')->default('{}');
            $t->index(['project_id', 'created_at']);
        });

        $this->t('articles', function ($t) {
            $t->string('path')->unique();
            $t->string('brand')->nullable();
            $t->string('title');
            $t->string('h1');
            $t->string('description', 200);
            $t->text('answer');
            $t->text('body');
            $t->jsonb('faq')->default('[]');
            $t->jsonb('meta')->default('{}');
            $t->string('status')->default('draft');
            $t->string('author')->nullable();
            $t->date('reviewed_on')->nullable();
            $t->date('content_changed_on')->nullable();
            $t->string('source_hash', 64)->nullable();
        });
        $this->t('redirects', function ($t) {
            $t->string('from')->unique();
            $t->string('to');
        });
        $this->t('search_terms', function ($t) {
            $t->string('batch')->index();
            $t->string('raw');
            $t->string('normalized')->index();
            $t->string('source');
            $t->string('data_type'); // beobachtet|schaetzung|vorschlag|redaktion
            $t->date('fetched_on');
            $t->string('country', 2)->default('DE');
            $t->string('period')->nullable();
            $t->unsignedInteger('volume_min')->nullable();
            $t->unsignedInteger('volume_max')->nullable();
            $t->unsignedInteger('impressions')->nullable();
            $t->unsignedInteger('clicks')->nullable();
            $t->decimal('position', 6, 2)->nullable();
            $t->string('page')->nullable();
            $t->unique(['raw', 'source', 'country', 'period', 'page']);
        });
        $this->t('marketing_events', function ($t) { // ohne IP, Kennung, Freitext oder persönliche URL
            $t->string('name');
            $t->string('brand')->nullable();
            $t->string('product')->nullable();
            $t->string('source')->nullable();
            $t->boolean('is_test')->default(false);
            $t->index(['name', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::table('projects', fn (Blueprint $t) => $t->dropForeign(['published_revision_id']));
        foreach (array_reverse(['price_versions', 'revisions', 'memberships', 'invitations', 'households', 'event_parts', 'attendees', 'rsvps', 'media', 'uploads', 'favorites', 'challenge_sets', 'challenges', 'assignments', 'submissions', 'point_entries', 'bingo_cards', 'questions', 'votes', 'songs', 'song_votes', 'entries', 'capsules', 'qr_targets', 'orders', 'order_items', 'payments', 'payment_events', 'refunds', 'entitlements', 'commissions', 'payouts', 'service_orders', 'service_comments', 'plaques', 'exports', 'reports', 'audit_logs', 'articles', 'redirects', 'search_terms', 'marketing_events', 'partners', 'vouchers', 'guests', 'teams', 'tables', 'projects']) as $t) {
            DB::statement("DROP TABLE IF EXISTS $t CASCADE");
        }
        Schema::table('users', function (Blueprint $t) {
            $t->dropConstrainedForeignId('organization_id');
            $t->dropColumn(['role', 'app_authentication_secret', 'app_authentication_recovery_codes']);
        });
        Schema::dropIfExists('organizations');
    }
};
