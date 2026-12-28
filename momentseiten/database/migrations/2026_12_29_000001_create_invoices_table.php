<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $t) {
            $t->id();
            $t->foreignId('order_id')->constrained()->restrictOnDelete();
            $t->string('number')->unique();
            $t->string('kind'); // rechnung | korrektur
            $t->integer('gross'); // Cent, Korrekturen negativ
            $t->unsignedSmallInteger('vat_rate');
            $t->date('issued_on');
            $t->text('data'); // verschlüsselt: Anbieter, Empfänger und Posten zum Ausstellungszeitpunkt
            $t->timestamps();
        });
    }

    public function down(): void { Schema::dropIfExists('invoices'); }
};
