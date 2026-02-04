'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Check, Mail, MoreVertical, Star, User, X } from 'lucide-react';

interface TestimonialCardProps {
  testimonial: {
    id: number;
    reviewerName: string;
    reviewerEmail: string | null;
    reviewerCompany: string | null;
    reviewerRole: string | null;
    reviewerAvatar: string | null;
    rating: number;
    content: string;
    tags: string[] | null;
    isApproved: boolean;
    isPublished: boolean;
    submittedAt: Date;
  };
  onApprove?: (id: number, approved: boolean) => void;
  onPublish?: (id: number, published: boolean) => void;
  onDelete?: (id: number) => void;
}

export function TestimonialCard({
  testimonial,
  onApprove,
  onPublish,
  onDelete,
}: TestimonialCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <Avatar>
              {testimonial.reviewerAvatar && (
                <AvatarImage src={testimonial.reviewerAvatar} alt={testimonial.reviewerName} />
              )}
              <AvatarFallback>{getInitials(testimonial.reviewerName)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CardTitle className="text-base">{testimonial.reviewerName}</CardTitle>
              <CardDescription className="flex flex-col gap-1 mt-1">
                {testimonial.reviewerRole && testimonial.reviewerCompany && (
                  <span className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {testimonial.reviewerRole} at {testimonial.reviewerCompany}
                  </span>
                )}
                {testimonial.reviewerEmail && (
                  <span className="flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {testimonial.reviewerEmail}
                  </span>
                )}
              </CardDescription>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onApprove && (
                <DropdownMenuItem
                  onClick={() => onApprove(testimonial.id, !testimonial.isApproved)}
                >
                  {testimonial.isApproved ? (
                    <>
                      <X className="h-4 w-4 mr-2" />
                      Unapprove
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Approve
                    </>
                  )}
                </DropdownMenuItem>
              )}
              {onPublish && (
                <DropdownMenuItem
                  onClick={() => onPublish(testimonial.id, !testimonial.isPublished)}
                  disabled={!testimonial.isApproved}
                >
                  {testimonial.isPublished ? 'Unpublish' : 'Publish'}
                </DropdownMenuItem>
              )}
              {onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onDelete(testimonial.id)}
                    className="text-destructive"
                  >
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < testimonial.rating
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-muted-foreground'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {new Date(testimonial.submittedAt).toLocaleDateString()}
          </span>
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-sm leading-relaxed">{testimonial.content}</p>

        <div className="flex flex-wrap gap-2 mt-4">
          {testimonial.isApproved && (
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <Check className="h-3 w-3 mr-1" />
              Approved
            </Badge>
          )}
          {testimonial.isPublished && (
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Published
            </Badge>
          )}
          {testimonial.tags?.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
