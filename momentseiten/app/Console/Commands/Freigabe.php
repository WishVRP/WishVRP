<?php

namespace App\Console\Commands;

use App\Support\LaunchGate;
use Illuminate\Console\Command;

class Freigabe extends Command
{
    protected $signature = 'momentseiten:freigabe';

    protected $description = 'Zeigt, was vor dem Livestart noch fehlt';

    public function handle(): int
    {
        $o = LaunchGate::open();
        $o ? $this->warn(count($o).' offene Punkte – Liveverkauf gesperrt:') : $this->info('Keine offenen Punkte. Liveverkauf ist möglich.');
        array_map(fn ($x) => $this->line(' · '.$x), $o);

        return $o ? 1 : 0;
    }
}
