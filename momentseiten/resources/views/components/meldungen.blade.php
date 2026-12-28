@if (session('ok'))<p class="meldung" role="status">{{ session('ok') }}</p>@endif
@if ($errors->any())<div class="meldung schlecht" role="alert">@if ($errors->count() === 1){{ $errors->first() }}@else<p>Bitte prüfen Sie diese Angaben:</p><ul>@foreach ($errors->unique() as $e)<li>{{ $e }}</li>@endforeach</ul>@endif</div>@endif
