<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        $userId =$request->user()->id;
        $userName =$request->user()->name ?? 'TF';
        $initials = strtoupper(substr($userName, 0, 2));

        $projects = Project::where('owner_id',$userId)
            ->latest()
            ->get()
            ->map(function (Project $project) use ($initials) {
                $description =$project->description ?? 'Ruang kerja proyek di TaskFlow.';

                return [
                    'id' => $project->id,
                    'title' => $project->name,
                    'description' => $description,
                    'shortDescription' => $description,
                    'status' => $project->status,
                    'tag' => 'Sprint #1',
                    'progressLabel' => 'Progress sprint',
                    'progress' => 0,
                    'deadline' => optional($project->deadline)->format('d M Y') ?? '-',
                    'joinCode' => $project->join_code,
                    'members' => [
                        [
                            'initials' => $initials,
                            'color' => 'bg-indigo-100 text-indigo-700',
                        ],
                    ],
                    'extraCount' => null,
                ];
            });

        return Inertia::render('Dashboard', [
            'initialProjects' => $projects,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Projects/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated =$request->validate([
            'name' => ['required', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:1000'],
            'deadline' => ['required', 'date'],
        ]);

        $joinCode =$this->generateUniqueJoinCode();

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
            'board_url' => '/dashboard',
        ]);
    }

    private function generateUniqueJoinCode(): string
    {
        do {
            $code = 'TF-' . strtoupper(Str::random(5));
        } while (Project::where('join_code', $code)->exists());

        return $code;
    }
}