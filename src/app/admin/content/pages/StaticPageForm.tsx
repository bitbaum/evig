'use client';

import { Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import type { Dispatch, FormEvent, SetStateAction } from 'react';
import Heading from '@/components/admin/AdminHeading';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ROUTES } from '@/config/routes';
import { adminInteractive } from '@/lib/admin-ui';
import { generateSlug } from '@/lib/utils/slug';

export interface StaticPageFormData {
  title: string;
  slug: string;
  content: string;
  is_published: boolean;
  seo_title: string;
  seo_description: string;
}

/** The fields of a static page, for a new one and for an existing one. */
export function StaticPageForm({
  formData,
  setFormData,
  saving,
  isNew = false,
  onSubmit,
}: {
  formData: StaticPageFormData;
  setFormData: Dispatch<SetStateAction<StaticPageFormData>>;
  saving: boolean;
  isNew?: boolean;
  onSubmit: (event: FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="bg-surface-base rounded-xl shadow-xs border border-subtle p-6 space-y-6">
        {/* Title */}
        <FormField label="Titel" required htmlFor="page-title">
          <Input
            id="page-title"
            type="text"
            value={formData.title}
            onChange={(e) => {
              const title = e.target.value;
              setFormData((prev) => ({
                ...prev,
                title,
                slug: isNew && !prev.slug ? generateSlug(title) : prev.slug,
              }));
            }}
            placeholder="z.B. Über uns"
            required
            autoFocus={isNew}
          />
        </FormField>

        {/* Slug */}
        <FormField label="URL-Slug" required>
          <div className="flex gap-2">
            <div className="flex items-center px-3 bg-surface-raised border border-r-0 border-default rounded-l-lg text-sm text-text-tertiary">
              /
            </div>
            <Input
              type="text"
              value={formData.slug}
              onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
              className="flex-1 rounded-l-none"
              placeholder="ueber-uns"
              required
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFormData((prev) => ({ ...prev, slug: generateSlug(prev.title) }))}
              className={`px-3 py-2 text-sm border border-default rounded-lg ${adminInteractive.rowHover} text-text-secondary`}
            >
              Generieren
            </Button>
          </div>
        </FormField>

        {/* Content */}
        <FormField label="Inhalt">
          <Textarea
            value={formData.content}
            onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
            rows={15}
            className="font-mono text-sm"
            placeholder="HTML oder Markdown Inhalt..."
          />
        </FormField>

        {/* Published */}
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="is_published"
            checked={formData.is_published}
            onChange={(e) => setFormData((prev) => ({ ...prev, is_published: e.target.checked }))}
            className="w-4 h-4 text-action border-default rounded-sm focus:ring-action"
          />
          <label htmlFor="is_published" className="text-sm font-medium text-text-secondary">
            {isNew ? 'Sofort veröffentlichen' : 'Veröffentlicht'}
          </label>
        </div>
      </div>

      {/* SEO Section */}
      <div className="bg-surface-base rounded-xl shadow-xs border border-subtle p-6 space-y-6">
        <Heading level={2} className="text-lg font-semibold text-text-primary">
          SEO
        </Heading>

        <FormField label="SEO Titel" htmlFor="seo-title">
          <Input
            id="seo-title"
            type="text"
            value={formData.seo_title}
            onChange={(e) => setFormData((prev) => ({ ...prev, seo_title: e.target.value }))}
            placeholder={formData.title || 'Wird vom Titel übernommen'}
          />
        </FormField>

        <FormField label="SEO Beschreibung">
          <Textarea
            value={formData.seo_description}
            onChange={(e) => setFormData((prev) => ({ ...prev, seo_description: e.target.value }))}
            rows={3}
            placeholder="Kurze Beschreibung für Suchmaschinen..."
          />
        </FormField>
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-3">
        <Link
          href={ROUTES.admin.contentPages}
          className={`px-4 py-2 border border-default rounded-lg text-sm font-medium text-text-secondary ${adminInteractive.rowHover} transition-colors`}
        >
          Abbrechen
        </Link>
        <Button type="submit" disabled={saving} variant="primary" className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isNew ? 'Seite erstellen' : 'Speichern'}
        </Button>
      </div>
    </form>
  );
}
