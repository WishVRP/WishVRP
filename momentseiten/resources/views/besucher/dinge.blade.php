<x-gast titel="Dinge, die erzählen" breit :nav="false">
<x-slot:kopf><p class="zurueck"><a href="{{ $project->siteUrl() }}">{{ $project->title }}</a></p></x-slot:kopf>
@if ($dinge->isEmpty())<p class="nochleer">Hier erzählen bald Gegenstände ihre Geschichte.</p>@else @include('besucher.dingliste')@endif
</x-gast>
