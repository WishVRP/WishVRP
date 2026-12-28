<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ServiceMail extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $subject, public array $lines, public ?string $action = null, public ?string $url = null)
    {
        $this->afterCommit();
    }

    public function via(): array { return ['mail']; }

    public function toMail(): MailMessage
    {
        $m = (new MailMessage)->subject($this->subject.' · Momentseiten')->greeting('Guten Tag,');
        foreach ($this->lines as $l) {
            $m->line($l);
        }

        return ($this->action ? $m->action($this->action, $this->url) : $m)->salutation('Momentseiten – Für Momente, die bleiben.');
    }
}
