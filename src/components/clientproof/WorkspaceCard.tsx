'use client';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from '@/components/ui/card';
import { Building2, FileText, MessageSquare, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface WorkspaceCardProps {
  workspace: {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    formsCount: number;
    testimonialsCount: number;
    wallsCount: number;
  };
}

export function WorkspaceCard({ workspace }: WorkspaceCardProps) {
  return (
    <Link href={`/dashboard/workspace/${workspace.id}`}>
      <Card className="transition-all hover:shadow-md cursor-pointer">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">{workspace.name}</CardTitle>
                {workspace.description && (
                  <CardDescription className="mt-1">
                    {workspace.description}
                  </CardDescription>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col items-center p-3 bg-muted/50 rounded-lg">
              <FileText className="h-4 w-4 text-muted-foreground mb-1" />
              <span className="text-2xl font-bold">{workspace.formsCount}</span>
              <span className="text-xs text-muted-foreground">Forms</span>
            </div>

            <div className="flex flex-col items-center p-3 bg-muted/50 rounded-lg">
              <MessageSquare className="h-4 w-4 text-muted-foreground mb-1" />
              <span className="text-2xl font-bold">{workspace.testimonialsCount}</span>
              <span className="text-xs text-muted-foreground">Testimonials</span>
            </div>

            <div className="flex flex-col items-center p-3 bg-muted/50 rounded-lg">
              <Sparkles className="h-4 w-4 text-muted-foreground mb-1" />
              <span className="text-2xl font-bold">{workspace.wallsCount}</span>
              <span className="text-xs text-muted-foreground">Walls</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
