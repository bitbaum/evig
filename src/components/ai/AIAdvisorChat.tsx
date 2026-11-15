'use client';

/**
 * AIAdvisorChat — shared collapsed "ask the AI about this thing" card.
 *
 * One component for every advisor surface (protocols, tasks, …): quick
 * question starters, a free-text question, the answers as a thread. The
 * caller provides the endpoint and the context body; the endpoint returns
 * { analysis: string } (see /api/ai/protocol-advisor, /api/ai/task-advisor).
 *
 * The chat is `@bitbaum/chatkit` (`ChatThread` + `Composer`, fleet rule):
 * evig keeps the endpoints and their prompts; each question is sent on its
 * own with the thing's context, as before.
 */

import '@bitbaum/chatkit/styles.css';
import { useContext, useRef, useState } from 'react';
import { SessionContext } from 'next-auth/react';
import { ChatStarters, ChatThread, Composer, type ChatMessageData } from '@bitbaum/chatkit/react';
import { Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { apiFetch } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { useChatLabels } from '@/components/chat/useChatLabels';
import { transcribeForHirn } from '@/lib/hirn/transcribe-client';

export interface AIQuickQuestion {
  label: string;
  question: string;
}

interface AIAdvisorChatProps {
  /** Header line, e.g. "KI-Assistent — Frag die KI zu diesem Protokoll". */
  heading: string;
  /** POST endpoint returning { analysis: string }. */
  endpoint: string;
  /** Context fields merged into the request body alongside { question }. */
  buildBody: (question: string) => Record<string, unknown>;
  quickQuestions: AIQuickQuestion[];
  placeholder: string;
  /** Small-print reminder under the answer area. */
  hint: string;
  defaultExpanded?: boolean;
}

export function AIAdvisorChat({
  heading,
  endpoint,
  buildBody,
  quickQuestions,
  placeholder,
  hint,
  defaultExpanded = false,
}: AIAdvisorChatProps) {
  const labels = useChatLabels();
  // /api/hirn/transcribe serves accounts only; a signed-out voter keeps the browser's recogniser.
  const signedIn = useContext(SessionContext)?.status === 'authenticated';
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [turns, setTurns] = useState<ChatMessageData[]>([]);
  const [busy, setBusy] = useState(false);
  const [stopped, setStopped] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const nextId = useRef(0);
  const newId = (role: ChatMessageData['role']) => `${role}-${++nextId.current}`;

  async function run(thread: ChatMessageData[], question: string) {
    setTurns(thread);
    setBusy(true);
    setStopped(false);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const result = await apiFetch<{ analysis: string }>(endpoint, {
        method: 'POST',
        body: buildBody(question),
        signal: controller.signal,
      });
      if (controller.signal.aborted) {
        setStopped(true);
        return;
      }
      setTurns([
        ...thread,
        result.success && result.data
          ? { id: newId('assistant'), role: 'assistant', content: result.data.analysis }
          : {
              id: newId('assistant'),
              role: 'assistant',
              content: result.error || 'Fehler bei der KI-Analyse',
              failed: true,
            },
      ]);
    } catch {
      setTurns([
        ...thread,
        {
          id: newId('assistant'),
          role: 'assistant',
          content: 'Fehler bei der KI-Analyse',
          failed: true,
        },
      ]);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setBusy(false);
    }
  }

  function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return false;
    const base = turns.filter((turn) => !turn.failed);
    void run([...base, { id: newId('user'), role: 'user', content: q }], q);
    return true;
  }

  function retry() {
    if (busy) return;
    const lastUser = [...turns].reverse().find((turn) => turn.role === 'user');
    if (!lastUser) return;
    const upTo = turns.slice(0, turns.indexOf(lastUser) + 1).filter((turn) => !turn.failed);
    void run(upTo, lastUser.content);
  }

  const stop = () => abortRef.current?.abort();

  return (
    <div className="rounded-lg border border-info-200 bg-info-50 dark:border-info-500/20 dark:bg-info-500/6">
      <Button
        type="button"
        onClick={() => setExpanded(!expanded)}
        variant="ghost"
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        aria-expanded={expanded}
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-info-900 dark:text-info-200">
          <Sparkles className="w-4 h-4 text-info-600 dark:text-info-400 shrink-0" />
          {heading}
        </span>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-info-500 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-info-500 shrink-0" />
        )}
      </Button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          <div className="flex flex-col max-h-96">
            <ChatThread
              messages={turns}
              live={busy ? { status: 'Denkt nach…' } : null}
              stopped={stopped}
              onStop={stop}
              onRetry={retry}
              onReply={ask}
              share={{ title: heading }}
              labels={labels.thread}
              empty={
                <ChatStarters
                  starters={quickQuestions.map((q) => ({ label: q.label, prompt: q.question }))}
                  onPick={ask}
                />
              }
            />
          </div>

          <Composer
            onSend={(text) => ask(text)}
            placeholder={placeholder}
            ariaLabel={placeholder}
            sending={busy}
            onStop={stop}
            voice={signedIn ? { transcribe: transcribeForHirn } : undefined}
            labels={labels.composer}
            density="compact"
          />

          <p className="text-xs text-info-500 dark:text-info-400/70">{hint}</p>
        </div>
      )}
    </div>
  );
}
