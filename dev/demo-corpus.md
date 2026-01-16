# RAG Demo Mega-Document (Synthetic)

This is a single file that contains multiple pseudo-documents. The demo intentionally includes:
- synonym-heavy passages (dense retrieval tends to do well)
- exact tokens, IDs, and config keys (BM25 tends to do well)
- ambiguous terms across sections (reranking tends to do well)

---

## DOC: People Ops Policy Handbook (2026-01)

### Paid Time Off (PTO), Vacation, and Leave

We use the term **PTO** internally, but employees often say **vacation** or **time off**. PTO is a bucket used for personal days, vacation, and short wellness breaks.

- PTO accrues each pay period and is reflected in Workday.
- PTO can be used in hourly increments.
- PTO is different from formal **leave** programs (parental, medical, military).

### Parental Leave

Parental leave applies to birth, adoption, or foster placement. It is a formal leave program, not PTO.

- Primary caregiver: 12 weeks paid leave
- Non-primary caregiver: 6 weeks paid leave
- Benefits remain active during parental leave
- PTO accrual continues during parental leave

### Travel & Expense (T&E) Reimbursements

Expense reports must include receipts for meals above $25. For mileage reimbursement, use the published IRS rate.

---

## DOC: Identity & Access Runbook (IAM) v3

### Login, SSO, and Session Basics

Users may say "can't log in", "SSO is broken", "authentication failed", or "sign-in loops". These often map to the same underlying problems.

We support:
- SAML SSO (enterprise)
- OIDC (internal apps)
- password login (fallback)

### Error Code E0217 (Most Common)

**E0217** means: the SAML assertion was accepted, but the user was not provisioned in our tenant. The fastest fix is to confirm the user exists in the directory sync.

Steps to resolve E0217:
1) Check SCIM sync status for the org
2) Confirm the user's email matches the IdP claim
3) Re-run provisioning for the user
4) Ask the customer to retry SSO

Related tokens that show up in logs:
- `E0217`
- `SAML_ASSERTION_ACCEPTED`
- `PROVISIONING_REQUIRED`
- `idp_entity_id`

### Friday Grab Bag (Mixed Topics On Purpose)

This section intentionally mixes unrelated paragraphs to demonstrate why chunking matters.

If users report a **sign-in loop** after enabling SSO, verify the callback URL and confirm the loop guard is enabled.

For reconciliation reports, some customers ask for a "payments reconcile endpoint" and mean the public API path.

People ops requests sometimes mention vacation and PTO interchangeably; those are defined in the handbook.

If you see error code `E0218`, do not confuse it with `E0217`. E0218 is a different failure mode (not covered here).

### Config Keys (Exact Match)

These flags are read at runtime:
- `AUTH_SSO_STRICT_MODE=true`
- `AUTH_SCIM_RETRY_MAX=3`
- `AUTH_LOGIN_LOOP_GUARD=enabled`

---

## DOC: Payments API Spec (Public) 2025-11

### Endpoints

Core endpoints:
- `POST /v1/payments/authorize`
- `POST /v1/payments/capture`
- `POST /v1/payments/refund`

Reconciliation:
- `GET /v1/payments/reconcile` returns a paginated list of reconciliation records
- `GET /v1/payments/reconcile/{reconciliation_id}` returns details

### Idempotency

All `POST` endpoints accept `Idempotency-Key`. Duplicate keys return the original result.

---

## DOC: Payments Reconciliation Runbook (Internal) 2025-12

### "Reconcile" Means Two Different Things

Engineers and customers both say "reconcile", but they often mean different things:

- Public API reconciliation endpoint: see Payments API Spec (Public) for the exact path
- Internal batch reconciliation job: `reconcile-worker` (runs nightly)

### Internal Tools (Not Customer-Facing)

Internal-only endpoints used by ops:
- `POST /internal/payments/reconcile/run`
- `GET /internal/payments/reconcile/status/{job_id}`

Important: if a customer asks for the "payments reconcile endpoint", they almost always mean the public API path, not the internal job routes.

### Common Confusions

- Customers sometimes guess `GET /v1/payments/reconciliation` (this is NOT correct).
- Older internal notes referenced `GET /v1/reconciliation` during a migration draft (also not correct).

---

## DOC: Support KB - Reconciliation Reports (Customer-Facing)

### What Customers Ask

Support tickets often include phrases like:
- "payments reconcile endpoint"
- "export reconciliation report"
- "how do I reconcile payouts?"

The official API path is documented in the public API spec. If the customer provides a guessed endpoint, double-check it.

### Common Mistyped Endpoints (Distractors)

