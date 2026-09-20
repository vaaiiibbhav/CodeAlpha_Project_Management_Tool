'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/ui/Navbar';
import { KanbanBoard } from '@/components/board/KanbanBoard';
import { InviteMemberModal } from '@/components/project/InviteMemberModal';
import { ActivityDrawer } from '@/components/project/ActivityDrawer';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { ProjectType } from '../../page';

export default function ProjectBoardPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.id as string;
  const { user, loading: authLoading } = useAuth();

  const [project, setProject] = useState<ProjectType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isActivityOpen, setIsActivityOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (projectId && user) {
      fetchProjectDetails();
    }
  }, [projectId, user, authLoading, router]);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/projects/${projectId}`);
      setProject(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load project board');
    } finally {
      setLoading(false);
    }
  };

  const handleMemberAdded = (updatedProject: ProjectType) => {
    setProject(updatedProject);
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-2.5">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-xs text-slate-400 font-medium">Connecting to board...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-xs font-semibold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 max-w-sm">
            <p className="text-sm font-bold mb-1">Board Error</p>
            <p>{error || 'Project not found'}</p>
            <button
              onClick={() => router.push('/dashboard')}
              className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-slate-100/60 dark:bg-slate-950 overflow-hidden">
      <Navbar projectTitle={project.title} />

      <KanbanBoard
        projectId={project._id}
        initialColumns={project.columns}
        members={project.members}
        onOpenInvite={() => setIsInviteOpen(true)}
        onToggleActivity={() => setIsActivityOpen((prev) => !prev)}
      />

      <InviteMemberModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        projectId={project._id}
        existingMembers={project.members}
        onMemberAdded={handleMemberAdded}
      />

      <ActivityDrawer
        isOpen={isActivityOpen}
        onClose={() => setIsActivityOpen(false)}
        projectId={project._id}
      />
    </div>
  );
}
