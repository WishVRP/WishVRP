<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [\App\Http\Middleware\TrailingSlash::class, \App\Http\Middleware\SecurityHeaders::class], replace: [\Illuminate\Session\Middleware\StartSession::class => \App\Http\Middleware\SitzungStarten::class]);
        $middleware->alias(['visitor' => \App\Http\Middleware\ResolveVisitor::class]);
        $middleware->validateCsrfTokens(except: ['webhooks/*']);
        $middleware->redirectGuestsTo('/anmelden');
        $middleware->redirectUsersTo('/konto');
        if ($proxies = env('TRUSTED_PROXIES')) {
            $middleware->trustProxies(at: explode(',', $proxies));
        }
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->expectsJson(),
        );
        // Fachliche Hinweise (Kontingent voll, Spiel beendet …) verständlich zurückgeben
        $exceptions->dontReport(\DomainException::class);
        $exceptions->render(fn (\DomainException $e, Request $r) => $r->expectsJson()
            ? response()->json(['message' => $e->getMessage()], 422)
            : back()->withInput()->withErrors(['hinweis' => $e->getMessage()]));
    })->create();
