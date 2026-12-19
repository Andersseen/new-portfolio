## ADDED Requirements

### Requirement: Contact form sends through one configured provider

The system SHALL send each accepted contact message through exactly one provider, selected by
`CONTACT_EMAIL_PROVIDER` before sending (`resend` by default, or `andersend`).

#### Scenario: Andersend accepts the message
- **WHEN** the provider is `andersend` and the API answers 2xx with an id
- **THEN** the endpoint answers 200 with `Message accepted for delivery`

#### Scenario: Ambiguous Andersend outcome
- **WHEN** the Andersend request times out, fails on the network or answers 5xx
- **THEN** the endpoint answers 503 and does not send through Resend

#### Scenario: Provider not configured
- **WHEN** the selected provider's credentials or settings are missing
- **THEN** the endpoint answers 500 without sending

### Requirement: Contact endpoint resists abuse

The system SHALL bound the request body, silently drop honeypot submissions and rate limit each
visitor.

#### Scenario: Honeypot filled
- **WHEN** the hidden `website` field is not empty
- **THEN** the endpoint answers success and sends nothing

#### Scenario: Too many messages
- **WHEN** a visitor exceeds the rate limit
- **THEN** the endpoint answers 429 with `Retry-After`
