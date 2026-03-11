<?php

namespace App\Http\Controllers;

use App\Models\ProgressReport;
use App\Models\Activity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Log;
use App\Mail\ReportSubmittedMail;

class ProgressReportController extends Controller
{
    /* ===========================
       LIST
    ============================ */
    public function index()
    {
        return ProgressReport::with([
            'activity',
            'user',
            'donors',
            'achievements',
            'attendance',
            'files'
        ])->latest()->get();
    }

    /* ===========================
       STORE
    ============================ */
    public function store(Request $request)
    {
        $request->validate([
            'report_type' => 'required|in:project,event',
            'report_date' => 'nullable|date',
            'files.*'     => 'nullable|file|max:51200',
        ]);

        return DB::transaction(function () use ($request) {

            $report = ProgressReport::create([
                'activity_id' => $request->activity_id,
                'user_id'     => Auth::id(),
                'report_type' => $request->report_type,
                'report_date' => $request->report_date,
                'status'      => $request->status,
                'event_name'  => $request->event_name,
                'program'     => $request->program,
                'organizer'   => $request->organizer,
                'notes'       => $request->notes,
                'when'       => $request->when,
                'where'       => $request->where,
                'challenges'  => $request->challenges,
                'lessons'     => $request->lessons,
                'solution'    => $request->solution,
                'media_url'   => $request->media_url,
            ]);

            /* ===========================
           DECODE JSON STRINGS
        ============================ */
            $donors       = json_decode($request->donors, true) ?? [];
            $achievements = json_decode($request->achievements, true) ?? [];
            $attendance   = json_decode($request->attendance, true);

            /* ===========================
           DONORS
        ============================ */
            foreach ($donors as $d) {
                $report->donors()->create([
                    'donor_code' => $d['code'] ?? null,
                    'remarks'    => $d['remarks'] ?? null,
                ]);
            }

            /* ===========================
           ACHIEVEMENTS
        ============================ */
            foreach ($achievements as $ach) {
                $report->achievements()->create([
                    'year'        => $ach['year'] ?? null,
                    'description' => $ach['description'] ?? null,
                ]);
            }

            /* ===========================
           ATTENDANCE
        ============================ */
            if ($attendance) {
                $report->attendance()->create([
                    'male'   => $attendance['gender']['male'] ?? 0,
                    'female' => $attendance['gender']['female'] ?? 0,
                    'other'  => $attendance['gender']['other'] ?? 0,

                    'lgbtqia'         => $attendance['vulnerability']['community']['lgbtqia'] ?? 0,
                    'indigenous'      => $attendance['vulnerability']['community']['indigenous'] ?? 0,
                    'pwd'             => $attendance['vulnerability']['community']['pwd'] ?? 0,
                    'monks'           => $attendance['vulnerability']['community']['monks'] ?? 0,
                    'youth'           => $attendance['vulnerability']['community']['youth'] ?? 0,
                    'community_other' => $attendance['vulnerability']['community']['other'] ?? 0,

                    'organizations'        => $attendance['vulnerability']['institutional']['organizations'] ?? 0,
                    'ministries'           => $attendance['vulnerability']['institutional']['ministries'] ?? 0,
                    'communities'          => $attendance['vulnerability']['institutional']['communities'] ?? 0,
                    'governments'          => $attendance['vulnerability']['institutional']['governments'] ?? 0,
                    'institutional_other'  => $attendance['vulnerability']['institutional']['other'] ?? 0,
                ]);
            }

            /* ===========================
           FILES
        ============================ */
            foreach ($request->file('files', []) as $file) {
                $path = $file->store('progress', 'public');

                $report->files()->create([
                    'file_path' => $path,
                    'type' => str_contains($file->getMimeType(), 'image') ? 'image' : 'document',
                ]);
            }

            /* =====================================================
            🔔 SEND EMAIL (CONTROLLED BY SETTINGS)
            ====================================================== */

            try {
                NotificationService::sendIfEnabled($report);
            } catch (\Exception $e) {
                Log::error("Email failed: " . $e->getMessage());
            }

            return response()->json(
                $report->load(['donors', 'achievements', 'attendance', 'files']),
                201
            );
        });
    }


