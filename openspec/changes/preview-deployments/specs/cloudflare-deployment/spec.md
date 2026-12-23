## ADDED Requirements

### Requirement: Pull request preview

The pipeline SHALL deploy each validated pull request from this repository to a preview Worker separate from production, without credentials for sending email.

#### Scenario: Validated pull request
- **GIVEN** a pull request to main from a branch of this repository
- **WHEN** validation passes
- **THEN** its build is deployed to the preview Worker, smoke checks run, the URL is shown on the pull request, and production is unchanged.

#### Scenario: Pull request without secrets
- **GIVEN** a pull request from a fork or Dependabot
- **WHEN** validation passes
- **THEN** no deployment is attempted.

#### Scenario: Search engines
- **WHEN** a page is requested from the preview host
- **THEN** the response carries `X-Robots-Tag: noindex`.
