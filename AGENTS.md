# AGENTS.md

Instructions for AI coding agents working in this project. Codex, Google
Antigravity, OpenCode, and other compatible tools read `AGENTS.md`; Claude Code
reads `CLAUDE.md`, which imports this file.

Do not add AI attribution to commits or pull requests, including AI
`Co-Authored-By` trailers or generated-by signatures. Preserve genuine human
attribution.

## What this is

**drift** - an Expo (React Native) app targeting iOS, Android, and web.

A short, guided, eyes-closed break: the user picks a length (10, 15 or 30
minutes) and a calming sound, a voice guides them in, and a gentle chime and
spoken message bring them back, so they never need to look at the screen.

## Proportional engineering

Build for established requirements, not hypothetical scale, threats, or future
flexibility. Reuse existing code, the standard library, native platform features,
and installed dependencies before adding machinery.

- Unknown scale or extensibility defaults to the smaller reversible design. Do
  not infer enterprise, multi-tenant, hostile-user, or compliance requirements.
- Derive trust and data-integrity boundaries from actual reachability: untrusted
  input, auth/session/ownership, shared persisted data, destructive operations,
  payments, secrets, and sensitive data.
- Ask only when an unknown materially changes behavior, architecture, persisted
  data, interoperability, a real security boundary, or cost. Otherwise choose the
  simplest repository-native implementation.
- Add an abstraction, dependency, service, configuration surface, compatibility
  layer, or security mechanism only for a current requirement.
- Simplicity never removes real trust-boundary validation, data-loss prevention,
  accessibility, explicit security requirements, configured tests, or project rules.

## Stack and conventions

- Expo SDK 58, React Native 0.88, React 19, TypeScript (strict)
- Expo Router file-based routes in `src/app/`; import alias `@/*` maps to `src/*`
- Styling with React Native `StyleSheet.create`
- React Compiler and typed routes are enabled in `app.json`
- Package manager: npm (`package-lock.json`)
- Native `ios/` and `android/` folders are generated and gitignored

## Commands

- Dev server (Metro, pick a platform from the prompt): `npm start`
- Run on Android: `npm run android`
- Run on iOS: `npm run ios`
- Run on web: `npm run web`
- Lint: `npm run lint` (Expo sets up ESLint on first run)
- Typecheck: `npx tsc --noEmit`

There is no build script, no Verify command, and no test command. Tests are not a
gate until a test command is added to this section.
