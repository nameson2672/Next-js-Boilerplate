'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

interface WallConfig {
  theme: string;
  layout: string;
  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;
  maxTestimonials?: number;
  filterByRating?: number;
  showRating: boolean;
  showDate: boolean;
  showCompany: boolean;
}

interface WallOfLoveCustomizerProps {
  config: WallConfig;
  onChange: (config: WallConfig) => void;
}

export function WallOfLoveCustomizer({ config, onChange }: WallOfLoveCustomizerProps) {
  const updateConfig = (updates: Partial<WallConfig>) => {
    onChange({ ...config, ...updates });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Theme & Layout</CardTitle>
          <CardDescription>Choose the visual style for your wall</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="theme">Theme</Label>
            <Select
              value={config.theme}
              onValueChange={(value) => updateConfig({ theme: value })}
            >
              <SelectTrigger id="theme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="layout">Layout</Label>
            <Select
              value={config.layout}
              onValueChange={(value) => updateConfig({ layout: value })}
            >
              <SelectTrigger id="layout">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="grid">Grid</SelectItem>
                <SelectItem value="masonry">Masonry</SelectItem>
                <SelectItem value="carousel">Carousel</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {config.theme === 'custom' && (
        <Card>
          <CardHeader>
            <CardTitle>Custom Colors</CardTitle>
            <CardDescription>Customize the color scheme</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="backgroundColor">Background Color</Label>
              <div className="flex gap-2">
                <Input
                  id="backgroundColor"
                  type="color"
                  value={config.backgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig({ backgroundColor: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={config.backgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig({ backgroundColor: e.target.value })}
                  placeholder="#ffffff"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="textColor">Text Color</Label>
              <div className="flex gap-2">
                <Input
                  id="textColor"
                  type="color"
                  value={config.textColor || '#000000'}
                  onChange={(e) => updateConfig({ textColor: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={config.textColor || '#000000'}
                  onChange={(e) => updateConfig({ textColor: e.target.value })}
                  placeholder="#000000"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="accentColor">Accent Color</Label>
              <div className="flex gap-2">
                <Input
                  id="accentColor"
                  type="color"
                  value={config.accentColor || '#3b82f6'}
                  onChange={(e) => updateConfig({ accentColor: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={config.accentColor || '#3b82f6'}
                  onChange={(e) => updateConfig({ accentColor: e.target.value })}
                  placeholder="#3b82f6"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Display Options</CardTitle>
          <CardDescription>Control what information to show</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="showRating">Show Rating</Label>
            <Switch
              id="showRating"
              checked={config.showRating}
              onCheckedChange={(checked) => updateConfig({ showRating: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="showDate">Show Date</Label>
            <Switch
              id="showDate"
              checked={config.showDate}
              onCheckedChange={(checked) => updateConfig({ showDate: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="showCompany">Show Company</Label>
            <Switch
              id="showCompany"
              checked={config.showCompany}
              onCheckedChange={(checked) => updateConfig({ showCompany: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter which testimonials to display</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="maxTestimonials">
              Max Testimonials: {config.maxTestimonials || 'All'}
            </Label>
            <Slider
              id="maxTestimonials"
              min={0}
              max={50}
              step={5}
              value={[config.maxTestimonials || 0]}
              onValueChange={([value]) =>
                updateConfig({ maxTestimonials: value === 0 ? undefined : value })
              }
            />
            <p className="text-xs text-muted-foreground">
              {config.maxTestimonials
                ? `Show up to ${config.maxTestimonials} testimonials`
                : 'Show all testimonials'}
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="filterByRating">
              Minimum Rating: {config.filterByRating || 'All'}
            </Label>
            <Slider
              id="filterByRating"
              min={0}
              max={5}
              step={1}
              value={[config.filterByRating || 0]}
              onValueChange={([value]) =>
                updateConfig({ filterByRating: value === 0 ? undefined : value })
              }
            />
            <p className="text-xs text-muted-foreground">
              {config.filterByRating
                ? `Show only ${config.filterByRating}+ star reviews`
                : 'Show all ratings'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
