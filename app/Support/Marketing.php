<?php

namespace App\Support;

use App\Mail\NoticeMail;
use App\Models\Course;
use App\Models\DiscountCode;
use App\Models\MailOptOut;
use App\Models\Order;
use App\Models\Voucher;
use App\Models\WaitlistEntry;
use App\Models\XmasEntry;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;

/**
 * Automatische Mails für mehr Buchungen (Zeitplan in routes/console.php):
 *  – Gutschein-Erinnerung: nach X Tagen ungenutzt und vor Ablauf mit Restguthaben
 *  – Folgeangebot nach dem Kurs: persönlicher Code für den nächsten Kurs + Freunde-werben-Code
 *  – Dankeschön, wenn ein Freunde-Code genutzt und bezahlt wurde
 *  – Warteliste: Mail, sobald ein belegter Wunschtag wieder frei ist
 * Jede Mail hat einen Abbestell-Link (MailOptOut); wer abbestellt hat, bekommt nichts mehr.
 */
final class Marketing
{
    private static function cfg(string $key): mixed
    {
        return config('ulbrich.marketing.'.$key);
    }

    private static function site(string $path): string
    {
        return rtrim((string) config('app.url'), '/').$path;
    }

    private static function money(float $n): string
    {
        return number_format($n, 2, ',', '.').' €';
    }

    private static function firstName(?string $name): string
    {
        return trim((string) strtok((string) $name, ' ')) ?: '';
    }

    private static function send(string $email, ?string $name, NoticeMail $mail): bool
    {
        try {
            Mail::to($email, $name)->send($mail);

            return true;
        } catch (\Throwable $e) {
            report($e);

            return false;
        }
    }

    /* ---------------- Gutschein-Erinnerungen ---------------- */

    public static function voucherReminders(?Carbon $today = null): int
    {
        if (! self::cfg('voucher_reminders')) {
            return 0;
        }
        $today = Carbon::parse(($today ?? now('Europe/Berlin'))->format('Y-m-d'));
        $sent = 0;
        Voucher::query()->with(['order', 'course'])->where('status', 'bezahlt')->whereDate('valid_until', '>=', $today->toDateString())
            ->where(fn ($q) => $q->whereNull('reminder_sent_at')->orWhereNull('expiry_reminder_sent_at'))
            ->each(function (Voucher $v) use ($today, &$sent) {
                if ($v->remaining() <= 0) {
                    return;
                }
                $paid = $v->order?->paid_at ?? $v->created_at;
                $expirySoon = $v->valid_until->lte($today->copy()->addDays((int) self::cfg('voucher_expiry_days')));
                $kind = null;
                if ($expirySoon && ! $v->expiry_reminder_sent_at) {
                    $kind = 'ablauf';
                } elseif (! $v->reminder_sent_at && ! $expirySoon && $paid && $paid->lte($today->copy()->subDays((int) self::cfg('voucher_reminder_days')))
                    && ! $v->redemptions()->where('amount', '>', 0)->exists()) {
                    $kind = 'erinnerung';
                }
                if (! $kind) {
                    return;
                }
                // an die beschenkte Person, wenn wir ihre Adresse haben und ihr den Gutschein geschickt haben – sonst an die Käuferin/den Käufer
                $toRecipient = $v->recipient_email && $v->sent_to_recipient_at;
                $email = $toRecipient ? $v->recipient_email : $v->order?->email;
                $name = $toRecipient ? $v->recipient : $v->order?->name;
                $v->forceFill([$kind === 'ablauf' ? 'expiry_reminder_sent_at' : 'reminder_sent_at' => now()])->save();   // auch ohne Versand nur einmal
                if (! $email || MailOptOut::blocked($email)) {
                    return;
                }
                if (self::send($email, $name, self::voucherMail($v, $kind, $toRecipient, $name))) {
                    $sent++;
                }
            });

        return $sent;
    }