- `/v1/payments/reconciliation` (common mistake)
- `/v1/payments/reconcilements` (typo)
- `/v1/reconcile` (too generic)

---

## DOC: API Deprecation Notice - Reconciliation (2025-10)

### Summary

This notice exists to add realistic "stale doc" noise. During an early draft, some examples used `GET /v1/payments/reconciliation`.

### Current State

The correct endpoint is documented in the Payments API Spec (Public). Any usage of `/v1/payments/reconciliation` should be treated as outdated.

---

## DOC: Support KB - Login Issues (Customer-Facing)

### Sign-in Loop Symptoms

Customers may report:
- "I keep getting redirected back to login"
- "SSO completes but I end up at the sign-in page again"
- "authentication succeeds but session doesn't stick"

Common non-IAM causes:
- browser blocks third-party cookies
- time skew between client and IdP
- misconfigured callback URL on the IdP

### Notable Non-Matching Codes (Distractors)

These show up in tickets but are not the same as E0217:
- `E021` (generic)
- `E0218` (provisioning conflict)
- `E2017` (typo customers make)

---

## DOC: Incident Postmortem - Phoenix Gateway (2025-10-03)

### Summary

On 2025-10-03, the **Phoenix Gateway** experienced elevated latency and partial request failures. The incident was triggered by an upstream rate limit combined with aggressive retries.

### Root Cause

The retry policy used an exponential backoff, but the cap was set too high for our traffic profile. When the upstream service returned intermittent 429s, retries amplified load.

### Remediation

- Reduce max retries from 5 to 2 for the Phoenix Gateway
- Add circuit breaker for upstream 429 spikes
- Enable request hedging only for idempotent operations

### Exact Configuration Snippet

The config key was:
- `PHOENIX_RETRY_MAX=5` (old)
- `PHOENIX_RETRY_MAX=2` (new)

---

## DOC: Product Architecture Notes - Mercury (Internal)

### Mercury vs Phoenix (Name Collision)

Mercury is an internal codename for our **event ingestion pipeline**. Phoenix Gateway is a separate edge proxy service.

People sometimes say "Phoenix" when they mean:
- Phoenix Gateway (edge proxy)
- Phoenix project (migration initiative)

### Data Flow

Events are ingested, validated, and written to a partitioned stream. Downstream consumers read with at-least-once semantics.

---

## DOC: Auth Feature Flags Reference (Internal)

### Guardrails

We use multiple guardrails to reduce authentication loops and accidental lockouts.

### Flags (Near-Match)

These appear in docs and config reviews:
- `AUTH_LOGIN_LOOP_GUARD_V2=enabled` (experimental)
- `AUTH_LOOP_GUARD=enabled` (legacy name; avoid)
- `AUTH_LOGIN_GUARD=enabled` (not the loop guard; different feature)

For the canonical flag name, use the IAM runbook section that lists exact config keys.

---

## DOC: RAG Demo Configuration Cheatsheet

### Retrieval Modes

We expose the following strategies:
- Dense: cosine similarity over embeddings
- BM25: keyword-based retrieval (Okapi BM25)
- Hybrid: RRF fusion of Dense + BM25
- Hybrid + Rerank: rerank top candidates using an LLM

### Exact Demo Keys

These are intentionally weird and should be easy for BM25:
- `RAG_HYBRID_RRF_K=60`
- `RAG_TOP_K=5`
- `RAG_EMBED_MODE=enriched`

### Vocabulary (Synonyms)

Some users search using synonyms:
- vacation = PTO = time off
- sign-in = login = authentication
- outage = incident = service disruption

---

## DOC: Change Log Snippets (Noisy)

### Auth

- 2025-09: Added experimental `AUTH_LOGIN_LOOP_GUARD` to reduce sign-in loops
- 2025-10: Improved diagnostics for `E2017` (note: this is not E0217)
- 2025-12: Docs cleanup: mention `E0217` in the troubleshooting index

### Payments

- 2025-11: Added `/v1/payments/reconcile` endpoints

---

## DOC: Random Notes - Phoenix (Non-Technical Distractor)

### Phoenix

Phoenix can also refer to a mythical bird. This has nothing to do with Phoenix Gateway, retries, or incidents.

---

## DOC: Phoenix Project Overview (Migration Initiative)

### What "Phoenix" Refers To

"Phoenix" is overloaded:
- Phoenix Gateway (edge proxy service)
- Phoenix project (internal migration initiative)
- Phoenix (mythology)

### Migration Notes (Not the Gateway)

The Phoenix project refers to a staged migration of legacy ingress rules to a unified policy engine.

This document is intentionally vague and does not include operational runbook details like retry caps or incident timelines.
