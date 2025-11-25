# External Integrations

<!--
Document integrations with external services and systems.
Include authentication, data formats, and error handling.
-->

## Integration Overview

<!--
List all external integrations at a glance.

| Service | Purpose | Type | Status |
|---------|---------|------|--------|
| Stripe | Payments | REST API | Production |
| SendGrid | Email | REST API | Production |
| ... | ... | ... | ... |
-->

## Integration Template

<!--
Copy this template for each integration:

### Service Name

**Purpose:** What does this integration provide?

**Type:** REST API | GraphQL | Webhook | SDK | etc.

**Documentation:** [Link to external docs]

**Authentication:**
- Method: API Key | OAuth | etc.
- Credentials location: Environment variable name, secret store, etc.

**Key Endpoints/Methods:**
- `POST /endpoint` - Description
- `client.method()` - Description

**Error Handling:**
- How are errors from this service handled?
- Retry logic?
- Fallback behavior?

**Rate Limits:**
- What limits apply?
- How do we handle them?
-->

---

## Integrations

<!-- Add your integrations below -->

### Example: Payment Provider

**Purpose:** Process payments and manage subscriptions

**Type:** REST API

**Documentation:** [Link]

**Authentication:**
<!-- How do we authenticate? -->

**Key Endpoints:**
<!-- Main endpoints we use -->

**Error Handling:**
<!-- How do we handle failures? -->
