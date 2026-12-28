@props(['name', 'label', 'type' => 'text', 'hilfe' => null, 'wert' => null])
@php($id = 'f-'.Str::slug($name)) @php($err = $errors->first(str_replace(['[', ']'], ['.', ''], $name)))
<div class="feld"><label for="{{ $id }}">{{ $label }}</label>
@if ($type === 'textarea')<textarea id="{{ $id }}" name="{{ $name }}" @if ($err) aria-invalid="true" aria-describedby="{{ $id }}-e" @endif {{ $attributes }}>{{ old($name, $wert) }}</textarea>
@elseif ($type === 'select')<select id="{{ $id }}" name="{{ $name }}" {{ $attributes }}>{{ $slot }}</select>
@else<input id="{{ $id }}" name="{{ $name }}" type="{{ $type }}" @unless ($type === 'password') value="{{ old($name, $wert) }}" @endunless @if ($err) aria-invalid="true" aria-describedby="{{ $id }}-e" @endif {{ $attributes }}>@endif
@if ($hilfe)<small>{{ $hilfe }}</small>@endif @if ($err)<span class="fehler" id="{{ $id }}-e">{{ $err }}</span>@endif</div>
