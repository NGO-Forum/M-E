<?php

namespace App\Http\Controllers;

use App\Models\Program;
use Illuminate\Support\Facades\DB;

class ProgramController extends Controller
{
    public function index()
    {
        return Program::select('id', 'name')
            ->orderBy('name')
            ->get();
    }

    public function donors()
    {

        $donors = DB::table('progress_donors')
            ->select('donor_code')
            ->distinct()
            ->orderBy('donor_code')
            ->get();

        return response()->json($donors);
    }
}
