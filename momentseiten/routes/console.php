<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('momentseiten:pflege')->hourly()->withoutOverlapping();
Schedule::command('momentseiten:gesundheit --melden')->everyTenMinutes();
Schedule::command('queue:prune-failed --hours=720')->daily();
