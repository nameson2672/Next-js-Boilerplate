'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/trpc/react';
import { CheckCircle, Loader2, Star } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';

export default function PublicFormPage() {
  const params = useParams();
  const formSlug = params.slug as string;

  const { data: form, isLoading } = api.form.getBySlug.useQuery({ slug: formSlug });
  const [submitted, setSubmitted] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);

  const submitTestimonial = api.testimonial.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const customAnswers: Record<string, string> = {};
    if (form?.customQuestions) {
      form.customQuestions.forEach((q: any) => {
        const answer = formData.get(`custom_${q.id}`) as string;
        if (answer) {
          customAnswers[q.question] = answer;
        }
      });
    }

    submitTestimonial.mutate({
      formSlug,
      reviewerName: formData.get('name') as string,
      reviewerEmail: (formData.get('email') as string) || undefined,
      reviewerCompany: (formData.get('company') as string) || undefined,
      reviewerRole: (formData.get('role') as string) || undefined,
      reviewerAvatar: (formData.get('avatar') as string) || undefined,
      rating,
      content: formData.get('content') as string,
      customAnswers: Object.keys(customAnswers).length > 0 ? customAnswers : undefined,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h2 className="text-2xl font-bold mb-2">Form not found</h2>
        <p className="text-muted-foreground">This form doesn't exist or has been removed</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
        <h2 className="text-3xl font-bold mb-2">Thank you!</h2>
        <p className="text-muted-foreground text-center max-w-md">
          Your testimonial has been submitted successfully. We appreciate your feedback!
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">{form.title}</CardTitle>
            {form.description && <CardDescription className="text-base mt-2">{form.description}</CardDescription>}
            {form.productName && (
              <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                <h3 className="font-semibold text-lg">{form.productName}</h3>
                {form.productDescription && (
                  <p className="text-sm text-muted-foreground mt-1">{form.productDescription}</p>
                )}
              </div>
            )}
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Rating */}
              <div className="grid gap-2">
                <Label>Rating *</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-8 w-8 ${
                          star <= (hoveredRating || rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Testimonial Content */}
              <div className="grid gap-2">
                <Label htmlFor="content">Your Testimonial *</Label>
                <Textarea
                  id="content"
                  name="content"
                  placeholder="Share your experience..."
                  rows={5}
                  required
                />
              </div>

              {/* Reviewer Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input id="name" name="name" placeholder="John Doe" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" placeholder="john@example.com" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="company">Company</Label>
                  <Input id="company" name="company" placeholder="Acme Inc" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="role">Role</Label>
                  <Input id="role" name="role" placeholder="CEO" />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="avatar">Avatar URL</Label>
                <Input id="avatar" name="avatar" type="url" placeholder="https://example.com/avatar.jpg" />
              </div>

              {/* Custom Questions */}
              {form.customQuestions && form.customQuestions.length > 0 && (
                <div className="space-y-4 pt-4 border-t">
                  <h3 className="font-semibold">Additional Questions</h3>
                  {form.customQuestions.map((question: any) => (
                    <div key={question.id} className="grid gap-2">
                      <Label htmlFor={`custom_${question.id}`}>{question.question}</Label>
                      {question.type === 'textarea' ? (
                        <Textarea
                          id={`custom_${question.id}`}
                          name={`custom_${question.id}`}
                          rows={3}
                        />
                      ) : (
                        <Input
                          id={`custom_${question.id}`}
                          name={`custom_${question.id}`}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={submitTestimonial.isPending}>
                {submitTestimonial.isPending ? 'Submitting...' : 'Submit Testimonial'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
