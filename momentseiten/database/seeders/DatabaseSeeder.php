<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /** Stammdaten sind für jeden Betrieb nötig, Testzugänge gibt es nur außerhalb der Produktion. */
    public function run(): void
    {
        $this->call(StammdatenSeeder::class);
        if (! app()->isProduction()) {
            $this->call(TestzugaengeSeeder::class);
        }
        $this->call(DemoSeeder::class);
        $this->command?->call('inhalte:sync');
    }
}
