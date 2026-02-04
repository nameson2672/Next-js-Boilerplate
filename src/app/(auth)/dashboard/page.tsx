'use client';

import { CreateWorkspaceDialog } from '@/components/clientproof/CreateWorkspaceDialog';
import { WorkspaceCard } from '@/components/clientproof/WorkspaceCard';
import { api } from '@/trpc/react';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { data: workspaces, isLoading, error } = api.workspace.list.useQuery();

  console.log('Dashboard render:', { workspaces, isLoading, error });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-2xl font-bold mb-2">Error Loading Workspaces</h2>
        <p className="text-muted-foreground mb-4">{error.message}</p>
        <pre className="text-xs bg-muted p-4 rounded max-w-2xl overflow-auto">
          {JSON.stringify(error, null, 2)}
        </pre>
      </div>
    );
  }

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Workspaces</h1>
            <p className="text-muted-foreground mt-2">
              Manage your testimonial collection workspaces
            </p>
          </div>
          <CreateWorkspaceDialog />
        </div>

        {workspaces && workspaces.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {workspaces.map((workspace) => (
              <WorkspaceCard key={workspace.id} workspace={workspace} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <h3 className="text-lg font-semibold mb-2">No workspaces yet</h3>
            <p className="text-muted-foreground mb-6">
              Create your first workspace to start collecting testimonials
            </p>
            <CreateWorkspaceDialog />
          </div>
        )}
      </div>
    </div>
  );
}
