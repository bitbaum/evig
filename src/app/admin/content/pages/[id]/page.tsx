'use client';

import { useParams } from 'next/navigation';
import { adminInteractive } from '@/lib/admin-ui';
import Link from 'next/link';
import { ArrowLeft, AlertCircle, CheckCircle, Eye } from 'lucide-react';
import Heading from '@/components/admin/AdminHeading';
import { StaticPageForm } from '../StaticPageForm';
import { ROUTES } from '@/config/routes';
import { useEditStaticPage } from '@/hooks/useEditStaticPage';

export default function EditStaticPagePage() {
  const params = useParams();
  const pageId = params.id as string;

  const {
    session,
    sessionStatus,
    router,
    loading,
    saving,
    error,
    success,
    formData,
    setFormData,
    handleSubmit,
  } = useEditStaticPage(pageId);

  if (sessionStatus === 'loading' || loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <div className="h-5 w-5 bg-surface-overlay rounded-sm animate-pulse"></div>
          <div className="h-8 bg-surface-overlay rounded-sm w-1/3 animate-pulse"></div>
        </div>
        <div className="bg-surface-base rounded-xl shadow-xs border border-subtle p-8">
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

  if (error && !formData.title) {
    return (
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <Link
            href={ROUTES.admin.contentPages}
            className={`p-2 ${adminInteractive.rowHover} rounded-lg transition-colors`}
          >
            <ArrowLeft className="w-5 h-5 text-text-secondary" />
          </Link>
          <Heading level={1} className="text-2xl font-bold text-text-primary">
            Seite bearbeiten
          </Heading>
        </div>
        <div className="bg-surface-base rounded-xl shadow-xs border p-8 text-center">
          <AlertCircle className="w-12 h-12 text-error-400 mx-auto mb-4" />
          <Heading level={2} className="text-lg font-medium text-text-primary mb-2">
            {error}
          </Heading>
          <Link
            href={ROUTES.admin.contentPages}
            className="inline-flex items-center text-action hover:text-action mt-4"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Zurück zu Statische Seiten
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href={ROUTES.admin.contentPages}
            className={`p-2 ${adminInteractive.rowHover} rounded-lg transition-colors`}
          >
            <ArrowLeft className="w-5 h-5 text-text-secondary" />
          </Link>
          <div>
            <Heading level={1} className="text-2xl font-bold text-text-primary">
              Seite bearbeiten
            </Heading>
            <p className="text-text-secondary mt-1">{formData.title || 'Unbenannt'}</p>
          </div>
        </div>
        {formData.slug && (
          <Link
            href={`/${formData.slug}`}
            target="_blank"
            className={`inline-flex items-center gap-2 px-4 py-2 border border-default rounded-lg text-sm text-text-secondary ${adminInteractive.rowHover} transition-colors`}
          >
            <Eye className="w-4 h-4" />
            Vorschau
          </Link>
        )}
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800/30 rounded-lg p-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-error-600 dark:text-error-400 shrink-0" />
          <p className="text-error-800 dark:text-error-400">{error}</p>
        </div>
      )}
      {success && (
        <div className="bg-action-muted border border-strong rounded-lg p-4 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-action shrink-0" />
          <p className="text-action">{success}</p>
        </div>
      )}

      <StaticPageForm
        formData={formData}
        setFormData={setFormData}
        saving={saving}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
