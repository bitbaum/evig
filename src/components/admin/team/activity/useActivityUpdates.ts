'use client';

/**
 * Activity Updates Hooks
 *
 * Data fetching and mutation hooks for activity updates
 */

import { useState, useCallback } from 'react';
import { apiFetch } from '@/lib/api/client';
// ============================================================================
// Activity Updates Mutations
// ============================================================================

interface UseActivityUpdateMutationsReturn {
  saving: boolean;
  error: string | null;
  createUpdate: (data: {
    update_type: string;
    title: string;
    description?: string | null;
    category?: string | null;
    visibility?: string;
    occurred_at?: string;
  }) => Promise<{ id: string } | null>;
  editUpdate: (
    id: string,
    data: Partial<{
      update_type: string;
      title: string;
      description: string | null;
      category: string | null;
      visibility: string;
      occurred_at: string;
    }>,
  ) => Promise<boolean>;
  deleteUpdate: (id: string) => Promise<boolean>;
}

export function useActivityUpdateMutations(): UseActivityUpdateMutationsReturn {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createUpdate = useCallback(
    async (data: {
      update_type: string;
      title: string;
      description?: string | null;
      category?: string | null;
      visibility?: string;
      occurred_at?: string;
    }) => {
      setSaving(true);
      setError(null);

      try {
        const result = await apiFetch<{ id: string }>('/api/admin/team/activity/updates', {
          method: 'POST',
          body: data,
        });

        if (!result.success) {
          throw new Error(result.error || 'Fehler beim Erstellen');
        }

        return result.data as { id: string };
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unbekannter Fehler');
        return null;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const editUpdate = useCallback(
    async (
      id: string,
      data: Partial<{
        update_type: string;
        title: string;
        description: string | null;
        category: string | null;
        visibility: string;
        occurred_at: string;
      }>,
    ) => {
      setSaving(true);
      setError(null);

      try {
        const result = await apiFetch<void>(`/api/admin/team/activity/updates/${id}`, {
          method: 'PUT',
          body: data,
        });

        if (!result.success) {
          throw new Error(result.error || 'Fehler beim Aktualisieren');
        }

        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unbekannter Fehler');
        return false;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const deleteUpdate = useCallback(async (id: string) => {
    setSaving(true);
    setError(null);

    try {
      const result = await apiFetch<void>(`/api/admin/team/activity/updates/${id}`, {
        method: 'DELETE',
      });

      if (!result.success) {
        throw new Error(result.error || 'Fehler beim Löschen');
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unbekannter Fehler');
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  return { saving, error, createUpdate, editUpdate, deleteUpdate };
}
