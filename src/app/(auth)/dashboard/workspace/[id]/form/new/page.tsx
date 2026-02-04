'use client';

import { FormBuilder } from '@/components/clientproof/FormBuilder';
import { FormSuccessModal } from '@/components/clientproof/FormSuccessModal';
import { Button } from '@/components/ui/button';
import { api } from '@/trpc/react';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';

export default function NewFormPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = Number(params.id);
  const [createdForm, setCreatedForm] = useState<{
    id: number;
    slug: string;
    title: string;
    isActive: boolean;
  } | null>(null);

  const utils = api.useUtils();

  const createForm = api.form.create.useMutation({
    onSuccess: (form) => {
      // Store the created form data to show in the modal
      if (form) {
        setCreatedForm({
          id: form.id,
          slug: form.slug,
          title: form.title,
          isActive: form.isActive,
        });
      }
      // Invalidate forms list to refetch with the new form
      utils.form.list.invalidate({ workspaceId });
      utils.workspace.getById.invalidate({ id: workspaceId });
    },
  });

  const handleSave = (data: {
    title: string;
    description: string;
    productName: string;
    productDescription: string;
    customQuestions: any[];
  }) => {
    createForm.mutate({
      workspaceId,
      title: data.title,
      description: data.description || undefined,
      productName: data.productName,
      productDescription: data.productDescription || undefined,
      customQuestions: data.customQuestions,
    });
  };

  const handleModalClose = () => {
    setCreatedForm(null);
    router.push(`/dashboard/workspace/${workspaceId}`);
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Link href={`/dashboard/workspace/${workspaceId}`}>
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Workspace
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Create Review Form</h1>
          <p className="text-muted-foreground mt-2">
            Build a custom form to collect testimonials from your clients
          </p>
        </div>

        <FormBuilder onSave={handleSave} isSaving={createForm.isPending} />

        {createdForm && (
          <FormSuccessModal
            open={!!createdForm}
            onClose={handleModalClose}
            formId={createdForm.id}
            formSlug={createdForm.slug}
            formTitle={createdForm.title}
            initialIsActive={createdForm.isActive}
          />
        )}
      </div>
    </div>
  );
}
