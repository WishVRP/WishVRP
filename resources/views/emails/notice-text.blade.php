{{ $title }}

{{ $greeting }}

@foreach ($paragraphs as $para)
{{ $para }}

@endforeach
@if ($codeBox)
{{ $codeBox['label'] }}: {{ $codeBox['code'] }}

@endif
@if ($cta)
{{ $cta[0] }}: {{ $cta[1] }}

@endif
Fragen? Antworte einfach auf diese E-Mail oder ruf an: {{ $c['phone']['display'] }}.

Herzliche Grüße aus der Werkstatt
{{ $c['owner'] }}
{{ $c['name'] }}
@if ($footnote)

{{ $footnote }}
@endif
@if ($unsubscribeUrl)
Keine solchen E-Mails mehr: {{ $unsubscribeUrl }}
@endif
