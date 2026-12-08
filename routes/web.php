<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\ProjectController;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
})->name('home');

Route::get('/documentation', function () {
    return Inertia::render('Documentation', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
})->name('documentation');

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/projects/create', function () {
        return Inertia::render('Projects/Create');
    })->name('projects.create');

    Route::post('/projects', function (\Illuminate\Http\Request $request) {
        $validated = $request->validate([
            'name' => 'required|string|max:60',
            'description' => 'nullable|string|max:500',
            'deadline' => 'required|date',
        ]);
        $joinCode = 'TF-' . strtoupper(\Illuminate\Support\Str::random(5));

        // Sementara diarahkan kembali ke dashboard sebelum controller & tabel projects dibuat
        return back()->with('createdProject', [
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'deadline' => $validated['deadline'],
            'status' => 'Aktif',
            'join_code' => $joinCode,
            'board_url' => '/dashboard',
        ]);
    })->name('projects.store');

    Route::get('/dashboard', [ProjectController::class, 'index'])->name('dashboard');
    Route::get('/projects/create', [ProjectController::class, 'create'])->name('projects.create');
    Route::post('/projects', [ProjectController::class, 'store'])->name('projects.store');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('/board/{project?}', [ProjectController::class, 'board'])->name('projects.board');
    Route::get('/projects/{project}/board', [ProjectController::class, 'board'])->name('projects.board.show');
    Route::get('/projects/{project}/edit', [ProjectController::class, 'edit'])->name('projects.edit');
    Route::put('/projects/{project}', [ProjectController::class, 'update'])->name('projects.update');
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy'])->name('projects.destroy');
    Route::post('/projects/{project}/tasks', [ProjectController::class, 'storeTask'])->name('projects.tasks.store');
    Route::post('/projects/join', [ProjectController::class, 'joinByCode'])->name('projects.join');
    Route::put('/projects/{project}/tasks/{task}', [ProjectController::class, 'updateTask'])->name('projects.tasks.update');
    Route::delete('/projects/{project}/tasks/{task}', [ProjectController::class, 'destroyTask'])->name('projects.tasks.destroy');
    Route::patch('/projects/{project}/tasks/{task}/column', [ProjectController::class, 'updateTaskColumn'])->name('projects.tasks.column');
});

require __DIR__ . '/auth.php';
