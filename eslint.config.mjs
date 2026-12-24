import nextConfig from 'eslint-config-next';
import reactHooks from 'eslint-plugin-react-hooks';
import * as espree from 'espree';

// ─── Design system enforcement rules ────────────────────────────────────────
// Why: the BB.6 bug ("white text on grey dropdown") happened because feature
// code used a raw <select> with hand-rolled classes instead of the project's
// <Select> primitive. The primitive bakes in theme-aware tokens — bypassing it
// is the structural origin of every design bug we keep fixing.
//
// Palette rules graduate to errors on public locale routes (Phase 4, 2026-06-15).
// Everywhere else they stay warnings until the migration sweep completes.

const FORM_CONTROL_SYNTAX = [
  {
    selector: "JSXOpeningElement[name.name='select']",
    message:
      'Use <Select> from @/components/ui/select instead of raw <select>. ' +
      "The primitive handles dark mode + tokens correctly; raw <select> doesn't.",
  },
  {
    selector: "JSXOpeningElement[name.name='textarea']",
    message:
      'Use <Textarea> from @/components/ui/textarea instead of raw <textarea>. ' +
      "The primitive handles dark mode + tokens correctly; raw <textarea> doesn't.",
  },
  {
    selector:
      "JSXOpeningElement[name.name='input']" +
      ":has(JSXAttribute[name.name='type'][value.value=/^(text|email|password|tel|url|search|number|date|time|datetime-local|month|week)$/])",
    message:
      'Use <Input> from @/components/ui/input instead of raw text <input>. ' +
      "The primitive handles dark mode + tokens correctly; raw <input> doesn't.",
  },
  {
    selector: "JSXOpeningElement[name.name='button']",
    message:
      'Use <Button> from @/components/ui/button instead of raw <button>. ' +
      'Variants/sizes/tokens are baked in; raw <button> drifts.',
  },
];

const PALETTE_CLASS_SYNTAX = [
  {
    selector: "JSXAttribute[name.name='className'] > Literal[value=/\\bbg-white\\b/]",
    message:
      'Use bg-surface-base (semantic token) instead of bg-white. ' + 'See docs/DESIGN_SYSTEM.md.',
  },
  {
    selector: "JSXAttribute[name.name='className'] > Literal[value=/\\btext-neutral-/]",
    message:
      'Use text-text-primary|secondary|tertiary|muted instead of text-neutral-*. ' +
      'See docs/DESIGN_SYSTEM.md.',
  },
  {
    selector: "JSXAttribute[name.name='className'] > Literal[value=/\\bbg-neutral-/]",
    message:
      'Use bg-surface-base|raised|overlay instead of bg-neutral-*. ' + 'See docs/DESIGN_SYSTEM.md.',
  },
  {
    selector: "JSXAttribute[name.name='className'] > Literal[value=/\\bbg-primary-/]",
    message:
      'Use bg-action / bg-action-muted for brand green surfaces. ' +
      'Palette bg-primary-* is for status badges only. See docs/DESIGN_SYSTEM.md.',
  },
  {
    selector: "JSXAttribute[name.name='className'] > Literal[value=/\\bshadow-(lg|xl|2xl)\\b/]",
    message:
      'Avoid shadow-lg/xl/2xl on static cards — use border + hover:border-strong. ' +
      'Shadows are OK on floating overlays (dropdowns, modals). See docs/DESIGN_SYSTEM.md.',
  },
];

const DESIGN_SYSTEM_SYNTAX = [...FORM_CONTROL_SYNTAX, ...PALETTE_CLASS_SYNTAX];