    private static function voucherMail(Voucher $v, string $kind, bool $toRecipient, ?string $name): NoticeMail
    {
        $first = self::firstName($toRecipient ? $v->recipient : $name);
        $what = $v->course?->name ?? 'Schmiedekurs nach Wahl';
        $rest = self::money($v->remaining());
        $until = $v->valid_until->locale('de')->isoFormat('D. MMMM YYYY');
        $free = collect(CourseCalendar::freeSaturdays(3))->map(fn ($d) => Carbon::parse($d)->locale('de')->isoFormat('dd., D. MMMM'))->implode(', ');
        $paras = $kind === 'ablauf'
            ? ["Dein Gutschein {$v->code} ({$what}) ist noch bis {$until} gültig – mit einem Guthaben von {$rest}.", 'Such dir einfach online einen freien Kurstag aus und trag den Code beim Buchen ein. Ist der Kurs teurer, zahlst du nur die Differenz; ein Rest bleibt auf dem Code.']
            : [($toRecipient ? 'du hast' : 'dein verschenkter Gutschein hat')." noch ein Guthaben von {$rest} für einen Tag an der Esse ({$what}, Code {$v->code}).", 'Die beliebten Samstage sind oft Wochen im Voraus belegt – am besten jetzt schon einen Wunschtag sichern. Den Code trägst du einfach beim Buchen ein.'];
        if ($free !== '') {
            $paras[] = 'Gerade noch frei, zum Beispiel: '.$free.'.';
        }

        return new NoticeMail(
            subjectLine: $kind === 'ablauf' ? "Dein Gutschein läuft am {$until} ab – jetzt Kurstag sichern" : 'Dein Schmiedetag wartet – Gutschein '.$v->code,
            kicker: 'Gutschein · Erinnerung',
            title: $kind === 'ablauf' ? 'Dein Gutschein läuft bald ab' : 'Dein Schmiedetag wartet',
            greeting: $first !== '' ? "Hallo {$first}," : 'Hallo,',
            paragraphs: $paras,
            cta: ['Kurstag aussuchen', self::site('/schmiedekurse/buchen/')],
            codeBox: ['code' => $v->code, 'label' => 'Dein Gutscheincode · Guthaben '.$rest],
            footnote: 'Du bekommst diese Erinnerung zu einem Gutschein der '.config('ulbrich.name').'.',
            unsubscribeUrl: MailOptOut::url($toRecipient ? $v->recipient_email : (string) $v->order?->email),
            kind: 'gutschein-'.$kind,
        );
    }

    /* ---------------- Folgeangebot nach dem Kurs + Freunde-werben ---------------- */

    /** Nächsthöherer online buchbarer Kurs (oder null beim teuersten). */
    public static function nextCourse(?Course $course): ?Course
    {
        if (! $course || ! $course->price_from) {
            return null;
        }

        return Course::query()->published()->whereNotNull('price_from')->where('price_from', '>', $course->price_from)
            ->orderBy('price_from')->orderBy('sort')->get()->first(fn (Course $c) => CourseCalendar::bookable($c));
    }

    public static function courseFollowups(?Carbon $today = null): int
    {
        if (! self::cfg('course_followup')) {
            return 0;
        }
        $today = Carbon::parse(($today ?? now('Europe/Berlin'))->format('Y-m-d'));
        $days = (int) self::cfg('followup_days');
        $sent = 0;
        Order::query()->with('course')->where('type', 'kurs')->whereNull('followup_sent_at')
            ->whereIn('status', ['bezahlt', 'bestaetigt', 'abgeschlossen'])->whereNotNull('course_start')
            ->where('created_at', '>=', $today->copy()->subYears(2))
            ->each(function (Order $o) use ($today, $days, &$sent) {
                $last = $o->courseLastDay();
                $due = $last ? Carbon::parse($last->format('Y-m-d'))->addDays($days) : null;
                if (! $due || $due->gt($today) || $due->lt($today->copy()->subDays(7))) {
                    return;   // noch nicht dran bzw. zu alt (holt eine Woche nach)
                }
                $o->forceFill(['followup_sent_at' => now()])->saveQuietly();
                if (MailOptOut::blocked($o->email)) {
                    return;
                }
                if (self::send($o->email, $o->name, self::followupMail($o))) {
                    $sent++;
                }
            });

        return $sent;
    }

