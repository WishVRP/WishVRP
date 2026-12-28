<?php

// Schreibt @property-Angaben aus dem Datenbankschema in app/Models und ergänzt Typen der Beziehungen. Aufruf: php werkzeug/modelle.php
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

require __DIR__.'/../vendor/autoload.php';
(require __DIR__.'/../bootstrap/app.php')->make(Kernel::class)->bootstrap();
foreach (glob(app_path('Models/*.php')) as $f) {
    $k = 'App\\Models\\'.basename($f, '.php');
    if (! is_subclass_of($k, Model::class)) {
        continue;
    }
    $m = new $k;
    $casts = $m->getCasts();
    $zeilen = [];
    foreach (Schema::getColumns($m->getTable()) as $c) {
        $cast = explode(':', $casts[$c['name']] ?? '')[0];
        $typ = match (true) {
            in_array($cast, ['array', 'json'], true) || ($casts[$c['name']] ?? '') === 'encrypted:array' => 'array<array-key, mixed>',
            in_array($cast, ['date', 'datetime', 'immutable_datetime'], true) || in_array($c['name'], $m->getDates(), true) => '\Illuminate\Support\Carbon',
            in_array($cast, ['bool', 'boolean'], true) || $c['type_name'] === 'bool' => 'bool',
            in_array($cast, ['int', 'integer'], true) || str_starts_with($c['type_name'], 'int') => 'int',
            $cast === 'float' || str_starts_with($c['type_name'], 'float') => 'float',
            default => 'string',
        };
        $zeilen[] = ' * @property '.$typ.($c['nullable'] ? '|null' : '').' $'.$c['name'];
    }
    $s = file_get_contents($f);
    $s = preg_replace_callback('/\n( *)(?:\/\*\* @return (?:BelongsTo|HasMany|HasOne|BelongsToMany)<[^\n]*\*\/\n *)?public function (\w+)\(\): (BelongsTo|HasMany|HasOne)( \{ return \$this->\w+\((\w+)::class)/', fn ($t) => "\n$t[1]/** @return $t[3]<$t[5], \$this> */\n$t[1]public function $t[2](): $t[3]$t[4]", $s);
    // Vorhandene Beschreibung behalten, Angaben ersetzen
    preg_match('/\n((?:\/\*\*(?:(?!\*\/).)*\*\/\n)?)((?:#\[[^\n]*\n)*)(final )?class /s', $s, $d);
    $text = array_filter(array_map(fn ($z) => trim(preg_replace('/^\s*(\/\*\*|\*\/|\*)|\*\/\s*$/', '', $z)), explode("\n", $d[1])), fn ($z) => $z !== '' && ! str_starts_with($z, '@property'));
    $doc = "/**\n".implode('', array_map(fn ($z) => " * $z\n", $text)).($text ? " *\n" : '').implode("\n", $zeilen)."\n */\n";
    $s = str_replace($d[0], "\n".$doc.$d[2].($d[3] ?? '').'class ', $s);
    file_put_contents($f, $s);
}
