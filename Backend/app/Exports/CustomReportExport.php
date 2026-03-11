<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;

class CustomReportExport implements FromArray, WithHeadings, ShouldAutoSize
{
    private array $data;

    public function __construct(array $data)
    {
        $this->data = $data;
    }

    public function headings(): array
    {
        $first = $this->data['rows'][0] ?? [];
        return array_keys($first);
    }

    public function array(): array
    {
        $rows = $this->data['rows'] ?? [];
        if (empty($rows)) return [];

        // convert associative rows -> indexed rows matching headings
        $headers = array_keys($rows[0]);
        return array_map(function ($r) use ($headers) {
            return array_map(fn($h) => $r[$h] ?? '', $headers);
        }, $rows);
    }
}