'use client';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/trpc/react';
import { ArrowLeft, Loader2, Settings, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

export default function WorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = Number(params.id);

  const { data: workspace, isLoading } = api.workspace.getById.useQuery({ id: workspaceId });
  const { data: forms, isLoading: formsLoading } = api.form.list.useQuery({ workspaceId });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        Loading...<Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <h2 className="text-2xl font-bold mb-2">Workspace not found</h2>
        <p className="text-muted-foreground mb-4">
          The workspace you're looking for doesn't exist
        </p>
        <Link href="/dashboard">
          <Button>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Workspaces
            </Button>
          </Link>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{workspace.name}</h1>
              {workspace.description && (
                <p className="text-muted-foreground mt-2">{workspace.description}</p>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon">
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{workspace.formsCount}</div>
              <div className="text-sm text-muted-foreground">Review Forms</div>
            </div>
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{workspace.testimonialsCount}</div>
              <div className="text-sm text-muted-foreground">Testimonials</div>
            </div>
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{workspace.wallsCount}</div>
              <div className="text-sm text-muted-foreground">Walls of Love</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="forms" className="space-y-6">
          <TabsList>
            <TabsTrigger value="forms">Forms</TabsTrigger>
            <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
            <TabsTrigger value="walls">Walls of Love</TabsTrigger>
          </TabsList>

          <TabsContent value="forms" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Review Forms</h2>
              <Link href={`/dashboard/workspace/${workspaceId}/form/new`}>
                <Button>Create Form</Button>
              </Link>
            </div>
            {formsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : forms && forms.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {forms.map((form) => (
                  <div key={form.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold">{form.title}</h3>
                        {form.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {form.description}
                          </p>
                        )}
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${form.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {form.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/dashboard/workspace/${workspaceId}/form/${form.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">Edit</Button>
                      </Link>
                      <Button variant="outline" size="sm">View</Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">No forms yet. Create your first form to start collecting testimonials.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="testimonials" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Testimonials</h2>
            </div>
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">No testimonials yet.</p>
            </div>
          </TabsContent>

          <TabsContent value="walls" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Walls of Love</h2>
              <Link href={`/dashboard/workspace/${workspaceId}/wall/new`}>
                <Button>Create Wall</Button>
              </Link>
            </div>
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">No walls yet. Create your first wall to display testimonials.</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
