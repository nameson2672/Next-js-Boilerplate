'use client';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { api } from '@/trpc/react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';

interface FormSuccessModalProps {
  open: boolean;
  onClose: () => void;
  formId: number;
  formSlug: string;
  formTitle: string;
  initialIsActive: boolean;
}

export function FormSuccessModal({
  open,
  onClose,
  formId,
  formSlug,
  formTitle,
  initialIsActive,
}: FormSuccessModalProps) {
  const [isActive, setIsActive] = useState(initialIsActive);
  const [copied, setCopied] = useState(false);
  const utils = api.useUtils();

  const toggleActive = api.form.toggleActive.useMutation({
    onSuccess: () => {
      utils.form.list.invalidate();
      utils.workspace.getById.invalidate();
    },
  });

  const formUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/form/${formSlug}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggle = (checked: boolean) => {
    setIsActive(checked);
    toggleActive.mutate({ id: formId, isActive: checked });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">🎉 Form Created Successfully!</DialogTitle>
          <DialogDescription>
            Your form "{formTitle}" has been created. Share the link below to start collecting testimonials.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Status Toggle */}
          <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
            <div className="space-y-0.5">
              <Label htmlFor="form-active" className="text-base font-medium">
                Form Status
              </Label>
              <p className="text-sm text-muted-foreground">
                {isActive
                  ? 'Form is live and accepting submissions'
                  : 'Form is inactive - enable to accept submissions'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  isActive
                    ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                }`}
              >
                {isActive ? 'Active' : 'Inactive'}
              </span>
              <Switch
                id="form-active"
                checked={isActive}
                onCheckedChange={handleToggle}
                disabled={toggleActive.isPending}
              />
            </div>
          </div>

          {/* Shareable URL */}
          <div className="space-y-2">
            <Label className="text-base font-medium">Shareable Link</Label>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-2 border rounded-md bg-muted/30">
                <code className="flex-1 text-sm truncate">{formUrl}</code>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopy}
                className="shrink-0"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => window.open(formUrl, '_blank')}
                className="shrink-0"
                disabled={!isActive}
                title={!isActive ? 'Activate form to preview' : 'Open in new tab'}
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
            {!isActive && (
              <p className="text-xs text-muted-foreground">
                💡 Enable the form to make it publicly accessible
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button onClick={onClose} className="w-full sm:w-auto">
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
