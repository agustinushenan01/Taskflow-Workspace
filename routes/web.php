<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProjectController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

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

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', [ProjectController::class, 'index'])
        ->middleware('verified')
        ->name('dashboard');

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

    Route::post('/projects/{project}/invite', [ProjectController::class, 'inviteMember'])->name('projects.invite');
    Route::post('/projects/{project}/tasks', [ProjectController::class, 'storeTask'])->name('projects.tasks.store');
    Route::post('/projects/join', [ProjectController::class, 'joinByCode'])->name('projects.join');
    Route::put('/projects/{project}/tasks/{task}', [ProjectController::class, 'updateTask'])->name('projects.tasks.update');
    Route::delete('/projects/{project}/tasks/{task}', [ProjectController::class, 'destroyTask'])->name('projects.tasks.destroy');
    Route::patch('/projects/{project}/tasks/{task}/column', [ProjectController::class, 'updateTaskColumn'])->name('projects.tasks.column');
    Route::get('/projects/{project}/tasks/{task}', [ProjectController::class, 'showTask'])->name('projects.tasks.show');

    // Subtugas
    Route::post('/projects/{project}/tasks/{task}/subtasks', [ProjectController::class, 'storeSubtask'])->name('projects.tasks.subtasks.store');
    Route::patch('/projects/{project}/tasks/{task}/subtasks/{subtask}', [ProjectController::class, 'toggleSubtask'])->name('projects.tasks.subtasks.toggle');
    Route::delete('/projects/{project}/tasks/{task}/subtasks/{subtask}', [ProjectController::class, 'destroySubtask'])->name('projects.tasks.subtasks.destroy');

    // Catatan Progres & Komentar
    Route::post('/projects/{project}/tasks/{task}/comments', [ProjectController::class, 'storeComment'])->name('projects.tasks.comments.store');

    // Lampiran File
    Route::post('/projects/{project}/tasks/{task}/attachments', [ProjectController::class, 'storeAttachment'])->name('projects.tasks.attachments.store');
    Route::get('/projects/{project}/tasks/{task}/attachments/{attachment}/download', [ProjectController::class, 'downloadAttachment'])->name('projects.tasks.attachments.download');
    Route::delete('/projects/{project}/tasks/{task}/attachments/{attachment}', [ProjectController::class, 'destroyAttachment'])->name('projects.tasks.attachments.destroy');

    // Penanggung Jawab (Assignees)
    Route::post('/projects/{project}/tasks/{task}/assignees', [ProjectController::class, 'addTaskAssignee'])->name('projects.tasks.assignees.add');
    Route::delete('/projects/{project}/tasks/{task}/assignees/{memberKey}', [ProjectController::class, 'removeTaskAssignee'])->name('projects.tasks.assignees.remove');

    Route::get('/team/{identifier?}', [ProjectController::class, 'team'])->name('projects.team');
    Route::get('/projects/{identifier}/team', [ProjectController::class, 'team'])->name('projects.team.show');
    Route::post('/projects/{project}/reset-code', [ProjectController::class, 'resetJoinCode'])->name('projects.reset-code');
    Route::post('/projects/{project}/invitations/{invitation}/resend', [ProjectController::class, 'resendInvitation'])->name('projects.invitations.resend');
    Route::delete('/projects/{project}/invitations/{invitation}', [ProjectController::class, 'cancelInvitation'])->name('projects.invitations.cancel');
    Route::delete('/projects/{project}/members/{member}', [ProjectController::class, 'removeMember'])->name('projects.members.remove');
});

require __DIR__ . '/auth.php';
