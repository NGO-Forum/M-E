<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreActivityRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'program_id' => 'required|exists:programs,id',
            'project_id' => 'required|exists:projects,id',
            'projectGoal' => 'required|string',
            'start' => 'required|date',
            'end' => 'required|date|after_or_equal:start',
            'component' => 'required|string',

            'donors' => 'array',
            'donors.*.code' => 'required|string',
            'donors.*.amount' => 'required|numeric',

            'targets' => 'array',
            'targets.*.description' => 'required|string',

            'yearlyTargets' => 'array',
            'yearlyTargets.*.year' => 'required|integer',
            'yearlyTargets.*.target' => 'required|numeric',
        ];
    }
}
