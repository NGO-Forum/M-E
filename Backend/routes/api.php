<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ActivityController;
use App\Http\Controllers\ProgramController;
use App\Http\Controllers\ProgressReportController;
use App\Http\Controllers\ImpactReportController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\ReportsController;


Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/programs', [ProgramController::class, 'index']);
    Route::get('/donors', [ProgramController::class, 'donors']);

    Route::get('/projects/{projectCode}/indicators', [ProjectController::class, 'indicators']);

    Route::get('/indicators/{year}', [ActivityController::class, 'indicators']);
    Route::get('/indicators-years', [ActivityController::class, 'getYears']);

    Route::get('/reports/beneficiaries', [ReportsController::class, 'beneficiaries']);

    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::get('/users/{user}', [UserController::class, 'show']);
    Route::put('/users/{user}', [UserController::class, 'update']);
    Route::delete('/users/{user}', [UserController::class, 'destroy']);

    Route::apiResource('projects', ProjectController::class);

    Route::apiResource('activities', ActivityController::class);

    Route::apiResource('progress-reports', ProgressReportController::class);

    Route::apiResource('impact-reports', ImpactReportController::class);

    Route::apiResource('settings', SettingsController::class);
});
