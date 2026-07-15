export const FEATURE_RULES = {
  "user-content": {
    label: "User content", route: ["User", "Your app", "Storage / processor"], color: "lime",
    checks: [
      ["uc-purpose", "Purpose is explained before collection", "Say what is collected and why at the point of use."],
      ["uc-delete", "A deletion path is documented", "Explain how a person can delete uploaded content and associated records."],
      ["uc-review", "Reviewers get a safe test path", "Include a demo account, sample content, or steps that reveal the feature."],
    ],
  },
  "third-party-ai": {
    label: "Third-party AI", route: ["User input", "Your app", "AI provider"], color: "orange",
    checks: [
      ["ai-provider", "Every AI recipient is named", "Identify the company or service receiving user data."],
      ["ai-data", "The exact data sent is described", "List text, images, audio, identifiers, and metadata separately."],
      ["ai-consent", "Consent happens before the first transfer", "Show a clear choice before personal data leaves the app."],
      ["ai-retention", "Provider retention and training use are known", "Confirm retention, deletion, and model-training terms for each provider."],
    ],
  },
  "face-data": {
    label: "Face / selfie data", route: ["Camera / library", "Your app", "Model / storage"], color: "blue",
    checks: [
      ["face-purpose", "Face-data purpose is specific", "Explain the feature outcome—not a broad phrase such as personalization."],
      ["face-derived", "Raw and derived data are distinguished", "Inventory images, landmarks, embeddings, classifications, and outputs."],
      ["face-sharing", "Every recipient is disclosed", "Name on-device code, your servers, vendors, and model providers."],
      ["face-retention", "Retention has a concrete duration", "State how long each artifact remains and what triggers deletion."],
      ["face-notes", "The full flow appears in review notes", "Cover collection, purpose, storage, sharing, retention, and deletion."],
    ],
  },
  "account-data": {
    label: "Account data", route: ["Sign in", "Account service", "App profile"], color: "lime",
    checks: [
      ["account-minimize", "Only necessary identifiers are collected", "Remove fields that do not unlock a user-facing need."],
      ["account-delete", "In-app account deletion is reachable", "Document the deletion path and what is removed or retained."],
      ["account-policy", "Privacy-policy details match the product", "Align account fields, uses, sharing, and retention with actual behavior."],
    ],
  },
  analytics: {
    label: "Analytics", route: ["App event", "Analytics SDK", "Dashboard"], color: "orange",
    checks: [
      ["analytics-inventory", "SDK collection is inventoried", "Review automatically collected identifiers, diagnostics, and event properties."],
      ["analytics-label", "App Privacy answers include SDK behavior", "Treat third-party SDK practices as part of your app's practices."],
      ["analytics-choice", "Tracking choices are honored", "Map consent, ATT, opt-out, and limited-data-use behavior where relevant."],
    ],
  },
  location: {
    label: "Location", route: ["Device", "Location API", "Feature / recipient"], color: "blue",
    checks: [
      ["location-purpose", "Permission copy names the feature", "Use a concrete explanation of why location is needed."],
      ["location-scope", "Precision and background access are minimized", "Request only the least sensitive location mode the feature needs."],
      ["location-retention", "Storage and sharing are documented", "State whether coordinates remain on device, reach a server, or go to a vendor."],
    ],
  },
};

export function buildAudit(selectedKeys, completedIds = new Set()) {
  const features = selectedKeys.filter((key) => FEATURE_RULES[key]);
  const checks = features.flatMap((key) => FEATURE_RULES[key].checks.map(([id, title, guidance]) => ({ id, title, guidance, feature: key })));
  const completed = checks.filter((check) => completedIds.has(check.id)).length;
  return { features, checks, completed, total: checks.length, score: checks.length ? Math.round((completed / checks.length) * 100) : 0, gaps: checks.filter((check) => !completedIds.has(check.id)) };
}

export function buildBrief(appName, audit) {
  const safeName = appName.trim() || "This app";
  return [
    `${safeName} — App Review data-flow brief`, "", "DATA JOURNEYS",
    ...audit.features.map((key) => { const rule = FEATURE_RULES[key]; return `• ${rule.label}: ${rule.route.join(" → ")}`; }),
    "", `PREFLIGHT STATUS: ${audit.completed}/${audit.total} details confirmed (${audit.score}%)`, "", "OPEN DETAILS",
    ...(audit.gaps.length ? audit.gaps.map((gap) => `• ${FEATURE_RULES[gap.feature].label} — ${gap.title}: ${gap.guidance}`) : ["• No open ScopeLint checks. Verify all statements against the current build and platform guidance."]),
    "", "REVIEWER WALKTHROUGH", "• Where the feature appears: [add navigation steps]", "• What the user sees before collection or transfer: [add disclosure and consent details]", "• What happens after the action: [add processing, storage, and output details]", "• How data or the account can be deleted: [add deletion steps]",
  ].join("\n");
}
