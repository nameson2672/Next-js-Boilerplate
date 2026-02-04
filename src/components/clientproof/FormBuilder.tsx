'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { GripVertical, Plus, X } from 'lucide-react';
import { useState } from 'react';

interface CustomQuestion {
  id: string;
  question: string;
  type: 'text' | 'textarea';
  required: boolean;
}

interface FormBuilderProps {
  initialData?: {
    title: string;
    description: string;
    productName: string;
    productDescription: string;
    customQuestions: CustomQuestion[];
  };
  onSave: (data: {
    title: string;
    description: string;
    productName: string;
    productDescription: string;
    customQuestions: CustomQuestion[];
  }) => void;
  isSaving?: boolean;
}

export function FormBuilder({ initialData, onSave, isSaving }: FormBuilderProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [productName, setProductName] = useState(initialData?.productName || '');
  const [productDescription, setProductDescription] = useState(initialData?.productDescription || '');
  const [customQuestions, setCustomQuestions] = useState<CustomQuestion[]>(
    initialData?.customQuestions || []
  );

  const addQuestion = () => {
    setCustomQuestions([
      ...customQuestions,
      { id: Date.now().toString(), question: '', type: 'text', required: false },
    ]);
  };

  const removeQuestion = (id: string) => {
    setCustomQuestions(customQuestions.filter((q) => q.id !== id));
  };

  const updateQuestion = (id: string, field: keyof CustomQuestion, value: string | boolean) => {
    setCustomQuestions(
      customQuestions.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      description,
      productName,
      productDescription,
      customQuestions,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Form Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Form Title *</Label>
            <Input
              id="title"
              placeholder="Product Feedback Form"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Form Description</Label>
            <Textarea
              id="description"
              placeholder="Tell us about your experience with our product"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Product Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="productName">Product Name *</Label>
            <Input
              id="productName"
              placeholder="My Awesome Product"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="productDescription">Product Description</Label>
            <Textarea
              id="productDescription"
              placeholder="Brief description of the product"
              value={productDescription}
              onChange={(e) => setProductDescription(e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Custom Questions</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {customQuestions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No custom questions yet. Add questions to collect specific feedback.
            </p>
          ) : (
            customQuestions.map((question, index) => (
              <div key={question.id} className="flex gap-2 items-start p-4 border rounded-lg">
                <GripVertical className="h-5 w-5 text-muted-foreground mt-2" />
                <div className="flex-1 space-y-3">
                  <div className="grid gap-2">
                    <Label>Question {index + 1}</Label>
                    <Input
                      placeholder="What did you like most about our product?"
                      value={question.question}
                      onChange={(e) => updateQuestion(question.id, 'question', e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Answer Type</Label>
                    <Select
                      value={question.type}
                      onValueChange={(value) => updateQuestion(question.id, 'type', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Short Text</SelectItem>
                        <SelectItem value="textarea">Long Text</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`required-${question.id}`}
                      checked={question.required}
                      onCheckedChange={(checked) => updateQuestion(question.id, 'required', checked === true)}
                    />
                    <Label htmlFor={`required-${question.id}`} className="text-sm font-normal cursor-pointer">
                      Required question
                    </Label>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeQuestion(question.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isSaving || !title.trim() || !productName.trim()}>
          {isSaving ? 'Saving...' : 'Save Form'}
        </Button>
      </div>
    </form>
  );
}