    private static function code(string $prefix, int $percent, string $scope, ?string $email, ?int $maxUses, string $label, ?int $referrerOrderId = null): DiscountCode
    {
        return DiscountCode::create([
            'code' => DiscountCode::newCode($prefix), 'type' => 'percent', 'percent' => $percent, 'scope' => $scope,
            'email' => $email, 'max_uses' => $maxUses, 'uses' => 0, 'source' => 'automatisch', 'label' => $label,
            'valid_until' => now()->addMonths((int) self::cfg('code_valid_months'))->endOfDay(), 'referrer_order_id' => $referrerOrderId,
        ]);
    }

    private static function followupMail(Order $o): NoticeMail
    {
        $next = self::nextCourse($o->course);
        $pct = (int) self::cfg('followup_percent');
        $own = $pct > 0 ? self::code('WEITER', $pct, $next ? 'kurse' : 'alles', $o->email, 1, 'Folgeangebot nach '.$o->number) : null;
        $ref = (int) self::cfg('referral_percent') > 0
            ? self::code('FREUND', (int) self::cfg('referral_percent'), 'kurse', null, 20, 'Freunde-werben von '.$o->number, $o->id) : null;
        $until = $own?->valid_until?->locale('de')->isoFormat('D. MMMM YYYY') ?? $ref?->valid_until?->locale('de')->isoFormat('D. MMMM YYYY');
        $paras = ['wir hoffen, dein Messer aus dem '.($o->course?->name ?? 'Schmiedekurs').' ist schon fleißig im Einsatz!'];
        if ($next) {
            $paras[] = "Wenn dich das Schmieden gepackt hat: Der nächste Schritt ist der {$next->name} ({$next->duration_label})."
                .($own ? " Mit deinem persönlichen Code bekommst du {$pct} % auf deine nächste Kursbuchung – gültig bis {$until}." : '');
        } elseif ($own) {
            $paras[] = "Als Dankeschön bekommst du mit deinem persönlichen Code {$pct} % auf deinen nächsten Kurs oder ein Messer aus unserem Shop – gültig bis {$until}.";
        }
        if ($ref) {
            $paras[] = "Kennst du jemanden, dem das auch gefallen würde? Gib den Freunde-Code {$ref->code} weiter: Deine Freundinnen und Freunde bekommen {$ref->percent} % auf ihren Schmiedekurs"
                .((int) self::cfg('referral_reward_percent') > 0 ? ', und du bekommst für jede Buchung damit '.(int) self::cfg('referral_reward_percent').' % auf deinen nächsten Einkauf als Dankeschön.' : '.');
        }

        return new NoticeMail(
            subjectLine: $next ? 'Bereit für den nächsten Schritt? '.$next->name : 'Danke fürs Schmieden – ein kleines Dankeschön',
            kicker: 'Nach deinem Kurstag',
            title: $next ? 'Lust auf mehr?' : 'Danke fürs Schmieden',
            greeting: ($f = self::firstName($o->name)) !== '' ? "Hallo {$f}," : 'Hallo,',
            paragraphs: $paras,
            cta: [$next ? $next->name.' ansehen' : 'Kurse und Messer ansehen', self::site($next ? '/schmiedekurse/buchen/?kurs='.$next->slug : '/schmiedekurse/')],
            codeBox: $own ? ['code' => $own->code, 'label' => "Dein Code · {$pct} % Rabatt"] : null,
            footnote: 'Du bekommst diese E-Mail, weil du bei uns einen Schmiedekurs gebucht hast ('.$o->number.').',
            unsubscribeUrl: MailOptOut::url($o->email),
            kind: 'folgeangebot',
        );
    }

