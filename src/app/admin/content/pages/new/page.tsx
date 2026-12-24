'use client';

import { useState, Suspense } from 'react';
import { adminInteractive } from '@/lib/admin-ui';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api/client';
import Heading from '@/components/admin/AdminHeading';
import { StaticPageForm } from '../StaticPageForm';
import { ROUTES } from '@/config/routes';

function NewStaticPageContent() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: searchParams.get('title') || '',
    slug: searchParams.get('slug') || '',
    content: '',
    is_published: false,
    seo_title: '',
    seo_description: '',
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!formData.title.trim() || !formData.slug.trim()) {
      setError('Titel und URL-Slug sind erforderlich');
      return;
    }

    setSaving(true);
    const result = await apiFetch<void>('/api/admin/pages', {
      method: 'POST',
      body: formData,
    });
    setSaving(false);

    if (result.success) {
      router.push('/admin/content/pages');
    } else {
      setError(result.error || 'Fehler beim Erstellen der Seite');
    }
  }

  if (sessionStatus === 'loading') {
    return (
      <div className="space-y-8">
        <div className="h-8 bg-surface-overlay rounded-sm w-1/3 animate-pulse"></div>
        <div className="bg-surface-base rounded-xl shadow-xs border p-8">
          <div className="animate-pulse space-y-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 bg-surface-overlay rounded-sm"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    router.push('/auth/login');
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href={ROUTES.admin.contentPages}
          className={`p-2 ${adminInteractive.rowHover} rounded-lg transition-colors`}
        >
          <ArrowLeft className="w-5 h-5 text-text-secondary" />
        </Link>
        <div>
          <Heading level={1} className="text-2xl font-bold text-text-primary">
            Neue Seite erstellen
          </Heading>
          <p className="text-text-secondary mt-1">Erstelle eine neue statische Seite</p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800/30 rounded-lg p-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-error-600 dark:text-error-400 shrink-0" />
          <p className="text-error-800 dark:text-error-400">{error}</p>
        </div>
      )}

      <StaticPageForm
        isNew
        formData={formData}
        setFormData={setFormData}
        saving={saving}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

function NewStaticPageFallback() {
  return (
    <div className="space-y-8">
      <div className="h-8 bg-surface-overlay rounded-sm w-1/3 animate-pulse"></div>
      <div className="bg-surface-base rounded-xl shadow-xs border p-8">
        <div className="animate-pulse space-y-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 bg-surface-overlay rounded-sm"></div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function NewStaticPagePage() {
  return (
    <Suspense fallback={<NewStaticPageFallback />}>
      <NewStaticPageContent />
    </Suspense>
  );
}
