'use client';

import {
  forwardRef,
  useContext,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { SessionContext } from 'next-auth/react';
import {
  DictationField,
  type DictationFieldElement,
  type DictationFieldEvent,
  type DictationFieldInputProps,
} from '@bitbaum/chatkit/react';
import { transcribeForHirn } from '@/lib/hirn/transcribe-client';
import { useChatLabels } from '@/components/chat/useChatLabels';

/**
 * evig's prose box: `@bitbaum/chatkit`'s `DictationField` (fleet rule: anywhere
 * a person types words there is a microphone). Same props as the old
 * `<textarea>` wrapper, so a form keeps working: controlled
 * (`value` + `onChange`/`onValueChange`), uncontrolled (`name` +
 * `defaultValue`, posted by a native form) and react-hook-form's
 * `{...register('x')}` all spread straight on.
 *
 * Signed-in people dictate through evig's own `/api/hirn/transcribe` (the
 * same Whisper leg as the Hirn chats); signed-out visitors get the browser's
 * recogniser — that route bills every take and only serves accounts.
 *
 * Do not wrap it in a `<label>` (its voice bar has buttons): pass `label` and
 * `hint`, or point an outside `<label htmlFor>` at its `id`.
 */
export interface TextareaProps {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  onValueChange?: (next: string) => void;
  onBlur?: (event: FocusEvent<HTMLTextAreaElement>) => void;
  onFocus?: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  /** Cmd/Ctrl+Enter (Enter when `multiline={false}`). */
  onSubmit?: () => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  minLength?: number;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  spellCheck?: boolean;
  className?: string;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  invalid?: boolean;
  multiline?: boolean;
  /** Default: evig's transcription when signed in. `false` hides the mic. */
  voice?:
    | { transcribeUrl?: string; transcribe?: (audio: Blob, locale: string) => Promise<string> }
    | false;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean | 'true' | 'false';
  'aria-required'?: boolean | 'true' | 'false';
  /** Kept for call sites; chatkit owns the field's surface now. */
  variant?: 'default' | 'elevated';
  [data: `data-${string}`]: string | number | boolean | undefined;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    onChange,
    onBlur,
    onKeyDown,
    voice,
    variant: _variant,
    'aria-label': ariaLabel,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': ariaRequired,
    autoComplete,
    spellCheck,
    minLength,
    invalid,
    ...rest
  },
  ref,
) {
  const signedIn = useContext(SessionContext)?.status === 'authenticated';
  // The microphone's words are the chats' (messages `chat.*`), not chatkit's English.
  const {
    voice: voiceLabel,
    voiceStop,
    cancelRecording,
    confirmRecording,
    listening,
    transcribing,
    dismiss,
    retryTake,
    dictation,
  } = useChatLabels().composer;
  const inputProps: DictationFieldInputProps = { autoComplete, spellCheck, minLength };
  if (describedBy) inputProps['aria-describedby'] = describedBy;
  if (ariaRequired !== undefined) inputProps['aria-required'] = ariaRequired;
  for (const [key, val] of Object.entries(rest)) {
    if (key.startsWith('data-')) {
      (inputProps as Record<string, unknown>)[key] = val;
      delete (rest as Record<string, unknown>)[key];
    }
  }

  return (
    <DictationField
      {...rest}
      ref={ref as Ref<DictationFieldElement>}
      ariaLabel={ariaLabel}
      invalid={invalid ?? (ariaInvalid === true || ariaInvalid === 'true')}
      inputProps={inputProps}
      onChange={onChange as ((event: DictationFieldEvent) => void) | undefined}
      onBlur={onBlur as ((event: DictationFieldEvent) => void) | undefined}
      onKeyDown={onKeyDown as never}
      labels={{
        voice: voiceLabel,
        voiceStop,
        cancelRecording,
        confirmRecording,
        listening,
        transcribing,
        dismiss,
        retryTake,
        dictation,
      }}
      voice={voice ?? (signedIn ? { transcribe: transcribeForHirn } : undefined)}
    />
  );
});

Textarea.displayName = 'Textarea';

export { Textarea };
