<?php

namespace App\Support;

use App\Models\MarketingEvent;

/** Zählt Schritte ohne IP, Kennung, Freitext oder persönliche Adresse. */
class Track
{
    public const NAMES = ['demo', 'editorstart', 'vorschau', 'briefing', 'checkout', 'werkzeug'];

    public static function event(string $name, ?string $brand = null, ?string $product = null): void
    {
        if (in_array($name, self::NAMES, true) && ! auth()->user()?->isStaff() && ! session('messung_aus')) {
            MarketingEvent::create(['name' => $name, 'brand' => $brand, 'product' => $product, 'source' => session('quelle'), 'is_test' => LaunchGate::isTest()]);
        }
    }

    /** Grobe Herkunft aus dem Referrer, ohne Pfad oder Suchwort. */
    public static function source(?string $referer): ?string
    {
        $h = strtolower((string) parse_url((string) $referer, PHP_URL_HOST));

        return match (true) {
            $h === '' || $h === strtolower((string) parse_url(config('app.url'), PHP_URL_HOST)) => null,
            (bool) preg_match('/(chatgpt|openai)\./', $h) => 'ki:chatgpt', str_contains($h, 'perplexity.') => 'ki:perplexity', (bool) preg_match('/(copilot|gemini|claude)\./', $h, $m) => 'ki:'.$m[1],
            (bool) preg_match('/(^|\.)google\./', $h) => 'suche:google', str_contains($h, 'bing.') => 'suche:bing', str_contains($h, 'duckduckgo.') => 'suche:duckduckgo',
            (bool) preg_match('/(instagram|tiktok|pinterest|youtube|facebook)\./', $h, $m) => 'sozial:'.$m[1],
            default => 'verweis',
        };
    }
}
