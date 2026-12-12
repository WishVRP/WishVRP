<?php

namespace App\Filament\Resources\Vouchers;

use App\Filament\Resources\Orders\OrderResource;
use App\Filament\Resources\Vouchers\Pages\ListVouchers;
use App\Models\Voucher;
use BackedEnum;
use App\Support\VoucherLedger;
use Filament\Actions\Action;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

/** Gutscheine: Code, Wert, Restguthaben, Status, Kauf und jede Einlösung (online oder vor Ort) mit Zeitpunkt. */
class VoucherResource extends Resource
{
    protected static ?string $model = Voucher::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedGift;

    protected static ?string $navigationLabel = 'Gutscheine';

    protected static ?string $modelLabel = 'Gutschein';

    protected static ?string $pluralModelLabel = 'Gutscheine';

    protected static ?int $navigationSort = 4;

    public static function canCreate(): bool
    {
        return false;   // entstehen durch Kauf (online oder als Vorgang „Gutschein“)
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('code')->label('Code')->searchable()->copyable()->weight('bold'),
                TextColumn::make('course.name')->label('Kurs')->placeholder('Kurs nach Wahl (Wunschbetrag)')->description(fn (Voucher $r) => ($r->isFreeChoice() ? 'Wertgutschein' : $r->persons.' '.($r->persons === 1 ? 'Person' : 'Personen')).($r->recipient ? ' · für '.$r->recipient : '')),
                TextColumn::make('value')->label('Wert')->money('EUR', locale: 'de')->sortable(),
                TextColumn::make('balance')->label('Restguthaben')->state(fn (Voucher $r) => $r->remaining())->money('EUR', locale: 'de')->sortable()
                    ->weight('bold')->color(fn (Voucher $r) => $r->remaining() > 0 ? 'success' : 'gray'),
                TextColumn::make('status')->label('Status')->badge()->formatStateUsing(fn ($state) => Voucher::STATUSES[$state] ?? $state)
                    ->color(fn ($state) => ['bezahlt' => 'success', 'eingeloest' => 'gray', 'storniert' => 'danger'][$state] ?? 'warning'),
                TextColumn::make('valid_until')->label('Gültig bis')->date('d.m.Y')->sortable(),
                TextColumn::make('recipient_email')->label('An Beschenkte')->placeholder('–')->toggleable()
                    ->description(fn (Voucher $r) => $r->recipient_email ? ($r->sent_to_recipient_at ? 'gesendet '.$r->sent_to_recipient_at->format('d.m.Y') : 'geplant '.($r->send_on?->format('d.m.Y') ?? 'nach Zahlung')) : null),
                TextColumn::make('order.number')->label('Gekauft')->url(fn (Voucher $r) => $r->order_id ? OrderResource::getUrl('edit', ['record' => $r->order_id]) : null),
                TextColumn::make('redeemed_at')->label('Zuletzt eingelöst')->dateTime('d.m.Y H:i')->placeholder('–')->sortable()->toggleable(),
            ])
            ->filters([SelectFilter::make('status')->options(Voucher::STATUSES)])
            ->recordActions([
                Action::make('pdf')->label('PDF')->icon(Heroicon::OutlinedPrinter)->color('gray')
                    ->action(fn (Voucher $r) => response()->streamDownload(fn () => print(\App\Mail\VoucherMail::pdf($r)), 'Gutschein-'.$r->code.'.pdf', ['Content-Type' => 'application/pdf'])),
                Action::make('erneut')->label('Erneut senden')->icon(Heroicon::OutlinedEnvelope)->color('gray')
                    ->visible(fn (Voucher $r) => $r->status === 'bezahlt' && $r->order?->email)
                    ->requiresConfirmation()->modalDescription('Schickt den Gutschein als PDF noch einmal an die Käuferin bzw. den Käufer.')
                    ->action(function (Voucher $r) {
                        \Illuminate\Support\Facades\Mail::to($r->order->email, $r->order->name)->send(new \App\Mail\VoucherMail($r, 'buyer'));
                        \Filament\Notifications\Notification::make()->title('Gutschein gesendet an '.$r->order->email)->success()->send();
                    }),
                Action::make('einloesen')->label('Betrag einlösen')->icon(Heroicon::OutlinedMinusCircle)->color('success')
                    ->visible(fn (Voucher $r) => $r->status === 'bezahlt' && $r->remaining() > 0)
                    ->modalHeading(fn (Voucher $r) => $r->code.' einlösen')
                    ->modalDescription(fn (Voucher $r) => 'Restguthaben: '.number_format($r->remaining(), 2, ',', '.').' €. Zum Beispiel beim Kauf vor Ort in der Manufaktur oder bei einer telefonischen Buchung. Der Rest bleibt auf dem Code.')
                    ->schema([
                        TextInput::make('amount')->label('Betrag in €')->numeric()->required()->minValue(0.01)
                            ->maxValue(fn (Voucher $r) => $r->remaining())->step(0.01)->default(fn (Voucher $r) => $r->remaining()),
                        TextInput::make('note')->label('Wofür? (z. B. Damast-Kochmesser, vor Ort)')->maxLength(200),
                    ])
                    ->action(function (Voucher $r, array $data) {
                        try {
                            VoucherLedger::redeemManually($r, (float) $data['amount'], $data['note'] ?? null, auth()->id());
                        } catch (\InvalidArgumentException $e) {
                            Notification::make()->title($e->getMessage())->danger()->send();

                            return;
                        }
                        Notification::make()->title(number_format((float) $data['amount'], 2, ',', '.').' € eingelöst')
                            ->body('Restguthaben: '.number_format($r->remaining(), 2, ',', '.').' €')->success()->send();
                    }),
                Action::make('verlauf')->label('Verlauf')->icon(Heroicon::OutlinedClock)->color('gray')
                    ->modalHeading(fn (Voucher $r) => 'Verlauf '.$r->code)
                    ->modalContent(fn (Voucher $r) => view('filament.voucher-history', ['v' => $r->load('redemptions.order', 'redemptions.user')]))
                    ->modalSubmitAction(false)->modalCancelActionLabel('Schließen'),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ListVouchers::route('/')];
    }
}
