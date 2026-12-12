<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Encryption\Encrypter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AppKeyChangeTest extends TestCase
{
    use RefreshDatabase;

    public function test_unreadable_2fa_secret_after_key_change_means_setup_again_instead_of_500(): void
    {
        $user = User::factory()->create();
        $other = new Encrypter(random_bytes(32), 'aes-256-cbc');
        DB::table('users')->where('id', $user->id)->update([
            'app_authentication_secret' => $other->encrypt('JBSWY3DPEHPK3PXP', false),
            'app_authentication_recovery_codes' => $other->encrypt(json_encode(['a']), false),
        ]);

        $fresh = User::find($user->id);
        $this->assertNull($fresh->getAppAuthenticationSecret());
        $this->assertNull($fresh->getAppAuthenticationRecoveryCodes());

        // Neueinrichtung speichert trotz unlesbarem Altwert
        $fresh->saveAppAuthenticationSecret('NEWSECRETNEWSECR');
        $fresh->saveAppAuthenticationRecoveryCodes(['b']);
        $this->assertSame('NEWSECRETNEWSECR', User::find($user->id)->getAppAuthenticationSecret());
        $this->assertSame(['b'], User::find($user->id)->getAppAuthenticationRecoveryCodes());
    }

    public function test_readable_2fa_secret_is_returned(): void
    {
        $user = User::factory()->create();
        $user->saveAppAuthenticationSecret('JBSWY3DPEHPK3PXP');

        $this->assertSame('JBSWY3DPEHPK3PXP', User::find($user->id)->getAppAuthenticationSecret());
    }
}
