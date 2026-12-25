'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AdminButton } from '@/components/admin/AdminButton';
import { apiFetch } from '@/lib/api/client';

/** Has AI translate what is still only German. Asked for by a click, never by itself. */
export function TranslateButton({ id, missing }: { id: string; missing: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const translate = async () => {
    setBusy(true);
    const result = await apiFetch<{ missing: number }>(`/api/admin/workshops/${id}/translate`, {
      method: 'POST',
    });
    setBusy(false);
    const left = result.success ? (result.data?.missing ?? missing) : missing;
    if (left === 0) toast.success('Übersetzt.');
    else toast.error(`${left} Sprachen fehlen noch. Versuch es später nochmals.`);
    router.refresh();
  };

  return (
    <AdminButton
      variant="ghost"
      className="min-h-11"
      disabled={busy}
      onClick={translate}
      title={`${missing} Sprachen zeigen noch Deutsch`}
    >
      {busy ? 'Übersetzt …' : 'Übersetzen'}
    </AdminButton>
  );
}
