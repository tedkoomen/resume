# TerraLayer event-driven agent framework

## Product role
Applications are generated views over shared customer, asset, observation, appointment and contract data. Agents provide operational intelligence across those views. The initial product is field servicing for Pro Techs; facilities monitoring and cross-service coordination extend the same platform.

## Agent catalog
| Agent | Trigger | Context | Proposed action |
|---|---|---|---|
| Field service supervisor | Appointment submitted | Required evidence, technician notes, previous visits | Request missing evidence, flag questionable findings, release confirmed visit to billing |
| Property monitoring | Sensor threshold or trend anomaly | Sensor history, rainfall, assets, inspections | Propose targeted inspection or maintenance ticket |
| Cross-service coordinator | Contractor report recorded | Authorized shared property records | Coordinate landscaping, pest control or maintenance follow-up |
| Finance reviewer | Completed service or invoice exception | Contract terms, confirmed service, invoice status | Flag discrepancies or missing invoices for finance review |
| Dispatch assistant | Inspection request created | Skills, availability, location, priority | Propose qualified technician and appointment |

## Architecture
Ingest typed events through a durable outbox and event bus; rules filter and debounce events before invoking models. Scheduled checks handle stale sensors and missing submissions. Each event contains tenant, event ID, subject, timestamp and schema version. Agent configuration defines triggers, data scope, model, tools, budget, version, approval policy and escalation. Retrieve authorized context, run deterministic checks first, optionally invoke a model for evidence interpretation, validate structured proposals and route through policy enforcement. Approved actions use idempotency keys, retry policies and dead-letter handling. Store event references, evidence, model/config versions, decisions, approvals and outcomes in an audit trail. Tenant isolation and cross-company sharing must be enforced server-side. Treat uploaded notes and documents as untrusted data, not executable instructions.

## MVP
Start with appointment submission review: check required station photographs and findings, optionally use vision for potential visible activity and image quality, summarize technician-confirmed observations, and send exceptions to a supervisor. Only confirmed, eligible visits proceed to deterministic invoice preparation and finance notification. Absence of visible termites is not proof of absence. Next add sensor threshold events and maintenance proposals; urgent alarms should have deterministic escalation independent of model availability. Then add cross-service coordination, finance and dispatch.

## Demo limits
The agents.html preview uses fictional static events and scripted proposals with an in-page execution history. No actual model inference, monitoring, dispatch, billing, messages or durable execution occurs. Production requires authenticated APIs, durable event processing, authorization, model evaluation and operational monitoring.
