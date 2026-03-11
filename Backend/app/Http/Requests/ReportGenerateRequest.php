<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReportGenerateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // use auth later if needed
    }

    public function rules(): array
    {
        return [
            'template' => 'required|in:program,project,donor_mapping',

            'scope' => 'required|in:all,project,program,donor',
            'project_id' => 'nullable|string',
            'program_id' => 'nullable|string',
            'donor_id' => 'nullable|string',

            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date',

            'sector' => 'nullable|string',
            'format' => 'required|in:summary,detailed',

            'sections' => 'nullable|array',
            'sections.resultsChain' => 'nullable|boolean',
            'sections.indicatorsTable' => 'nullable|boolean',
            'sections.dataEntries' => 'nullable|boolean',
            'sections.progressSummary' => 'nullable|boolean',
        ];
    }
}