<x-app titel="Anmelden"><h1>Anmelden</h1><x-meldungen />
@if (session('entwuerfe'))<p class="meldung neutral">Ihr Entwurf wird beim Anmelden in Ihr Konto übernommen.</p>@endif
<form method="post">@csrf<x-feld name="email" label="E-Mail" type="email" required autocomplete="username" /><x-feld name="password" label="Passwort" type="password" required autocomplete="current-password" />
<label class="wahl"><input type="checkbox" name="remember" value="1"><span>Auf diesem Gerät angemeldet bleiben</span></label><p class="taten"><button class="knopf">Anmelden</button><a href="/passwort-vergessen">Passwort vergessen</a></p></form>
<p>Noch kein Konto? <a href="/registrieren">Konto anlegen</a></p></x-app>
