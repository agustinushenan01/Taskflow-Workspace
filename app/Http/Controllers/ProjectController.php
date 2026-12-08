<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        return $this->dashboard($request);
    }

    public function dashboard(Request $request): Response
    {
        $user = $request->user();

        $projectModels = Project::with(['owner', 'members', 'tasks'])
            ->where('owner_id', $user->id)
            ->orWhereHas('members', fn($q) => $q->where('users.id', $user->id))
            ->latest()
            ->get();

        $uniqueMemberIds = collect();
        foreach ($projectModels as $proj) {
            if ($proj->owner_id) {
                $uniqueMemberIds->push((int) $proj->owner_id);
            }
            foreach ($proj->members as $member) {
                $uniqueMemberIds->push((int) $member->id);
            }
        }

        $inProgressTasksCount = $projectModels->sum(function (Project $proj) {
            return $proj->tasks->where('column', 'in_progress')->count();
        });

        $teamMembersCount = $uniqueMemberIds->unique()->count();

        $projects = $projectModels->map(function (Project $project) use ($user) {
            $totalTasks = $project->tasks->count();
            $doneTasks = $project->tasks->where('column', 'done')->count();
            $progress = $totalTasks > 0
                ? (int) round(($doneTasks / $totalTasks) * 100)
                : 0;

            return [
                'id' => $project->id,
                'title' => $project->name,
                'description' => $project->description ?? 'Ruang kerja proyek di TaskFlow.',
                'shortDescription' => str($project->description ?? 'Ruang kerja proyek di TaskFlow.')->limit(70),
                'status' => $project->status ?? 'Aktif',
                'tag' => 'Workspace',
                'progressLabel' => 'Kemajuan',
                'progress' => $progress,
                'deadline' => optional($project->deadline)->format('d M Y') ?? '-',
                'joinCode' => $project->join_code,
                'is_owner' => (int) $project->owner_id === (int) $user->id,
                'owner_name' => optional($project->owner)->name ?? 'Owner Proyek',
                'members' => $this->buildProjectMembers($project),
                'extraCount' => null,
            ];
        });

        return Inertia::render('Dashboard', [
            'initialProjects' => $projects,
            'dashboardStats' => [
                'activeProjects' => $projectModels->where('status', 'Aktif')->count(),
                'inProgressTasks' => $inProgressTasksCount,
                'teamMembers' => $teamMembersCount,
            ],
        ]);
    }

    public function board(Request $request, ?Project $project = null): Response
    {
        $user = $request->user();

        $userProjects = Project::with(['owner', 'members'])
            ->where('owner_id', $user->id)
            ->orWhereHas('members', fn($q) => $q->where('users.id', $user->id))
            ->latest()
            ->get();

        $activeProjectModel = $project ?? $userProjects->first();
        $members = $activeProjectModel
            ? $this->buildProjectMembers($activeProjectModel)
            : [];

        $activeProject = $activeProjectModel ? [
            'id' => $activeProjectModel->id,
            'title' => $activeProjectModel->name,
            'description' => $activeProjectModel->description ?? 'Ruang kerja proyek di TaskFlow.',
            'status' => $activeProjectModel->status,
            'deadline' => optional($activeProjectModel->deadline)->format('d M Y') ?? '-',
            'join_code' => $activeProjectModel->join_code,
            'members' => $members,
        ] : null;

        $projectList = $userProjects->map(function (Project $item) {
            return [
                'id' => $item->id,
                'title' => $item->name,
                'status' => $item->status,
                'deadline' => optional($item->deadline)->format('d M Y') ?? '-',
                'join_code' => $item->join_code,
            ];
        });

        $projectTasks = $activeProjectModel
            ? Task::with('user')
            ->where('project_id', $activeProjectModel->id)
            ->latest()
            ->get()
            ->map(function (Task $task) use ($user) {
                $taskAssignees = is_array($task->assignees) ? $task->assignees : [];
                $taskTags = is_array($task->tags) ? $task->tags : [];
                $actorName = $task->last_actor_name ?? optional($task->user)->name ?? 'Anggota';

                return [
                    'id' => $task->id,
                    'column' => $task->column,
                    'priority' => $task->priority,
                    'tags' => $taskTags,
                    'assignees' => $taskAssignees,
                    'title' => $task->title,
                    'description' => $task->description ?? 'Tugas pada papan Kanban proyek.',
                    'dueDate' => $task->due_date_label ?: '-',
                    'rawDueDate' => $task->due_date_label ?: '',
                    'comments' => 0,
                    'attachments' => 0,
                    'subtasksDone' => $task->column === 'done' ? 1 : 0,
                    'subtasksTotal' => 1,
                    'assigneeInitials' => $task->assignee_initials ?: '',
                    'isMine' => (int) $task->user_id === (int) $user->id,
                    'lastActorName' => $actorName,
                ];
            })
            : collect();

        $latestTaskModel = $activeProjectModel
            ? Task::with('user')
            ->where('project_id', $activeProjectModel->id)
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->first()
            : null;

        $latestActivity = session('latestActivityOverride') ?? ($latestTaskModel ? [
            'actor_name' => $latestTaskModel->last_actor_name ?: (optional($latestTaskModel->user)->name ?: 'Anggota'),
            'description' => $latestTaskModel->last_activity_label ?: "memperbarui tugas \"{$latestTaskModel->title}\"",
        ] : null);

        return Inertia::render('Projects/Board', [
            'activeProject' => $activeProject,
            'projects' => $projectList,
            'initialTasks' => $projectTasks,
            'latestActivity' => $latestActivity,
            'currentUserId' => $user->id,
            'currentUserName' => $user->name,
        ]);
    }

    public function storeTask(Request $request, Project $project): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'column' => ['required', 'in:todo,in_progress,done'],
            'priority' => ['required', 'string', 'max:50'],
            'due_date_label' => ['nullable', 'string', 'max:100'],
            'assignees' => ['nullable', 'array'],
            'tags' => ['nullable', 'array'],
        ]);

        $user = $request->user();
        $actorName = $user->name ?? 'Anggota';
        $assigneesList = is_array($validated['assignees'] ?? null) ? $validated['assignees'] : [];
        $primaryInitials = $assigneesList[0]['initials'] ?? null;

        $task = Task::create([
            'project_id' => $project->id,
            'user_id' => $user->id,
            'last_actor_name' => $actorName,
            'last_activity_label' => "membuat tugas \"{$validated['title']}\"",
            'title' => $validated['title'],
            'description' => $validated['description'] ?? '',
            'column' => $validated['column'],
            'priority' => $validated['priority'],
            'due_date_label' => $validated['due_date_label'] ?? null,
            'assignee_initials' => $primaryInitials,
            'assignees' => $assigneesList,
            'tags' => is_array($validated['tags'] ?? null) ? $validated['tags'] : [],
        ]);

        return back();
    }

    public function updateTaskColumn(Request $request, Project $project, Task $task): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);

        $validated = $request->validate([
            'column' => ['required', 'in:todo,in_progress,done'],
        ]);

        $user = $request->user();
        $actorName = $user->name ?? 'Anggota';
        $nextColumn = $validated['column'];
        $nextPriority = $nextColumn === 'done'
            ? 'Selesai'
            : ($task->priority === 'Selesai' ? 'Sedang' : $task->priority);

        $columnLabel = match ($nextColumn) {
            'todo' => 'To Do',
            'in_progress' => 'In Progress',
            'done' => 'Done',
        };

        $task->update([
            'column' => $nextColumn,
            'priority' => $nextPriority,
            'last_actor_name' => $actorName,
            'last_activity_label' => "memindahkan \"{$task->title}\" ke {$columnLabel}",
        ]);
        $task->touch();

        return back();
    }

    public function edit(Request $request, Project $project): Response
    {
        abort_if((int) $project->owner_id !== (int) $request->user()->id, 403);

        return Inertia::render('Projects/Edit', [
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'description' => $project->description ?? '',
                'deadline' => optional($project->deadline)->format('Y-m-d') ?? '',
                'status' => $project->status ?? 'Aktif',
                'join_code' => $project->join_code,
            ],
        ]);
    }

    public function update(Request $request, Project $project): RedirectResponse
    {
        abort_if((int) $project->owner_id !== (int) $request->user()->id, 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:1000'],
            'deadline' => ['required', 'date'],
            'status' => ['nullable', 'in:Aktif,Review,Rencana'],
        ]);

        $project->update([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'deadline' => $validated['deadline'],
            'status' => $validated['status'] ?? $project->status,
        ]);

        return redirect()->route('dashboard')->with('success', 'Proyek berhasil diperbarui.');
    }

    public function destroy(Request $request, Project $project): RedirectResponse
    {
        abort_if((int) $project->owner_id !== (int) $request->user()->id, 403);

        $project->delete();

        return redirect()->route('dashboard')->with('success', 'Proyek berhasil dihapus.');
    }

    public function updateTask(Request $request, Project $project, Task $task): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
            'column' => ['required', 'in:todo,in_progress,done'],
            'priority' => ['required', 'in:Tinggi,Sedang,Rendah,Selesai'],
            'due_date_label' => ['nullable', 'string', 'max:30'],
            'assignees' => ['nullable', 'array'],
            'assignees.*.id' => ['nullable'],
            'assignees.*.name' => ['nullable', 'string', 'max:100'],
            'assignees.*.initials' => ['nullable', 'string', 'max:5'],
            'assignees.*.color' => ['nullable', 'string', 'max:50'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['string', 'max:30'],
        ]);

        $user = $request->user();
        $actorName = $user->name ?? 'Anggota';
        $assigneesList = $validated['assignees'] ?? [];
        $primaryInitials = $assigneesList[0]['initials'] ?? null;
        $nextPriority = $validated['column'] === 'done' ? 'Selesai' : $validated['priority'];

        $task->update([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'column' => $validated['column'],
            'priority' => $nextPriority,
            'due_date_label' => $validated['due_date_label'] ?: null,
            'assignee_initials' => $primaryInitials,
            'assignees' => $assigneesList,
            'tags' => $validated['tags'] ?? [],
            'last_actor_name' => $actorName,
            'last_activity_label' => "mengedit tugas \"{$validated['title']}\"",
        ]);
        $task->touch();

        return back();
    }

    public function inviteMember(Request $request, Project $project): RedirectResponse
    {
        abort_if((int) $project->owner_id !== (int) $request->user()->id, 403);

        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:150'],
            'role' => ['nullable', 'string', 'max:80'],
        ]);

        $raw = trim($validated['identifier']);
        $username = ltrim($raw, '@');
        $role = $validated['role'] ?? 'Anggota (Editor)';

        $targetUser = \App\Models\User::query()
            ->where('email', $raw)
            ->orWhere('name', $username)
            ->first();

        if ($targetUser) {
            if ((int) $project->owner_id !== (int) $targetUser->id) {
                $project->members()->syncWithoutDetaching([
                    $targetUser->id => ['role' => $role],
                ]);
            }

            return back()->with('success', "Anggota \"{$targetUser->name}\" berhasil ditambahkan ke proyek.");
        }

        if (\Illuminate\Support\Facades\Schema::hasTable('project_invitations')) {
            \Illuminate\Support\Facades\DB::table('project_invitations')->insert([
                'project_id' => $project->id,
                'invited_by' => $request->user()->id,
                'identifier' => $raw,
                'role' => $role,
                'status' => 'pending',
                'last_sent_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return back()->with('success', "Undangan dikirim ke \"{$raw}\".");
    }

    public function destroyTask(Request $request, Project $project, Task $task): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);

        $user = $request->user();
        $actorName = $user->name ?? 'Anggota';
        $taskTitle = $task->title;

        $task->delete();

        return back()->with('latestActivityOverride', [
            'actor_name' => $actorName,
            'description' => "menghapus tugas \"{$taskTitle}\"",
        ]);
    }

    public function showTask(Request $request, Project $project, Task $task): Response
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);
        $this->authorizeProjectAccess($request, $project);

        $user = $request->user();
        $project->loadMissing(['owner', 'members']);
        $task->loadMissing('user');

        $projectMembers = $this->buildProjectMembers($project);

        $subtasks = \Illuminate\Support\Facades\Schema::hasTable('task_subtasks')
            ? \Illuminate\Support\Facades\DB::table('task_subtasks')
                ->where('task_id', $task->id)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn($row) => [
                    'id' => $row->id,
                    'title' => $row->title,
                    'is_completed' => (bool) $row->is_completed,
                ])->all()
            : [];

        $comments = \Illuminate\Support\Facades\Schema::hasTable('task_comments')
            ? \Illuminate\Support\Facades\DB::table('task_comments')
                ->where('task_id', $task->id)
                ->orderBy('id')
                ->get()
                ->map(function ($row) {
                    $words = preg_split('/\s+/', trim($row->author_name ?? 'TF'));
                    $initials = count($words) >= 2
                        ? strtoupper(mb_substr($words[0], 0, 1) . mb_substr($words[1], 0, 1))
                        : strtoupper(mb_substr($row->author_name ?? 'TF', 0, 2));

                    $created = $row->created_at ? \Carbon\Carbon::parse($row->created_at) : now();

                    return [
                        'id' => $row->id,
                        'author_name' => $row->author_name,
                        'initials' => $initials,
                        'body' => $row->body,
                        'time_label' => $created->diffForHumans(),
                    ];
                })->all()
            : [];

        $attachments = \Illuminate\Support\Facades\Schema::hasTable('task_attachments')
            ? \Illuminate\Support\Facades\DB::table('task_attachments')
                ->where('task_id', $task->id)
                ->orderByDesc('id')
                ->get()
                ->map(function ($row) use ($project, $task) {
                    $sizeKb = ($row->file_size ?? 0) / 1024;
                    $sizeLabel = $sizeKb >= 1024
                        ? number_format($sizeKb / 1024, 1) . ' MB'
                        : max(1, (int) round($sizeKb)) . ' KB';

                    $updated = $row->updated_at ? \Carbon\Carbon::parse($row->updated_at) : now();
                    $updatedLabel = $updated->isYesterday()
                        ? 'Diperbarui kemarin'
                        : 'Diperbarui ' . $updated->diffForHumans();

                    return [
                        'id' => $row->id,
                        'file_name' => $row->file_name,
                        'mime_type' => $row->mime_type,
                        'meta_label' => "{$sizeLabel} • {$updatedLabel}",
                        'download_url' => route('projects.tasks.attachments.download', [$project->id, $task->id, $row->id]),
                    ];
                })->all()
            : [];

        $createdAtFormatted = $task->created_at
            ? $task->created_at->format('d M Y, H:i')
            : '-';
        $updatedAtFormatted = $task->updated_at
            ? ($task->updated_at->isToday()
                ? 'Hari ini, ' . $task->updated_at->format('H:i')
                : $task->updated_at->format('d M Y, H:i'))
            : '-';

        $primaryTag = is_array($task->tags) && count($task->tags) > 0
            ? strtoupper($task->tags[0])
            : 'BACK-END';

        return Inertia::render('Projects/TaskDetail', [
            'project' => [
                'id' => $project->id,
                'title' => $project->name,
                'subtitle' => $project->description ?: 'Ruang Kerja Proyek',
                'join_code' => $project->join_code,
                'members' => $projectMembers,
            ],
            'task' => [
                'id' => $task->id,
                'code' => 'TKF-' . str_pad((string) $task->id, 4, '0', STR_PAD_LEFT),
                'category_label' => "TUGAS TEKNIS • {$primaryTag}",
                'title' => $task->title,
                'description' => $task->description ?: 'Belum ada deskripsi tugas.',
                'column' => $task->column,
                'priority' => $task->priority,
                'due_date_label' => $task->due_date_label ?: '-',
                'assignees' => is_array($task->assignees) ? $task->assignees : [],
                'tags' => is_array($task->tags) ? $task->tags : [],
                'created_at_label' => $createdAtFormatted,
                'updated_at_label' => $updatedAtFormatted,
            ],
            'subtasks' => $subtasks,
            'comments' => $comments,
            'attachments' => $attachments,
            'currentUser' => [
                'id' => $user->id,
                'name' => $user->name,
            ],
        ]);
    }

    public function storeSubtask(Request $request, Project $project, Task $task): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);
        $this->authorizeProjectAccess($request, $project);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
        ]);

        $maxOrder = (int) \Illuminate\Support\Facades\DB::table('task_subtasks')
            ->where('task_id', $task->id)
            ->max('sort_order');

        \Illuminate\Support\Facades\DB::table('task_subtasks')->insert([
            'task_id' => $task->id,
            'title' => trim($validated['title']),
            'is_completed' => false,
            'sort_order' => $maxOrder + 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $task->update([
            'last_actor_name' => $request->user()->name ?? 'Anggota',
            'last_activity_label' => "menambah subtugas pada \"{$task->title}\"",
        ]);
        $task->touch();

        return back();
    }

    public function toggleSubtask(Request $request, Project $project, Task $task, int $subtask): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);
        $this->authorizeProjectAccess($request, $project);

        $row = \Illuminate\Support\Facades\DB::table('task_subtasks')
            ->where('id', $subtask)
            ->where('task_id', $task->id)
            ->first();

        abort_unless($row, 404);

        \Illuminate\Support\Facades\DB::table('task_subtasks')
            ->where('id', $subtask)
            ->where('task_id', $task->id)
            ->update([
                'is_completed' => !(bool) $row->is_completed,
                'updated_at' => now(),
            ]);

        $task->update([
            'last_actor_name' => $request->user()->name ?? 'Anggota',
            'last_activity_label' => "memperbarui subtugas \"{$row->title}\"",
        ]);
        $task->touch();

        return back();
    }

    public function destroySubtask(Request $request, Project $project, Task $task, int $subtask): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);
        $this->authorizeProjectAccess($request, $project);

        $subtaskQuery = \Illuminate\Support\Facades\DB::table('task_subtasks')
            ->where('id', $subtask)
            ->where('task_id', $task->id);

        abort_unless($subtaskQuery->exists(), 404);
        $subtaskQuery->delete();

        $task->touch();

        return back();
    }

    public function storeComment(Request $request, Project $project, Task $task): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);
        $this->authorizeProjectAccess($request, $project);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ]);

        $user = $request->user();

        \Illuminate\Support\Facades\DB::table('task_comments')->insert([
            'task_id' => $task->id,
            'user_id' => $user->id,
            'author_name' => $user->name ?? 'Anggota',
            'body' => trim($validated['body']),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $task->update([
            'last_actor_name' => $user->name ?? 'Anggota',
            'last_activity_label' => "menulis catatan pada \"{$task->title}\"",
        ]);
        $task->touch();

        return back();
    }

    public function storeAttachment(Request $request, Project $project, Task $task): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);
        $this->authorizeProjectAccess($request, $project);

        $validated = $request->validate([
            'file' => ['required', 'file', 'max:20480'],
        ]);

        $uploaded = $validated['file'];
        $originalName = $uploaded->getClientOriginalName();
        $storedPath = $uploaded->store("task-attachments/{$project->id}/{$task->id}", 'local');
        abort_unless(is_string($storedPath), 500);

        \Illuminate\Support\Facades\DB::table('task_attachments')->insert([
            'task_id' => $task->id,
            'uploaded_by' => $request->user()->id,
            'file_name' => $originalName,
            'file_path' => $storedPath,
            'mime_type' => $uploaded->getClientMimeType(),
            'file_size' => $uploaded->getSize() ?? 0,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $task->update([
            'last_actor_name' => $request->user()->name ?? 'Anggota',
            'last_activity_label' => "mengunggah lampiran \"{$originalName}\"",
        ]);
        $task->touch();

        return back();
    }

    public function downloadAttachment(
        Request $request,
        Project $project,
        Task $task,
        int $attachment,
    ): BinaryFileResponse {
        abort_if((int) $task->project_id !== (int) $project->id, 404);
        $this->authorizeProjectAccess($request, $project);

        $row = \Illuminate\Support\Facades\DB::table('task_attachments')
            ->where('id', $attachment)
            ->where('task_id', $task->id)
            ->first();

        $disk = \Illuminate\Support\Facades\Storage::disk('local');
        abort_unless($row && $disk->exists($row->file_path), 404);

        return response()->download($disk->path($row->file_path), $row->file_name);
    }

    public function destroyAttachment(Request $request, Project $project, Task $task, int $attachment): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);
        $this->authorizeProjectAccess($request, $project);

        $row = \Illuminate\Support\Facades\DB::table('task_attachments')
            ->where('id', $attachment)
            ->where('task_id', $task->id)
            ->first();

        abort_unless($row, 404);

        $disk = \Illuminate\Support\Facades\Storage::disk('local');
        if ($row->file_path && $disk->exists($row->file_path)) {
            abort_unless($disk->delete($row->file_path), 500);
        }

        \Illuminate\Support\Facades\DB::table('task_attachments')
            ->where('id', $attachment)
            ->delete();

        $task->update([
            'last_actor_name' => $request->user()->name ?? 'Anggota',
            'last_activity_label' => "menghapus lampiran \"{$row->file_name}\"",
        ]);
        $task->touch();

        return back();
    }

    public function addTaskAssignee(Request $request, Project $project, Task $task): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);
        $this->authorizeProjectAccess($request, $project);

        $validated = $request->validate([
            'member_initials' => ['required', 'string', 'max:10'],
        ]);

        $members = $this->buildProjectMembers($project);
        $chosen = collect($members)->firstWhere('initials', $validated['member_initials']);

        abort_unless($chosen, 404);

        $current = is_array($task->assignees) ? $task->assignees : [];
        $exists = collect($current)->contains(fn($assignee) => ($assignee['initials'] ?? '') === $chosen['initials']);
        if (!$exists) {
            $current[] = $chosen;
            $task->update([
                'assignee_initials' => $current[0]['initials'] ?? null,
                'assignees' => $current,
                'last_actor_name' => $request->user()->name ?? 'Anggota',
                'last_activity_label' => "menugaskan {$chosen['name']} pada \"{$task->title}\"",
            ]);
            $task->touch();
        }

        return back();
    }

    public function removeTaskAssignee(Request $request, Project $project, Task $task, string $memberKey): RedirectResponse
    {
        abort_if((int) $task->project_id !== (int) $project->id, 404);
        $this->authorizeProjectAccess($request, $project);

        $current = is_array($task->assignees) ? $task->assignees : [];
        $filtered = array_values(array_filter($current, function ($assignee) use ($memberKey) {
            $idMatch = isset($assignee['id']) && (string) $assignee['id'] === $memberKey;
            $initialsMatch = isset($assignee['initials']) && (string) $assignee['initials'] === $memberKey;

            return !$idMatch && !$initialsMatch;
        }));

        abort_unless(count($filtered) < count($current), 404);

        $task->update([
            'assignees' => $filtered,
            'assignee_initials' => $filtered[0]['initials'] ?? null,
            'last_actor_name' => $request->user()->name ?? 'Anggota',
            'last_activity_label' => "memperbarui penanggung jawab \"{$task->title}\"",
        ]);
        $task->touch();

        return back();
    }

    public function create(): Response
    {
        return Inertia::render('Projects/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:1000'],
            'deadline' => ['required', 'date'],
        ]);

        $joinCode = $this->generateUniqueJoinCode();

        $project = Project::create([
            'owner_id' => $request->user()->id,
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'deadline' => $validated['deadline'],
            'status' => 'Aktif',
            'join_code' => $joinCode,
        ]);

        return back()->with('createdProject', [
            'id' => $project->id,
            'name' => $project->name,
            'description' => $project->description,
            'deadline' => $project->deadline->format('Y-m-d'),
            'deadline_formatted' => $project->deadline->format('d M Y'),
            'status' => $project->status,
            'join_code' => $project->join_code,
            'board_url' => route('projects.board.show', $project->id),
        ]);
    }

    public function joinByCode(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'join_code' => ['required', 'string', 'max:20'],
        ]);

        $raw = strtoupper(preg_replace('/[^A-Z0-9]/', '', $validated['join_code']));
        $formatted = str_starts_with($raw, 'TF') && strlen($raw) > 2
            ? 'TF-' . substr($raw, 2)
            : $raw;

        $project = Project::whereRaw("REPLACE(UPPER(join_code), '-', '') = ?", [$raw])
            ->orWhere('join_code', $formatted)
            ->first();

        if (!$project) {
            return back()->withErrors([
                'join_code' => 'Kode undangan tidak ditemukan. Periksa kembali kode dari Project Owner.',
            ]);
        }

        $user = $request->user();

        if ((int) $project->owner_id !== (int) $user->id) {
            $project->members()->syncWithoutDetaching([
                $user->id => ['role' => 'member'],
            ]);
        }

        return redirect()
            ->to("/projects/{$project->id}/board")
            ->with('success', "Berhasil bergabung ke proyek \"{$project->name}\".");
    }

    public function resetJoinCode(Request $request, Project $project): RedirectResponse
    {
        abort_if((int) $project->owner_id !== (int) $request->user()->id, 403);

        $project->update([
            'join_code' => $this->generateUniqueJoinCode(),
        ]);

        return back()->with('success', 'Kode undangan proyek berhasil diperbarui.');
    }

    private function generateUniqueJoinCode(): string
    {
        do {
            $code = 'TF-' . strtoupper(Str::random(5));
        } while (Project::where('join_code', $code)->exists());

        return $code;
    }

    private function authorizeProjectAccess(Request $request, Project $project): void
    {
        $user = $request->user();
        $isOwner = (int) $project->owner_id === (int) $user->id;

        abort_unless(
            $isOwner || $project->members()->where('users.id', $user->id)->exists(),
            403,
        );
    }

    private function buildProjectMembers(Project $project): array
    {
        $palette = [
            'bg-indigo-100 text-indigo-700',
            'bg-emerald-100 text-emerald-700',
            'bg-amber-100 text-amber-700',
            'bg-sky-100 text-sky-700',
            'bg-rose-100 text-rose-700',
        ];

        $project->loadMissing(['owner', 'members']);

        $users = collect();
        if ($project->owner) {
            $users->push($project->owner);
        }
        foreach ($project->members as $member) {
            if (!$users->contains('id', $member->id)) {
                $users->push($member);
            }
        }

        return $users->values()->map(function ($u, $index) use ($palette) {
            $words = preg_split('/\s+/', trim($u->name ?? 'TF'));
            $initials = count($words) >= 2
                ? strtoupper(mb_substr($words[0], 0, 1) . mb_substr($words[1], 0, 1))
                : strtoupper(mb_substr($u->name ?? 'TF', 0, 2));

            return [
                'id' => $u->id,
                'name' => $u->name,
                'initials' => $initials,
                'color' => $palette[$index % count($palette)],
            ];
        })->all();
    }

    public function team(Request $request, ?string $identifier = null): Response
    {
        $user = $request->user();

        $userProjects = Project::with(['owner', 'members', 'tasks'])
            ->where('owner_id', $user->id)
            ->orWhereHas('members', fn($q) => $q->where('users.id', $user->id))
            ->latest()
            ->get();

        $targetKey = trim((string) ($identifier ?? $request->query('code') ?? $request->query('project') ?? ''));
        $normalizedKey = strtoupper(preg_replace('/[^A-Z0-9]/', '', $targetKey));

        $activeProjectModel = null;
        if ($targetKey !== '') {
            if (ctype_digit($targetKey)) {
                $activeProjectModel = $userProjects->firstWhere('id', (int) $targetKey);
            }

            if (!$activeProjectModel && $normalizedKey !== '') {
                $activeProjectModel = $userProjects->first(function ($proj) use ($targetKey, $normalizedKey) {
                    $projCodeNorm = strtoupper(preg_replace('/[^A-Z0-9]/', '', (string) $proj->join_code));
                    return strcasecmp((string) $proj->join_code, $targetKey) === 0
                        || ($projCodeNorm !== '' && $projCodeNorm === $normalizedKey);
                });
            }
        }

        if (!$activeProjectModel) {
            $activeProjectModel = $userProjects->first();
        }

        $projectList = $userProjects->map(function (Project $item) {
            return [
                'id' => $item->id,
                'title' => $item->name,
                'join_code' => $item->join_code,
            ];
        });

        $teamData = null;
        if ($activeProjectModel) {
            $activeProjectModel->loadMissing(['owner', 'members', 'tasks']);
            $isOwner = (int) $activeProjectModel->owner_id === (int) $user->id;

            // Hitung beban tugas aktif (todo & in_progress) per anggota
            $activeTasks = $activeProjectModel->tasks->whereIn('column', ['todo', 'in_progress']);
            $maxActiveTasks = max(1, $activeTasks->count());

            $rawMembers = collect();
            if ($activeProjectModel->owner) {
                $rawMembers->push([
                    'user' => $activeProjectModel->owner,
                    'role_badge' => 'Owner / Admin',
                    'role_label' => 'Admin',
                    'is_owner_row' => true,
                ]);
            }
            foreach ($activeProjectModel->members as $m) {
                if (!$rawMembers->contains(fn($item) => (int) $item['user']->id === (int) $m->id)) {
                    $rawMembers->push([
                        'user' => $m,
                        'role_badge' => ucfirst($m->pivot->role ?? 'Anggota'),
                        'role_label' => ucfirst($m->pivot->role ?? 'Anggota'),
                        'is_owner_row' => false,
                    ]);
                }
            }

            $palette = [
                'bg-indigo-100 text-indigo-700',
                'bg-emerald-100 text-emerald-700',
                'bg-amber-100 text-amber-700',
                'bg-sky-100 text-sky-700',
                'bg-rose-100 text-rose-700',
            ];

            $membersFormatted = $rawMembers->values()->map(function ($entry, $idx) use ($activeTasks, $maxActiveTasks, $palette) {
                $u = $entry['user'];
                $words = preg_split('/\s+/', trim($u->name ?? 'TF'));
                $initials = count($words) >= 2
                    ? strtoupper(mb_substr($words[0], 0, 1) . mb_substr($words[1], 0, 1))
                    : strtoupper(mb_substr($u->name ?? 'TF', 0, 2));

                $assignedCount = $activeTasks->filter(function ($task) use ($u) {
                    if ((int) $task->user_id === (int) $u->id) {
                        return true;
                    }
                    $list = is_array($task->assignees) ? $task->assignees : [];
                    return collect($list)->contains(function ($a) use ($u) {
                        return (isset($a['id']) && (int) $a['id'] === (int) $u->id)
                            || (isset($a['name']) && mb_strtolower(trim($a['name'])) === mb_strtolower(trim($u->name ?? '')));
                    });
                })->count();

                $loadPercent = min(100, (int) round(($assignedCount / $maxActiveTasks) * 100));

                $lastSeenText = 'Baru saja';
                if ($u->updated_at) {
                    $diffMinutes = $u->updated_at->diffInMinutes(now());
                    if ($diffMinutes <= 5) {
                        $lastSeenText = 'Online';
                    } elseif ($diffMinutes < 60) {
                        $lastSeenText = "{$diffMinutes} menit lalu";
                    } elseif ($u->updated_at->diffInHours(now()) < 24) {
                        $lastSeenText = $u->updated_at->diffInHours(now()) . ' jam lalu';
                    } elseif ($u->updated_at->isYesterday()) {
                        $lastSeenText = 'Kemarin';
                    } else {
                        $lastSeenText = $u->updated_at->format('d M Y');
                    }
                }

                return [
                    'id' => $u->id,
                    'name' => $u->name,
                    'email' => $u->email,
                    'initials' => $initials,
                    'color' => $palette[$idx % count($palette)],
                    'role_badge' => $entry['role_badge'],
                    'role_label' => $entry['role_label'],
                    'is_owner_row' => $entry['is_owner_row'],
                    'active_tasks_count' => $assignedCount,
                    'load_percent' => $loadPercent,
                    'status_text' => $lastSeenText,
                    'is_online' => $lastSeenText === 'Online',
                ];
            })->all();

            $pendingInvitations = \Illuminate\Support\Facades\Schema::hasTable('project_invitations')
                ? \Illuminate\Support\Facades\DB::table('project_invitations')
                ->where('project_id', $activeProjectModel->id)
                ->where('status', 'pending')
                ->orderByDesc('id')
                ->get()
                ->map(function ($inv) {
                    $sentAt = $inv->last_sent_at ? \Carbon\Carbon::parse($inv->last_sent_at) : \Carbon\Carbon::parse($inv->created_at);
                    $timeLabel = $sentAt->isYesterday()
                        ? 'Terkirim kemarin'
                        : 'Terkirim ' . $sentAt->diffForHumans();

                    return [
                        'id' => $inv->id,
                        'identifier' => $inv->identifier,
                        'role' => $inv->role,
                        'time_label' => $timeLabel,
                    ];
                })->all()
                : [];

            $teamData = [
                'id' => $activeProjectModel->id,
                'title' => $activeProjectModel->name,
                'join_code' => $activeProjectModel->join_code,
                'is_owner' => $isOwner,
                'members' => $membersFormatted,
                'invitations' => $pendingInvitations,
            ];
        }

        return Inertia::render('Projects/Team', [
            'activeProject' => $teamData,
            'projects' => $projectList,
        ]);
    }

    public function resendInvitation(Request $request, Project $project, int $invitation): RedirectResponse
    {
        abort_if((int) $project->owner_id !== (int) $request->user()->id, 403);

        if (\Illuminate\Support\Facades\Schema::hasTable('project_invitations')) {
            \Illuminate\Support\Facades\DB::table('project_invitations')
                ->where('id', $invitation)
                ->where('project_id', $project->id)
                ->update([
                    'last_sent_at' => now(),
                    'updated_at' => now(),
                ]);
        }

        return back()->with('success', 'Undangan berhasil dikirim ulang.');
    }

    public function cancelInvitation(Request $request, Project $project, int $invitation): RedirectResponse
    {
        abort_if((int) $project->owner_id !== (int) $request->user()->id, 403);

        if (\Illuminate\Support\Facades\Schema::hasTable('project_invitations')) {
            \Illuminate\Support\Facades\DB::table('project_invitations')
                ->where('id', $invitation)
                ->where('project_id', $project->id)
                ->delete();
        }

        return back()->with('success', 'Undangan dibatalkan.');
    }

    public function removeMember(Request $request, Project $project, int $member): RedirectResponse
    {
        abort_if((int) $project->owner_id !== (int) $request->user()->id, 403);
        abort_if((int) $project->owner_id === $member, 403);

        $project->members()->detach($member);

        return back()->with('success', 'Anggota berhasil dikeluarkan dari proyek.');
    }
}
