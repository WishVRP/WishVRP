<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Gutscheine mit Restguthaben: Jede Einlösung (online oder vor Ort) wird mit Zeitpunkt protokolliert,
 * der Restbetrag bleibt auf dem Code.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vouchers', function (Blueprint $t) {
            $t->decimal('balance', 10, 2)->nullable()->after('value');
        });
        DB::table('vouchers')->where('status', 'eingeloest')->update(['balance' => 0]);
        DB::table('vouchers')->where('status', '!=', 'eingeloest')->update(['balance' => DB::raw('value')]);

        Schema::create('voucher_redemptions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('voucher_id')->constrained()->cascadeOnDelete();
            $t->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->decimal('amount', 10, 2);           // positiv = eingelöst, negativ = zurückgebucht (z. B. Storno)
            $t->decimal('balance_after', 10, 2);
            $t->string('note', 255)->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('voucher_redemptions');
        Schema::table('vouchers', function (Blueprint $t) {
            $t->dropColumn('balance');
        });
    }
};
