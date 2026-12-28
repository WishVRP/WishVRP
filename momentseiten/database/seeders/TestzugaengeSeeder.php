<?php

namespace Database\Seeders;

use App\Models\Organization;
use App\Models\Partner;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\Seeder;

/** Nur lokal: feste Testzugänge mit dem Passwort aus TEST_PASSWORT. */
class TestzugaengeSeeder extends Seeder
{
    public const PASSWORT = 'momentseiten-lokal';

    public function run(): void
    {
        abort_if(app()->isProduction(), 500, 'Testzugänge sind in Produktion gesperrt.');
        $org = Organization::firstOrCreate(['name' => 'Fotostudio Muster (Testpartner)'], ['contact_email' => 'partner@example.test']);
        foreach ([['Betrieb Test', 'betrieb', 'operator'], ['Dana Gestaltung', 'designer', 'designer'], ['Lena Test', 'lena', 'customer'], ['Familie Sommer', 'familie', 'customer'], ['Fotostudio Muster', 'partner', 'partner']] as [$n, $m, $role]) {
            $u = User::firstOrNew(['email' => "$m@example.test"], ['name' => $n, 'password' => self::PASSWORT]);
            $u->forceFill(['role' => $role, 'email_verified_at' => now(), 'organization_id' => $role === 'partner' ? $org->id : null])->save();
        }
        Partner::firstOrCreate(['organization_id' => $org->id], ['trade' => 'fotograf', 'status' => 'approved', 'code' => 'FOTOMUSTER']);
        Voucher::firstOrCreate(['code' => 'TEST10'], ['kind' => 'discount', 'percent_bp' => 1000, 'max_uses' => 100]);
        Voucher::firstOrCreate(['code' => 'GESCHENK50'], ['kind' => 'gift', 'balance' => 5000]);
    }
}
