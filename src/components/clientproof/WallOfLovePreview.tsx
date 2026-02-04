'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Star } from 'lucide-react';

interface WallConfig {
  theme: string;
  layout: string;
  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;
  showRating?: boolean;
  showDate?: boolean;
  showCompany?: boolean;
}

interface Testimonial {
  id: number;
  reviewerName: string;
  reviewerCompany: string | null;
  reviewerRole: string | null;
  reviewerAvatar: string | null;
  rating: number;
  content: string;
  submittedAt: Date;
}

interface WallOfLovePreviewProps {
  config: WallConfig;
  testimonials?: Testimonial[];
}

const sampleTestimonials: Testimonial[] = [
  {
    id: 1,
    reviewerName: 'Sarah Johnson',
    reviewerCompany: 'TechCorp',
    reviewerRole: 'CEO',
    reviewerAvatar: null,
    rating: 5,
    content: 'This product has transformed how we work. Highly recommended!',
    submittedAt: new Date(),
  },
  {
    id: 2,
    reviewerName: 'Michael Chen',
    reviewerCompany: 'StartupXYZ',
    reviewerRole: 'CTO',
    reviewerAvatar: null,
    rating: 5,
    content: 'Outstanding quality and support. Worth every penny.',
    submittedAt: new Date(),
  },
  {
    id: 3,
    reviewerName: 'Emily Davis',
    reviewerCompany: 'DesignHub',
    reviewerRole: 'Product Manager',
    reviewerAvatar: null,
    rating: 4,
    content: 'Great experience overall. The team is very responsive.',
    submittedAt: new Date(),
  },
];

export function WallOfLovePreview({ config, testimonials }: WallOfLovePreviewProps) {
  const displayTestimonials = testimonials || sampleTestimonials;
  const isDark = config.theme === 'dark';

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const containerStyle = {
    backgroundColor: config.backgroundColor || (isDark ? '#1a1a1a' : '#ffffff'),
    color: config.textColor || (isDark ? '#ffffff' : '#000000'),
  };

  const getLayoutClass = () => {
    switch (config.layout) {
      case 'masonry':
        return 'columns-1 md:columns-2 lg:columns-3 gap-4';
      case 'carousel':
        return 'flex overflow-x-auto gap-4 pb-4';
      default:
        return 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4';
    }
  };

  return (
    <div
      className="p-6 rounded-lg border min-h-[400px]"
      style={containerStyle}
    >
      <div className={getLayoutClass()}>
        {displayTestimonials.map((testimonial) => (
          <Card
            key={testimonial.id}
            className={`${config.layout === 'carousel' ? 'min-w-[300px]' : ''} ${
              config.layout === 'masonry' ? 'mb-4 break-inside-avoid' : ''
            }`}
            style={{
              backgroundColor: isDark ? '#2a2a2a' : '#ffffff',
              borderColor: config.accentColor || (isDark ? '#3a3a3a' : '#e5e5e5'),
            }}
          >
            <CardContent className="pt-6">
              <div className="flex items-start gap-3 mb-4">
                <Avatar>
                  {testimonial.reviewerAvatar && (
                    <AvatarImage src={testimonial.reviewerAvatar} />
                  )}
                  <AvatarFallback>{getInitials(testimonial.reviewerName)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="font-semibold">{testimonial.reviewerName}</div>
                  {config.showCompany && testimonial.reviewerCompany && (
                    <div className="text-sm opacity-70">
                      {testimonial.reviewerRole} at {testimonial.reviewerCompany}
                    </div>
                  )}
                </div>
              </div>

              {config.showRating && (
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < testimonial.rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              )}

              <p className="text-sm leading-relaxed mb-3">{testimonial.content}</p>

              {config.showDate && (
                <div className="text-xs opacity-60">
                  {new Date(testimonial.submittedAt).toLocaleDateString()}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
