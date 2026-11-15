'use client';
/**
 * VoteAIAdvisor — AI consultation panel for voters.
 *
 * Appears on both admin/dashboard voting pages and the public /vote/[id] page.
 * Lets voters ask the AI about what a decision means, what the implications are,
 * and how the voting method works — before casting their vote. The chat is the
 * shared `AIAdvisorChat` (chatkit); the prompt stays `/api/ai/vote-advisor`'s.
 */

import { AIAdvisorChat } from '@/components/ai/AIAdvisorChat';
import { VOTING_ADVISOR_PROMPTS } from '@/lib/ai/config/prompts';

interface Option {
  label: string;
  description?: string;
}

interface VoteAIAdvisorProps {
  title: string;
  description: string;
  background?: string | null;
  votingMethod: string;
  options?: Option[];
  /** Start expanded. Defaults to false so it doesn't push the ballot below the fold on mobile. */
  defaultExpanded?: boolean;
}

export function VoteAIAdvisor({
  title,
  description,
  background,
  votingMethod,
  options,
  defaultExpanded = false,
}: VoteAIAdvisorProps) {
  return (
    <AIAdvisorChat
      heading="KI-Beratung — Frag die KI zu dieser Abstimmung"
      endpoint="/api/ai/vote-advisor"
      quickQuestions={Object.values(VOTING_ADVISOR_PROMPTS.quickQuestions)}
      placeholder="Stelle eine eigene Frage zu dieser Abstimmung..."
      hint="Die KI ist unparteiisch und empfiehlt keine Abstimmungsposition. Sie hilft dir, die Entscheidung besser zu verstehen."
      defaultExpanded={defaultExpanded}
      buildBody={(question) => ({
        title,
        description,
        background: background || undefined,
        votingMethod,
        options: options?.map((o) => ({ label: o.label, description: o.description })),
        question,
      })}
    />
  );
}