    /** Aus OrderPaid: Wurde mit einem Freunde-Code bezahlt, bekommt die werbende Person ein Dankeschön. */
    public static function rewardReferrer(Order $order): void
    {
        $pct = (int) self::cfg('referral_reward_percent');
        if (! $order->discount_code || $pct < 1) {
            return;
        }
        $code = DiscountCode::query()->where('code', $order->discount_code)->whereNotNull('referrer_order_id')->first();
        $referrer = $code?->referrer_order_id ? Order::find($code->referrer_order_id) : null;
        if (! $referrer || XmasEntry::emailKey($referrer->email) === XmasEntry::emailKey($order->email) || MailOptOut::blocked($referrer->email)) {
            return;   // keine Selbst-Empfehlung
        }
        $reward = self::code('DANKE', $pct, 'alles', $referrer->email, 1, 'Dankeschön für Empfehlung ('.$order->number.')');
        $code->forceFill(['reward_sent_at' => now()])->save();
        self::send($referrer->email, $referrer->name, new NoticeMail(
            subjectLine: 'Danke für deine Empfehlung – '.$pct.' % für dich',
            kicker: 'Freunde-werben',
            title: 'Danke für deine Empfehlung!',
            greeting: ($f = self::firstName($referrer->name)) !== '' ? "Hallo {$f}," : 'Hallo,',
            paragraphs: ['jemand hat mit deinem Freunde-Code einen Schmiedekurs bei uns gebucht. Vielen Dank, dass du uns weiterempfiehlst!',
                "Als Dankeschön bekommst du {$pct} % auf deinen nächsten Kurs oder ein Messer aus unserem Shop – gültig bis ".$reward->valid_until->locale('de')->isoFormat('D. MMMM YYYY').'.'],
            cta: ['Zu Kursen und Messern', self::site('/schmiedekurse/')],
            codeBox: ['code' => $reward->code, 'label' => "Dein Dankeschön · {$pct} % Rabatt"],
            footnote: 'Du bekommst diese E-Mail, weil dein Freunde-Code genutzt wurde.',
            unsubscribeUrl: MailOptOut::url($referrer->email),
            kind: 'empfehlung',
        ));
    }

    /* ---------------- Warteliste ---------------- */

    public static function waitlist(): int
    {
        $sent = 0;
        WaitlistEntry::query()->with('course')->whereNull('notified_at')->whereDate('date', '>=', CourseCalendar::first()->toDateString())
            ->each(function (WaitlistEntry $w) use (&$sent) {
                if (! $w->course || ! CourseCalendar::available($w->course, $w->date->copy()->startOfDay())) {
                    return;
                }
                $w->forceFill(['notified_at' => now()])->save();
                if (MailOptOut::blocked($w->email)) {
                    return;
                }
                $day = $w->date->locale('de')->isoFormat('dddd, D. MMMM YYYY');
                if (self::send($w->email, $w->name, new NoticeMail(
                    subjectLine: 'Dein Wunschtag ist frei: '.$w->course->name.' am '.$w->date->locale('de')->isoFormat('D. MMMM'),
                    kicker: 'Warteliste · Termin frei',
                    title: 'Dein Wunschtag ist wieder frei',
                    greeting: ($f = self::firstName($w->name)) !== '' ? "Hallo {$f}," : 'Hallo,',
                    paragraphs: ["gute Nachricht: Der {$w->course->name} am {$day} ist wieder buchbar.", 'Der Tag ist nicht für dich reserviert – wer zuerst bucht, bekommt ihn. Am besten gleich zugreifen.'],
                    cta: ['Jetzt buchen', self::site('/schmiedekurse/buchen/?kurs='.$w->course->slug)],
                    footnote: 'Du hattest dich für diesen Tag auf die Warteliste gesetzt. Wir schreiben dir dazu nur dieses eine Mal.',
                    unsubscribeUrl: MailOptOut::url($w->email),
                    kind: 'warteliste',
                ))) {
                    $sent++;
                }
            });

        return $sent;
    }
}
