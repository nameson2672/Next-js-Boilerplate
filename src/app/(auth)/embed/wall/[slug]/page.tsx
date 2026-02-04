'use client';

import { WallOfLovePreview } from '@/components/clientproof/WallOfLovePreview';
import { api } from '@/trpc/react';
import { Loader2 } from 'lucide-react';
import { useParams } from 'next/navigation';

export default function PublicWallPage() {
  const params = useParams();
  const wallSlug = params.slug as string;

  const { data, isLoading } = api.wallOfLove.getBySlug.useQuery({ slug: wallSlug });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h2 className="text-2xl font-bold mb-2">Wall not found</h2>
        <p className="text-muted-foreground">This wall doesn't exist or has been removed</p>
      </div>
    );
  }

  const { wall, testimonials } = data;

  const config = {
    theme: wall.theme,
    layout: wall.layout,
    backgroundColor: wall.backgroundColor || undefined,
    textColor: wall.textColor || undefined,
    accentColor: wall.accentColor || undefined,
    showRating: wall.showRating ?? true,
    showDate: wall.showDate ?? true,
    showCompany: wall.showCompany ?? true,
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        {wall.title && (
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2">{wall.title}</h1>
            {wall.description && (
              <p className="text-muted-foreground text-lg">{wall.description}</p>
            )}
          </div>
        )}

        <WallOfLovePreview config={config} testimonials={testimonials} />
      </div>
    </div>
  );
}