const eslintConfig = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'packages/**',
      // Per-session agent worktrees are complete checkouts of this repo living
      // inside it, so without this every file gets linted twice: once here and
      // once per worktree. Measured 2026-08-27 — `npx eslint .` reported 641
      // errors and ALL 641 were inside .claude/worktrees. The real tree had
      // zero.
      //
      // That makes `npm run verify` permanently red on a clean repo, while CI —
      // which checks out without the worktrees — stays green. A gate that fails
      // on good code is worse than no gate: it is what teaches people to reach
      // for --no-verify, and then the day it means something, nobody reads it.
      //
      // Ignored by FAMILY, not by instance, so a new worktree needs no new line.
      '.claude/worktrees/**',
    ],
  },
  ...nextConfig,
  {
    // eslint-config-next ships `settings.react.version: 'detect'`. Detection
    // calls eslint-plugin-react's resolveBasedir(context), which still calls
    // the removed `context.getFilename()` — eslint-plugin-react has no
    // ESLint 10 release yet (peerDependencies cap at ^9.7 as of 7.37.5), so
    // "detect" throws on every file linted under ESLint 10. Pin the version
    // from package.json instead: detection was only ever re-deriving this
    // same value at lint time, so nothing is lost by reading it directly.
    settings: { react: { version: '18.2.0' } },
  },
  {
    // Plain .js/.mjs files (config files, scripts/ — none use JSX or Babel-only
    // syntax) are parsed via nextConfig's default parser, which is Next.js's
    // OWN vendored/compiled `next/dist/compiled/babel/eslint-parser`. That
    // bundle predates ESLint 10's Language API (SourceCode.finalize calls
    // `scopeManager.addGlobals`, a method the bundled parser's scope manager
    // doesn't implement) and crashes the whole run — not a config problem,
    // Next has not republished this bundle for ESLint 10 yet. .ts/.tsx already
    // escape it via the "next/typescript" override below; do the same for
    // plain JS with plain espree, since none of these files need Babel/JSX.
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: { parser: espree },
  },
  {
    // Re-register react-hooks here so these overrides resolve the plugin in the
    // SAME config object — eslint-config-next only registers it inside a
    // files-scoped object, so a bare global rules object errors with
    // "could not find plugin react-hooks". Same module instance as next's, so
    // no "redefine" conflict.
    plugins: { 'react-hooks': reactHooks },
    rules: {
      '@next/next/no-img-element': 'off',
      'react/no-unescaped-entities': 'off',
      'react-hooks/immutability': 'off',
      // Driven to zero 2026-08 (PRs #341–#345: fetch hooks → useSwrFetch,
      // derivable state derived). Error keeps the class closed; a genuinely
      // legitimate external-store sync (localStorage hydration, one-shot form
      // prefill) gets a targeted eslint-disable line stating why.
      'react-hooks/set-state-in-effect': 'error',
    },
  },
  {
    rules: {
      'no-restricted-syntax': ['error', ...DESIGN_SYSTEM_SYNTAX],
    },
  },
  {
    // App code logs through `logger` (src/lib/logger.ts) — the ONE console
    // sink, where level gating and the [LEVEL] prefix live. A bare console.log
    // bypasses both and is what a debugging session leaves behind. Driven to
    // zero in src/ on 2026-09-14; this keeps it there. warn/error stay
    // allowed because the logger itself is built on them and a crash path
    // must be able to speak even if the logger module failed to load.
    // scripts/ are CLIs whose stdout IS their output — deliberately not
    // covered; the test/logger carve-outs are below.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['src/lib/logger.ts', 'src/**/__tests__/**', 'src/**/*.test.{ts,tsx}'],
    rules: {
      'no-console': 'off',
    },
  },
  {
    // An unused name is either dead code or a forgotten step. Driven to zero on
    // 2026-12-24 (275 of them); a name kept on purpose starts with _.
    files: ['**/*.{ts,tsx}'],
    plugins: nextConfig.find((entry) => entry.plugins?.['@typescript-eslint']).plugins,
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrors: 'none',
          ignoreRestSiblings: true,
        },
      ],
    },
  },
  {
    // next/link knows nothing of languages: a French visitor who follows one
    // lands on the German page. 45 files had it on 2026-12-24.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/i18n/navigation.tsx', 'src/app/error.tsx', 'src/**/admin/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'next/link',
              message: "Use { Link } from '@/i18n/navigation': it keeps the visitor's language.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      'src/components/ui/**/*.{ts,tsx}',
      'src/components/admin/AdminButton.tsx',
      'src/**/__tests__/**/*.{ts,tsx}',
      'src/**/*.test.{ts,tsx}',
      'src/**/*.spec.{ts,tsx}',
    ],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
];

export default eslintConfig;
