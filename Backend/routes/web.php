<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;

Route::get('/reset-password', function (Request $request) {
    $query = http_build_query($request->query());

    return redirect()->away(
        'http://localhost:5173/reset-password' . ($query ? "?$query" : '')
    );
})->name('password.reset');
