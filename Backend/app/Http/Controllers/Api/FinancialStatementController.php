<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinancialStatement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

use PhpOffice\PhpSpreadsheet\IOFactory as ExcelIOFactory;
use PhpOffice\PhpWord\IOFactory as WordIOFactory;

use PhpOffice\PhpWord\Element\Text;
use PhpOffice\PhpWord\Element\TextRun;
use PhpOffice\PhpWord\Element\Table;

use Smalot\PdfParser\Parser as PdfParser;

class FinancialStatementController extends Controller
{
    // ✅ GET ALL
    public function index()
    {
        return FinancialStatement::latest()->get();
    }

    // ✅ STORE (UPLOAD FILE)
    public function store(Request $request)
    {
        $request->validate([
            'attachment'     => 'required|file|mimes:pdf,doc,docx,xls,xlsx|max:10240',
            'original_name'  => 'nullable|string|max:255',
        ]);

        $file = $request->file('attachment');

        $path = $file->store('financial', 'public');

        return FinancialStatement::create([
            'attachment'     => $path,
            'original_name'  => $request->input('original_name') ?? $file->getClientOriginalName(),
        ]);
    }

    // ✅ SHOW SINGLE
    public function show($id)
    {
        return FinancialStatement::findOrFail($id);
    }

    // ✅ UPDATE (REPLACE FILE)
    public function update(Request $request, $id)
    {
        $financial = FinancialStatement::findOrFail($id);

        $request->validate([
            'attachment'     => 'required|file|mimes:pdf,doc,docx,xls,xlsx|max:10240',
            'original_name'  => 'nullable|string|max:255',
        ]);

        // Delete old file
        if ($financial->attachment) {
            Storage::disk('public')->delete($financial->attachment);
        }

        $file = $request->file('attachment');
        $path = $file->store('financial', 'public');

        $financial->update([
            'attachment'     => $path,
            'original_name'  => $request->input('original_name') ?? $file->getClientOriginalName(),
        ]);

        return $financial;
    }

    // ✅ DELETE
    public function destroy($id)
    {
        $financial = FinancialStatement::findOrFail($id);

        if ($financial->attachment) {
            Storage::disk('public')->delete($financial->attachment);
        }

        $financial->delete();

        return response()->json([
            'message' => 'Deleted successfully'
        ]);
    }

    // ✅ PREVIEW (PDF / DOCX / XLSX)
    public function preview($id)
    {
        $item = FinancialStatement::findOrFail($id);

        if (!$item->attachment) {
            return response()->json(['message' => 'No attachment found.'], 404);
        }

        $fullPath = storage_path('app/public/' . $item->attachment);

        if (!file_exists($fullPath)) {
            return response()->json(['message' => 'File not found on server.'], 404);
        }

        $ext  = strtolower(pathinfo($fullPath, PATHINFO_EXTENSION));
        $name = $item->original_name ?? basename($item->attachment);

        try {
            // =========================
            // EXCEL: xls / xlsx
            // =========================
            if (in_array($ext, ['xls', 'xlsx'])) {
                $spreadsheet = ExcelIOFactory::load($fullPath);

                $sheets = [];
                foreach ($spreadsheet->getAllSheets() as $sheet) {
                    $rowsAssoc = $sheet->toArray(null, true, true, true); // A,B,C...
                    $rows = array_map(fn($r) => array_values($r), $rowsAssoc);

                    // limit rows to avoid huge payload
                    $rows = array_slice($rows, 0, 300);

                    $sheets[] = [
                        'title' => $sheet->getTitle(),
                        'rows'  => $rows,
                    ];
                }

                return response()->json([
                    'type'   => 'excel',
                    'name'   => $name,
                    'ext'    => $ext,
                    'sheets' => $sheets,
                ]);
            }

            // =========================
            // WORD: docx
            // =========================
            if ($ext === 'docx') {
                $phpWord = WordIOFactory::load($fullPath);
                $text = '';

                foreach ($phpWord->getSections() as $section) {
                    foreach ($section->getElements() as $element) {

                        // Simple text
                        if ($element instanceof Text) {
                            $text .= $element->getText() . "\n";
                        }

                        // TextRun (multiple texts)
                        elseif ($element instanceof TextRun) {
                            foreach ($element->getElements() as $child) {
                                if ($child instanceof Text) {
                                    $text .= $child->getText();
                                }
                            }
                            $text .= "\n";
                        }

                        // Table text (common in reports)
                        elseif ($element instanceof Table) {
                            foreach ($element->getRows() as $row) {
                                foreach ($row->getCells() as $cell) {
                                    foreach ($cell->getElements() as $cellEl) {

                                        if ($cellEl instanceof Text) {
                                            $text .= $cellEl->getText() . " ";
                                        } elseif ($cellEl instanceof TextRun) {
                                            foreach ($cellEl->getElements() as $child) {
                                                if ($child instanceof Text) {
                                                    $text .= $child->getText() . " ";
                                                }
                                            }
                                        }
                                    }
                                    $text .= " | ";
                                }
                                $text .= "\n";
                            }
                        }
                    }
                }

                $text = trim($text);

                return response()->json([
                    'type' => 'text',
                    'name' => $name,
                    'ext'  => $ext,
                    'text' => $text !== '' ? $text : '(No text found)',
                ]);
            }

            // =========================
            // PDF
            // =========================
            if ($ext === 'pdf') {
                $parser = new PdfParser();
                $pdf = $parser->parseFile($fullPath);
                $text = trim($pdf->getText());

                return response()->json([
                    'type' => 'text',
                    'name' => $name,
                    'ext'  => $ext,
                    'text' => $text !== '' ? $text : '(No text found — maybe scanned PDF)',
                ]);
            }

            // =========================
            // DOC (old Word) - fallback
            // =========================
            if ($ext === 'doc') {
                return response()->json([
                    'type'     => 'unsupported',
                    'name'     => $name,
                    'ext'      => $ext,
                    'message'  => 'Preview for .doc is not supported. Please upload .docx instead.',
                    'file_url' => asset('storage/' . $item->attachment),
                ], 422);
            }

            // Anything else
            return response()->json([
                'type'     => 'unsupported',
                'name'     => $name,
                'ext'      => $ext,
                'message'  => "Preview not supported for .$ext",
                'file_url' => asset('storage/' . $item->attachment),
            ], 422);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Preview failed: ' . $e->getMessage(),
            ], 500);
        }
    }
}
