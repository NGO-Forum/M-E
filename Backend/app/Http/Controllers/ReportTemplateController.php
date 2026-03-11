<?php

namespace App\Http\Controllers;

use App\Models\ReportTemplate;

class ReportTemplateController extends Controller
{
    public function index()
    {
        return ReportTemplate::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id','code','name']);
    }
}