<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Gutschein-Erinnerungen, Folgeangebot nach dem Kurs, Freunde-werben, Warteliste für belegte Kurstage, Abbestellen. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vouchers', function (Blueprint $t) {
            $t->timestamp('reminder_sent_at')->nullable();
            $t->timestamp('expiry_reminder_sent_at')->nullable();
        });
        Schema::table('orders', function (Blueprint $t) {
            $t->timestamp('followup_sent_at')->nullable();
        });
        Schema::table('discount_codes', function (Blueprint $t) {
            $t->foreignId('referrer_order_id')->nullable()->constrained('orders')->nullOnDelete();   // Freunde-werben: Code gehört zu diesem Vorgang
            $t->timestamp('reward_sent_at')->nullable();
        });
        Schema::create('mail_opt_outs', function (Blueprint $t) {
            $t->id();
            $t->string('email_key', 190)->unique();
            $t->timestamps();
        });
        Schema::create('waitlist_entries', function (Blueprint $t) {
            $t->id();
            $t->foreignId('course_id')->constrained()->cascadeOnDelete();
            $t->date('date');
            $t->unsignedTinyInteger('persons')->default(1);
            $t->string('name', 120)->nullable();
            $t->string('email', 190);
            $t->string('email_key', 190);
            $t->timestamp('notified_at')->nullable();
            $t->timestamps();
            $t->unique(['course_id', 'date', 'email_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('waitlist_entries');
        Schema::dropIfExists('mail_opt_outs');
        Schema::table('discount_codes', function (Blueprint $t) {
            $t->dropConstrainedForeignId('referrer_order_id');
            $t->dropColumn('reward_sent_at');
        });
        Schema::table('orders', fn (Blueprint $t) => $t->dropColumn('followup_sent_at'));
        Schema::table('vouchers', fn (Blueprint $t) => $t->dropColumn(['reminder_sent_at', 'expiry_reminder_sent_at']));
    }
};
