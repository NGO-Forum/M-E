<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateActivityRequest extends FormRequest
{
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

            'donors' => 'required|array|min:1',
            'donors.*.code' => 'required',
            'donors.*.amount' => 'required|numeric',

            'targets' => 'required|array|min:1',
            'targets.*.description' => 'required',

            'yearlyTargets' => 'required|array|min:1',
            'yearlyTargets.*.year' => 'required|integer',
            'yearlyTargets.*.target' => 'required',
        ];
    }
}
