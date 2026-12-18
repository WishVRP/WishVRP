<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/**
 * Gestaltete Hinweis-Mail im Look der Status-Mails (Gutschein-Erinnerung, Folgeangebot, Warteliste, Empfehlungs-Dank).
 *
 * @param  array<int, string>  $paragraphs
 * @param  array{0: string, 1: string}|null  $cta  [Beschriftung, URL]
 * @param  array{code: string, label: string}|null  $codeBox
 */
class NoticeMail extends Mailable
{
    use Queueable;

    public function __construct(
        public string $subjectLine,
        public string $kicker,
        public string $title,
        public string $greeting,
        public array $paragraphs,
        public ?array $cta = null,
        public ?array $codeBox = null,
        public ?string $footnote = null,
        public ?string $unsubscribeUrl = null,
        public string $kind = 'hinweis',
        public array $files = [],   // [['data' => string, 'name' => string, 'mime' => string]]
    ) {}

    public function attachments(): array
    {
        return array_map(fn (array $f) => \Illuminate\Mail\Mailables\Attachment::fromData(fn () => $f['data'], $f['name'])->withMime($f['mime'] ?? 'application/pdf'), $this->files);
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->subjectLine, replyTo: [config('ulbrich.email')]);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.notice', text: 'emails.notice-text', with: ['c' => config('ulbrich')]);
    }

    public function headers(): \Illuminate\Mail\Mailables\Headers
    {
        return new \Illuminate\Mail\Mailables\Headers(text: $this->unsubscribeUrl ? ['List-Unsubscribe' => '<'.$this->unsubscribeUrl.'>'] : []);
    }
}
