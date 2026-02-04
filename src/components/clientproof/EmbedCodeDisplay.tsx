'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface EmbedCodeDisplayProps {
  wallSlug: string;
  previewUrl: string;
}

export function EmbedCodeDisplay({ wallSlug, previewUrl }: EmbedCodeDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [width, setWidth] = useState('100%');
  const [height, setHeight] = useState('600px');

  const embedCode = `<iframe
  src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/embed/wall/${wallSlug}"
  width="${width}"
  height="${height}"
  frameborder="0"
  style="border: none; border-radius: 8px;"
  title="Wall of Love"
></iframe>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Embed Code</CardTitle>
        <CardDescription>
          Copy this code and paste it into your website to display your Wall of Love
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="width">Width</Label>
            <Input
              id="width"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              placeholder="100%"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="height">Height</Label>
            <Input
              id="height"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="600px"
            />
          </div>
        </div>

        <div className="relative">
          <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
            <code>{embedCode}</code>
          </pre>
          <Button
            size="sm"
            variant="secondary"
            className="absolute top-2 right-2"
            onClick={copyToClipboard}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2" />
                Copy Code
              </>
            )}
          </Button>
        </div>

        <div className="pt-4 border-t">
          <Label className="mb-2 block">Preview URL</Label>
          <div className="flex gap-2">
            <Input value={previewUrl} readOnly className="font-mono text-sm" />
            <Button
              variant="outline"
              onClick={() => window.open(previewUrl, '_blank')}
            >
              Open
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
