# ScopeLint

ScopeLint is a local-first App Review data-flow preflight. It helps small app teams model sensitive data journeys, confirm the evidence they actually have, and copy a structured reviewer-note starter.

The app is intentionally narrower than a privacy-policy generator or source-code scanner. It focuses on the handoff between product behavior and App Review: what is collected, where it goes, when consent appears, how long artifacts remain, how deletion works, and how a reviewer can exercise the feature.

## Why now

A builder posted about an App Review rejection after missing terms metadata, explicit consent before sending user content to a third-party AI provider, and a full explanation of selfie-data handling. That concrete failure mode is consistent with Apple's current guidance that developers are responsible for their own and third-party code's data practices and must accurately explain collection and use.

Signals and primary references:

- [Builder report on the rejection and missing disclosures](https://x.com/i/status/2077253199581290565) — July 15, 2026.
- [Apple App Review Guidelines — Privacy](https://developer.apple.com/app-store/review/guidelines/#privacy).
- [Apple: Manage app privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/).
- [Apple: App privacy details on the App Store](https://developer.apple.com/app-store/app-privacy-details/).

Posts are treated as problem signals, not policy. ScopeLint's checks are planning prompts, not legal advice; teams should verify the current platform rules and their actual build.

## Existing-solutions preflight

The preflight found maintained projects that generate privacy declarations from code or package broad App Review checklists, including [claude-app-store-privacy-skill](https://github.com/hamzamirai/claude-app-store-privacy-skill), [ios-indie-launchpad](https://github.com/vladamisici/ios-indie-launchpad), and [apple-review-preflight](https://github.com/YishanCoding/apple-review-preflight). ScopeLint complements them with an interactive, no-upload data-journey map and evidence checklist designed for product, privacy, and reviewer-note handoffs.

## Features

- Six focused data surfaces: user content, third-party AI, face/selfie data, accounts, analytics, and location.
- Visual source-to-recipient journey cards.
- Evidence-based readiness score that updates as checks are confirmed.
- Specific gap guidance for disclosure, consent, retention, sharing, deletion, and review access.
- Copyable reviewer-note brief with open details and walkthrough prompts.
- Empty, validation-error, and clipboard-error states.
- Responsive keyboard-accessible UI, reduced-motion support, metadata, and a code-native favicon.
- No accounts, analytics, storage, third-party fonts, paid APIs, secrets, or runtime network calls.

## Run locally

Requires Node.js 20 or newer.

```bash
npm run check
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Validation

```bash
npm test
npm run build
```

`npm test` verifies feature filtering, readiness scoring, gap selection, reviewer-brief output, and the completed-state warning. The production build writes the deployable static app to `dist/`.

## Privacy

ScopeLint processes answers only in the current browser tab. It does not persist inputs or send them to a server. The deployed app contains no runtime third-party requests.

## License

[MIT](LICENSE)
