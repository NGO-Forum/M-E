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
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\FinancialStatementController;
use App\Http\Controllers\ReportTemplateController;
use App\Http\Controllers\ReportCustomController;
use App\Http\Controllers\ReportFrameworkController;


Route::middleware('auth:sanctum')->group(function () {
    Route::get('/report-templates', [ReportTemplateController::class, 'index']);

    Route::post('/reports/custom/generate', [ReportCustomController::class, 'generate']);
    Route::get('/reports/{report}', [ReportCustomController::class, 'show']);
    Route::put('/reports/{report}', [ReportCustomController::class, 'update']);

    Route::get('/reports/{report}/export/pdf', [ReportCustomController::class, 'exportPdf']);
    Route::get('/reports/{report}/export/word', [ReportCustomController::class, 'exportWord']);

    // Add these inside your protected/auth middleware group:
    Route::post('/reports/framework/generate', [ReportFrameworkController::class, 'generate']);
    Route::post('/reports/framework/export/excel', [ReportFrameworkController::class, 'exportExcel']);
});

Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/programs', [ProgramController::class, 'index']);
    Route::get('/donors', [ProgramController::class, 'donors']);

    Route::get('/dashboard/me', [DashboardController::class, 'me']);
    Route::get('/dashboard/strategic', [DashboardController::class, 'strategic']);
    Route::get('/dashboard/years', [DashboardController::class, 'years']);

    Route::get('/projects/{projectCode}/indicators', [ProjectController::class, 'indicators']);

    Route::get('/indicators/{year}', [ActivityController::class, 'indicators']);
    Route::get('/indicators-years', [ActivityController::class, 'getYears']);
    Route::get('/projects/years', [ProjectController::class, 'years']);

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

    Route::apiResource('financial-statements', FinancialStatementController::class);
    Route::get('/financial-statements/{id}/preview', [FinancialStatementController::class, 'preview']);
});
