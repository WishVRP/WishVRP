<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('inquiries', function (Blueprint $t) {
            $t->id();
            $t->string('public_id', 24)->unique();
            $t->string('kind', 20)->index(); // selbst | design | beratung | rueckruf | frage
            $t->string('brand', 20)->nullable();
            $t->string('occasion', 30)->nullable();
            $t->string('name', 120)->nullable();
            $t->string('email', 190)->nullable();
            $t->string('phone', 40)->nullable();
            $t->jsonb('details');
            $t->foreignId('project_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('service_order_id')->nullable()->constrained()->nullOnDelete();
            $t->string('status', 20)->default('neu')->index(); // neu | in_arbeit | beantwortet | erledigt
            $t->text('note')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void { Schema::dropIfExists('inquiries'); }
};
