'use client';

import { useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import {
  CommentRefused,
  CommentThread,
  type CommentItem,
  type CommentTransport,
} from '@bitbaum/chatkit/react';
import { apiFetch } from '@/lib/api/client';
import { getPathname } from '@/i18n/navigation';
import { transcribeForHirn } from '@/lib/hirn/transcribe-client';
import { ROUTES } from '@/config/routes';

interface Comment {
  id: string;
  body: string;
  createdAt: string | null;
  userId: string;
  authorName: string | null;
  authorImage: string | null;
}

function toItem(c: Comment, anon: string): CommentItem {
  return {
    id: c.id,
    author: c.authorName || anon,
    body: c.body,
    // The column defaults to now; a missing one is a just-written row.
    createdAt: c.createdAt ?? new Date(),
  };
}

/**
 * The conversation under a blog post: `@bitbaum/chatkit`'s `CommentThread`
 * (fleet rule: comment threads are chatkit's). The thread owns the list, the
 * box with its microphone, the optimistic removal and every failure message;
 * evig owns `/api/blog/[slug]/comments` and who may remove what (the author,
 * staff).
 */
export default function BlogComments({ slug }: { slug: string }) {
  const t = useTranslations('blog.comments');
  const locale = useLocale();
  const { data: session } = useSession();
  const anon = t('anon');
  const [comments, setComments] = useState<CommentItem[] | null>(null);
  /** Who wrote which comment, for `canRemove`; posted ones are added. */
  const owners = useRef(new Map<string, string>());

  useEffect(() => {
    let active = true;
    apiFetch<{ comments: Comment[] }>(`/api/blog/${slug}/comments`).then((res) => {
      if (!active) return;
      const list = res.data?.comments ?? [];
      for (const c of list) owners.current.set(c.id, c.userId);
      setComments(list.map((c) => toItem(c, anon)));
    });
    return () => {
      active = false;
    };
  }, [slug, anon]);

  const transport: CommentTransport = {
    post: async (text) => {
      const res = await apiFetch<{ comment: Comment }>(`/api/blog/${slug}/comments`, {
        method: 'POST',
        body: { body: text },
      });
      const comment = res.data?.comment;
      if (!comment) throw new CommentRefused(res.error || t('error'));
      owners.current.set(comment.id, comment.userId);
      return toItem(comment, anon);
    },
    remove: async (id) => {
      const res = await apiFetch(`/api/blog/comments/${id}`, { method: 'DELETE' });
      if (res.error) throw new CommentRefused(res.error);
    },
  };

  const user = session?.user;
  const viewer = user ? { name: user.name || anon } : null;
  const canRemove = (c: CommentItem) =>
    Boolean(user?.isStaff) || (Boolean(user?.id) && owners.current.get(c.id) === user?.id);

  const loginHref = `${getPathname({ href: ROUTES.public.login, locale })}?callbackUrl=${encodeURIComponent(
    getPathname({ href: `/blog/${slug}`, locale }),
  )}`;

  return (
    <section className="mx-auto max-w-[720px] px-4 pb-20 sm:px-6">
      <div className="border-t border-subtle pt-10">
        {comments === null ? (
          <p className="text-sm text-text-tertiary">…</p>
        ) : (
          <CommentThread
            comments={comments}
            transport={transport}
            viewer={viewer}
            signInHref={loginHref}
            canRemove={canRemove}
            voice={user ? { transcribe: transcribeForHirn } : undefined}
            locale={locale}
            timeZone="Europe/Zurich"
            labels={{
              count: (n) => t('count', { count: n }),
              placeholder: t('placeholder'),
              ariaLabel: t('placeholder'),
              send: t('submit'),
              signIn: t('loginPrompt'),
              remove: t('delete'),
              postFailed: t('error'),
              removeFailed: t('removeFailed'),
              postedAs: (name) => t('postedAs', { name }),
            }}
          />
        )}
      </div>
    </section>
  );
}
