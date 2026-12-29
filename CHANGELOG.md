# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.0-rc.1] - 2026-12-29

- Match DSH 0.4.0-rc.1 and its Node.js requirements. Use managed subagent activations and native tool registries for Shadow reviews.
- Open settings under Plugins → Installed → Shadow Mind → Settings (插件 → 已安装 → Shadow Mind → 设置).
- Remove the plugin's one extra retry for invalid tool arguments. DSH now applies the provider's retry policy, with up to five retries by default.

## [0.1.11] - 2026-11-23

### Compatibility
- Target DSH `0.2.2-rc.5`, commit `9c2670d3bce5275e0d1610272958121af87787bb`, in the exact engine and peer requirements and CI source pin.
- Requires Node.js `>=24.9.0`. Use v0.1.10 with DSH 0.2.2-rc.3.

## [0.1.10] - 2026-11-14

### Compatibility
- Target DSH `0.2.2-rc.3`, commit `38a6a5c965aa99ab525161efb7cc5cf1fe62fced`, in the exact engine and peer requirements and CI source pin. This admits the plugin without a version exemption.
- Retain the v0.1.9 runtime and client implementation; the consumed Agent, Subagent, tool, and conversation contracts are unchanged in rc.3.
- Requires Node.js `>=24.9.0`. Use v0.1.9 with DSH 0.2.2-rc.2.

## [0.1.9] - 2026-11-12

### Fixed
- Start Shadow reviews with the flattened DSH 0.2.2-rc.2 activation contract, preserving parent identity, review conditioning, caller-owned cancellation, tool restrictions, and validated report delivery.

### Compatibility
- Exact DSH peers, engine, and CI source baseline: `0.2.2-rc.2`, commit `ddac96760b6edf8fa0fe17cbdcf0b512f4c12b2c`.
- Requires Node.js `>=24.9.0`; use v0.1.8 with DSH 0.2.2-rc.1.

## [0.1.8] - 2026-11-09

### Fixed
- Adapt Shadow tool declarations to the DSH executor contract: native review calls, a tool-free think-first step, and the same allowlist at presentation and dispatch.
- Select child models through `agent.model.select()` before the step fixes its route.

### Compatibility
- DSH `0.2.2-rc.1`, source commit `66491b05e3f05ad35bcdd4f6cd7ed26041d9e3db`; Node.js `>=24.9.0`.
- CI, peers, built artifacts, and test compositions use the exact target baseline.

## [0.1.7] - 2026-10-23

### Fixed
- Shadow children now recover once from a confirmed malformed DeepSeek tool-JSON attempt through DSH request recovery. Earlier successful steps are preserved; failed response content is never repaired or added to model history. The extra retry is bounded to one per review, respects cancellation and existing provider recovery, and records metadata beside the retained failed attempt. A terminal provider failure now includes its actual message and code.
- Enforce the Shadow tool allowlist on preset-local capabilities as well as inherited tools, including dispatch-time checks.
- Place review cards and relay markers outside DSH's collapsible process groups, so completed reviews remain visible in Desktop and Web chat.
- Support DSH `0.2.1-rc.2` with caller-delivered managed activations, preserving review-only structured output, think-first tools, model selection, and cancellation after publication.
- Keep per-review conditioning isolated between concurrent children and reject unconditioned cold resumes.
- Retain settled local evidence for diagnostics after DSH disposes an activation; avoid automatic duplicate parent notifications.

### Compatibility
- Exact DSH peers and `engines.dsh`: `0.2.1-rc.2`; CI source commit `687f282e8625c6b8d11ff58211a90524be2e4317`.
- Document Desktop's bundled CLI and independent profile. Remove the deleted invariant-package development dependency.

## [0.1.6] - 2026-10-09

### Fixed
- Start a new request series after think-first planning, so DeepSeek does not reject an all-deferred investigation tool set with HTTP 400.
- Discover versioned Session logs, including DSH rc.2 `session.v4.jsonl.zstd`, in the Shadow debug CLI.

### Compatibility
- Retains v0.1.5 ConfigForms and profile settings support for npm DSH `0.2.0-rc.2`.

## [0.1.5] - 2026-10-09

### Fixed
- Support npm DSH `0.2.0-rc.2` with profile-backed volatile settings and the Client `configForms` service.
- Read and persist settings under the actual `shadow-mind-runtime` entry id; retain startup preferences and apply live updates without restarting Shadow.
- Migrate removed icon and message/content APIs to the DSH `0.2.0-rc.2` contracts.

