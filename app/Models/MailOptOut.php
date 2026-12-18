<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\URL;

/** Wer hier steht, bekommt keine Erinnerungen und Angebote mehr (Mails zu laufenden Bestellungen weiterhin). */
class MailOptOut extends Model
{
    protected $fillable = ['email_key'];

    public static function blocked(?string $email): bool
    {
        return blank($email) || static::query()->where('email_key', XmasEntry::emailKey($email))->exists();
    }

    /** Signierter Link zum Abbestellen (ein Klick, auch für List-Unsubscribe). */
    public static function url(string $email): string
    {
        return URL::signedRoute('mails.optout', ['e' => XmasEntry::emailKey($email)]);
    }
}
