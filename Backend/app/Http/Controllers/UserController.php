<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    /* ======================================================
       LIST USERS
    ====================================================== */

    public function index(Request $request)
    {
        $auth = $request->user();

        return match ($auth->role) {
            'admin'   => User::latest()->paginate(6),

            'manager' => User::where('program', $auth->program)
                ->latest()
                ->paginate(6),

            default   => abort(403)
        };
    }

    /* ======================================================
       CREATE USER
    ====================================================== */

    public function store(Request $request)
    {
        $auth = $request->user();

        if (!in_array($auth->role, ['admin', 'manager'])) {
            abort(403);
        }

        $data = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|min:12',

            'role' => $auth->role === 'admin'
                ? 'required|in:admin,manager,employee'
                : 'nullable',

            'program' => $auth->role === 'admin'
                ? 'required|string'
                : 'nullable',

            'position' => 'required|string',
            'image'    => 'nullable|image|max:5120'
        ]);

        // Manager always creates employee in own program
        if ($auth->role === 'manager') {
            $data['role']    = 'employee';
            $data['program'] = $auth->program;
        }

        if ($request->hasFile('image')) {
            $data['image'] = $request
                ->file('image')
                ->store('users', 'public');
        }

        $data['password'] = Hash::make($data['password']);

        return User::create($data);
    }

    /* ======================================================
       SHOW USER
    ====================================================== */

    public function show(Request $request, User $user)
    {
        $auth = $request->user();

        if (
            $auth->role === 'manager' &&
            ($user->program !== $auth->program || $user->role !== 'employee')
        ) {
            abort(403);
        }

        if ($auth->role !== 'admin' && $auth->role !== 'manager') {
            abort(403);
        }

        return $user;
    }

    /* ======================================================
       UPDATE USER
    ====================================================== */

    public function update(Request $request, User $user)
    {
        $auth = $request->user();

        if ($auth->role === 'manager' && $user->role !== 'employee') {
            abort(403);
        }

        if (
            $auth->role === 'manager' &&
            $user->program !== $auth->program
        ) {
            abort(403);
        }

        $data = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email,' . $user->id,
            'password' => 'nullable|min:12',

            'role' => $auth->role === 'admin'
                ? 'required|in:admin,manager,employee'
                : 'nullable',

            'program' => $auth->role === 'admin'
                ? 'required|string'
                : 'nullable',

            'position' => 'required|string',
            'image'    => 'nullable|image|max:5120'
        ]);

        // Manager cannot change role or program
        if ($auth->role === 'manager') {
            $data['role']    = 'employee';
            $data['program'] = $auth->program;
        }

        if ($request->hasFile('image')) {
            $data['image'] = $request
                ->file('image')
                ->store('users', 'public');
        }

        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);

        return $user;
    }

    /* ======================================================
       DELETE USER
    ====================================================== */

    public function destroy(Request $request, User $user)
    {
        if ($request->user()->role !== 'admin') {
            abort(403);
        }

        $user->delete();

        return response()->json([
            'message' => 'User deleted'
        ]);
    }
}