### Compatibility
- Exact DSH peers and CI source baseline: `0.2.0-rc.2`, commit `639ed015397290b3745d163aafe02ffee4aa3f84`.
- Earlier settings APIs are unsupported; other DSH versions require separate validation.

## [0.1.4] - 2026-09-20

### Release
- Republish the DSH `0.1.6-alpha.2` compatibility fix under a new immutable tag. Runtime source and committed `lib/` artifacts are identical to v0.1.3.
- Update package metadata and installation instructions to v0.1.4.

## [0.1.3] - 2026-09-20

### Fixed
- Host and Client RPC descriptors provide the `create()` codec factories required by DSH `0.1.6-alpha.2`, allowing the Shadow client to activate.
- Settings read the Session retained by the main view; report cards open child Sessions through `uiWorkspace.openSession`.

### Compatibility
- The development baseline is DSH `0.1.6-alpha.2` at `ddefc45fbc7f8e46dd73185e68295696d1297887`. Earlier DSH APIs are unsupported by this checkout.
- Regression tests register both Typert contributions and activate the shipped browser bundle with the current Client gateway.

## [0.1.2] - 2026-09-14

### Fixed
- **Subagent startup never failed on unpublished setup again**: the degenerate-output
  watchdog no longer resolves the child through `ctx.agents` while setup runs. The agent
  factory awaits setup BEFORE inserting or announcing the session or agent, so that lookup
  always returned `undefined` and every Shadow run died at the `start` stage with
  `SUBAGENT_START_FAILED` / `Shadow child agent <id> not found`. The watchdog now receives
  the Agent that setup itself is handed, which is the only correct binding before
  publication. (Introduced by the v0.1.1 session-API compatibility change.)
- **Live degenerate-output detection restored**: the watchdog consumes the process-local
  `agent/assistant-stream` chunk frames instead of the durable `assistant/attempt` event.
  The durable attempt event only lands after the whole attempt has streamed, so a runaway
  repetition loop or output flood was never cancelled in flight.
- **Client bundle builds against the current Harness**: `@deepseek-ai/dsh-brand`, the
  stateless branded-primitive layer that `@deepseek-ai/dsh-session` now imports, is inlined
  by the browser bundle instead of being rejected by the client-bundle purity gate.

### Changed
- Test fixtures updated for the current Session API: `session.snapshotEvents()`,
  `SessionSeq`-branded compaction ranges, `assistant/message` fixtures carrying their
  `stream`, `await ctx.agentLoop.create(...)`, and child stubs exposing `session.header`
  plus `snapshotEvents()`.
- Regenerated the committed typert artifacts (descriptor `sourceLocation` lines had
  drifted from `src/runtime/index.ts`).

### Compatibility
- Validated against the DeepSeek Harness `master` checkout (`0.1.5-rc.2`).
- `pnpm run check` is green: 214 tests, host + client typecheck, host and browser bundles,
  and the bundle smoke check.

## [0.1.1] - 2026-09-10

### Fixed
- **Session API Compatibility**: Updated for DSH v0.1.5+ session API changes
  - Replaced deprecated `session.events` with `session.snapshotEvents()`
  - Updated `assistant/chunk` event handling to use `assistant/attempt` with stream records
  - Fixed `Context.agent` access patterns (now uses `agents.get()` or event parameters)
  - Updated `settingsNamespace` import to use `SettingsNamespace` type
  - Fixed `CommandInputDescriptor`: replaced `images` field with `attachments`
  - Fixed `childSessionMeta` call signature (third parameter is boolean)

### Compatibility
- **Requires DSH**: `>=0.1.5-rc.1 <0.2.0`
- **Peer Dependencies**: 
  - `@deepseek-ai/dsh-agent`: `>=0.1.1-rc.2 <0.2.0`
  - `@deepseek-ai/dsh-session`: `>=0.1.1-rc.2 <0.2.0`
  - `@deepseek-ai/dsh-subagent`: `>=0.1.2-alpha.1 <0.2.0`
  - All other dsh packages: `>=0.1.1-rc.2 <0.2.0`

### Breaking Changes
- This version is **not compatible** with DSH versions earlier than `0.1.5-rc.1` due to Session API changes
- If you're using an older DSH version, please use `dsh-shadow-mind@0.1.0`

## [0.1.0] - 2024-09-01

### Initial Release
- First public release of DSH Shadow Mind plugin
- Probabilistic background Shadow agent reviews
- Support for `/shadow new` command
- Collapsible report cards in UI
- Compatible with DSH `0.1.4` and earlier
