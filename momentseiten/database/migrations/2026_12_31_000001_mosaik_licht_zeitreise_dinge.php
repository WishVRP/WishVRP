<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    private const ZIELE = ['site', 'play', 'guestbook', 'rsvp', 'upload'];

    public function up(): void
    {
        Schema::table('media', function (Blueprint $t) {
            $t->timestamp('captured_at')->nullable();
            $t->string('tone', 7)->nullable();          // mittlere Farbe, für den Platz im Mosaik
            $t->integer('mosaic_slot')->nullable();
        });
        Schema::create('things', function (Blueprint $t) {
            $t->id();
            $t->string('public_id', 32)->unique();
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->string('title', 120);
            $t->string('place', 120)->nullable();
            $t->text('story')->nullable();
            $t->foreignId('media_id')->nullable()->constrained('media')->nullOnDelete();
            $t->foreignId('audio_id')->nullable()->constrained('media')->nullOnDelete();
            $t->text('transcript')->nullable();
            $t->boolean('visible')->default(true);
            $t->integer('position')->default(0);
            $t->timestamps();
        });
        Schema::table('qr_targets', fn (Blueprint $t) => $t->foreignId('thing_id')->nullable()->constrained('things')->nullOnDelete());
        $this->ziele([...self::ZIELE, 'thing', 'light']);
        // Zählt nur, wie viele Handys gerade mitleuchten. Kennung ist ein Hash der Sitzung, Löschung nach einem Tag.
        Schema::create('light_guests', function (Blueprint $t) {
            $t->foreignId('project_id')->constrained()->cascadeOnDelete();
            $t->string('key', 64);
            $t->timestamp('seen_at')->index();
            $t->primary(['project_id', 'key']);
        });
    }

    private function ziele(array $z): void
    {
        DB::statement('alter table qr_targets drop constraint if exists qr_targets_target_check');
        DB::statement('alter table qr_targets add constraint qr_targets_target_check check (target in ('.implode(',', array_map(fn ($x) => "'$x'", $z)).'))');
    }

    public function down(): void
    {
        Schema::dropIfExists('light_guests');
        DB::table('qr_targets')->whereIn('target', ['thing', 'light'])->update(['target' => 'site', 'revoked_at' => now()]);
        $this->ziele(self::ZIELE);
        Schema::table('qr_targets', fn (Blueprint $t) => $t->dropConstrainedForeignId('thing_id'));
        Schema::dropIfExists('things');
        Schema::table('media', fn (Blueprint $t) => $t->dropColumn(['captured_at', 'tone', 'mosaic_slot']));
    }
};
