<?php

namespace App\Http\Controllers;

use App\Models\SystemSetting;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    /* =========================
       LIST ALL SETTINGS
    ========================== */
    public function index()
    {
        return response()->json(
            SystemSetting::latest()->get()
        );
    }

    /* =========================
       CREATE NEW SETTINGS
    ========================== */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'email_notifications' => 'required|boolean',
            'submission_reminders' => 'required|boolean',
            'password_expiry' => 'required|integer|min:0',
            'session_timeout' => 'required|integer|min:1',
        ]);

        $settings = SystemSetting::create($validated);

        return response()->json([
            'message' => 'Settings created successfully',
            'data' => $settings
        ], 201);
    }

    /* =========================
       SHOW SINGLE SETTINGS
    ========================== */
    public function show(SystemSetting $setting)
    {
        return response()->json($setting);
    }

    /* =========================
       UPDATE SETTINGS
    ========================== */
    public function update(Request $request, SystemSetting $setting)
    {
        $validated = $request->validate([
            'email_notifications' => 'sometimes|boolean',
            'submission_reminders' => 'sometimes|boolean',
            'password_expiry' => 'sometimes|integer|min:0',
            'session_timeout' => 'sometimes|integer|min:1',
        ]);

        $setting->update($validated);

        return response()->json([
            'message' => 'Settings updated successfully',
            'data' => $setting
        ]);
    }

    /* =========================
       DELETE SETTINGS
    ========================== */
    public function destroy(SystemSetting $setting)
    {
        $setting->delete();

        return response()->json([
            'message' => 'Settings deleted successfully'
        ]);
    }
}