    /* ===========================
       SHOW
    ============================ */
    public function show(ProgressReport $progressReport)
    {
        return $progressReport->load([
            'activity',
            'user',
            'donors',
            'achievements',
            'attendance',
            'files'
        ]);
    }

    /* ===========================
       UPDATE
    ============================ */
    public function update(Request $request, ProgressReport $progressReport)
    {
        $this->authorize('update', $progressReport);

        $request->validate([
            'report_type' => 'required|in:project,event',
            'report_date' => 'nullable|date',
            'files.*'     => 'nullable|file|max:51200',
        ]);

        return DB::transaction(function () use ($request, $progressReport) {

            $progressReport->update([
                'activity_id' => $request->activity_id,
                'report_type' => $request->report_type,
                'report_date' => $request->report_date,
                'status'      => $request->status,
                'event_name'  => $request->event_name,
                'program'     => $request->program,
                'organizer'   => $request->organizer,
                'notes'       => $request->notes,
                'when'       => $request->when,
                'where'       => $request->where,
                'challenges'  => $request->challenges,
                'lessons'     => $request->lessons,
                'solution'    => $request->solution,
                'media_url'   => $request->media_url,
            ]);

            /* RESET */
            $progressReport->donors()->delete();
            $progressReport->achievements()->delete();
            $progressReport->attendance()?->delete();

            /* DECODE JSON */
            $donors = json_decode($request->donors, true) ?? [];
            $achievements = json_decode($request->achievements, true) ?? [];
            $attendance = json_decode($request->attendance, true);

            /* DONORS */
            foreach ($donors as $d) {
                $progressReport->donors()->create([
                    'donor_code' => $d['code'] ?? null,
                    'remarks'    => $d['remarks'] ?? null,
                ]);
            }

            /* ACHIEVEMENTS */
            foreach ($achievements as $ach) {
                $progressReport->achievements()->create([
                    'year'        => $ach['year'] ?? null,
                    'description' => $ach['description'] ?? null,
                ]);
            }

            /* ATTENDANCE */
            if ($attendance) {
                $progressReport->attendance()->create([
                    'male'   => $attendance['gender']['male'] ?? 0,
                    'female' => $attendance['gender']['female'] ?? 0,
                    'other'  => $attendance['gender']['other'] ?? 0,

                    'lgbtqia'         => $attendance['vulnerability']['community']['lgbtqia'] ?? 0,
                    'indigenous'      => $attendance['vulnerability']['community']['indigenous'] ?? 0,
                    'pwd'             => $attendance['vulnerability']['community']['pwd'] ?? 0,
                    'monks'           => $attendance['vulnerability']['community']['monks'] ?? 0,
                    'youth'           => $attendance['vulnerability']['community']['youth'] ?? 0,
                    'community_other' => $attendance['vulnerability']['community']['other'] ?? 0,

                    'organizations'        => $attendance['vulnerability']['institutional']['organizations'] ?? 0,
                    'ministries'           => $attendance['vulnerability']['institutional']['ministries'] ?? 0,
                    'communities'          => $attendance['vulnerability']['institutional']['communities'] ?? 0,
                    'governments'          => $attendance['vulnerability']['institutional']['governments'] ?? 0,
                    'institutional_other'  => $attendance['vulnerability']['institutional']['other'] ?? 0,
                ]);
            }

            // ✅ Add new files on update (keep old)
            foreach ($request->file('files', []) as $file) {
                $path = $file->store('progress', 'public');

                $progressReport->files()->create([
                    'file_path' => $path,
                    'type' => str_contains($file->getMimeType(), 'image') ? 'image' : 'document',
                ]);
            }

            return response()->json(['message' => 'Updated']);
        });
    }

    /* ===========================
       DELETE
    ============================ */
    public function destroy(ProgressReport $progressReport)
    {
        $this->authorize('delete', $progressReport);
        $progressReport->delete();

        return response()->json(['message' => 'Deleted']);
    }
}
