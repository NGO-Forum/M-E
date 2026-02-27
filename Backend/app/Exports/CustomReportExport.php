<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;

class CustomReportExport implements FromArray, WithHeadings
{
    public function __construct(private array $data) {}

    public function headings(): array
    {
        $first = $this->data['rows'][0] ?? [];
        return array_keys($first);
    }

    public function array(): array
    {
        $rows = $this->data['rows'] ?? [];
        $headings = $this->headings();

        return array_map(function ($r) use ($headings) {
            return array_map(fn($h) => $r[$h] ?? '', $headings);
        }, $rows);
    }
}