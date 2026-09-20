'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/ui/Navbar';
import { CreateProjectModal } from '@/components/project/CreateProjectModal';
import { api } from '@/lib/api';
import {
  FolderKanban,
  Plus,
  Users,
  Calendar,
  ArrowRight,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';

export interface ProjectType {
  _id: string;
  title: string;
  description: string;
  owner: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  members: Array<{
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  }>;
  columns: Array<{
    id: string;
    title: string;
    order: number;
    color?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      fetchProjects();
    }
  }, [user, authLoading, router]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    try {
      setSeeding(true);
      await api.post('/seed');
      await fetchProjects();
    } catch (err) {
      console.error('Failed to seed sample project:', err);
    } finally {
      setSeeding(false);
    }
  };

  const handleDeleteProject = async (e: React.MouseEvent, projectId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this workspace and all its tasks?')) return;

    try {
      await api.delete(`/projects/${projectId}`);
      setProjects((prev) => prev.filter((p) => p._id !== projectId));
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  };

  if (authLoading || (!user && loading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="mx-auto flex-1 w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Hub Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              Project Workspaces
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage your active teams, Kanban boards, and collaborative deliverables
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSeedData}
              disabled={seeding}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-900/50 transition-colors"
            >
              <Sparkles className="h-4 w-4 text-indigo-500" />
              <span>{seeding ? 'Generating...' : 'Seed Sample Board'}</span>
            </button>

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Create Workspace</span>
            </button>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="mt-8">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400 mb-4">
                <FolderKanban className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                No active workspaces yet
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Create a project board to start organizing cards or load the pre-populated sprint demo board.
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={handleSeedData}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300"
                >
                  Load Sample Board
                </button>
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-700"
                >
                  Create Board
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => {
                const isOwner = user?._id === project.owner?._id;
                return (
                  <Link
                    key={project._id}
                    href={`/dashboard/project/${project._id}`}
                    className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                  >
                    <div>
                      {/* Top row: Board Icon & Action */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400 group-hover:scale-105 transition-transform">
                          <FolderKanban className="h-5 w-5" />
                        </div>

                        {isOwner && (
                          <button
                            onClick={(e) => handleDeleteProject(e, project._id)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 transition-opacity rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Delete workspace"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      {/* Title & Description */}
                      <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {project.title}
                      </h3>

                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {project.description || 'Collaborative team workspace'}
                      </p>

                      {/* Columns preview badges */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.columns?.map((col) => (
                          <span
                            key={col.id}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {col.title}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Card Footer: Members & Date */}
                    <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/80 text-xs">
                      {/* Member Avatars */}
                      <div className="flex items-center -space-x-2">
                        {project.members?.slice(0, 4).map((member, i) => (
                          <div
                            key={member._id || i}
                            className="relative"
                            title={member.name}
                          >
                            {member.avatar ? (
                              <img
                                src={member.avatar}
                                alt={member.name}
                                className="h-6 w-6 rounded-full border-2 border-white dark:border-slate-900 object-cover"
                              />
                            ) : (
                              <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white dark:border-slate-900 bg-indigo-100 text-[10px] font-bold text-indigo-700">
                                {member.name?.charAt(0) || 'M'}
                              </div>
                            )}
                          </div>
                        ))}
                        {project.members && project.members.length > 4 && (
                          <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-[10px] font-bold text-slate-700 dark:border-slate-900 dark:bg-slate-800 dark:text-slate-300">
                            +{project.members.length - 4}
                          </span>
                        )}
                      </div>

                      {/* Open link prompt */}
                      <div className="flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 text-xs group-hover:translate-x-1 transition-transform">
                        <span>Open Board</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onProjectCreated={(newP) => setProjects((prev) => [newP, ...prev])}
      />
    </div>
  );
}
