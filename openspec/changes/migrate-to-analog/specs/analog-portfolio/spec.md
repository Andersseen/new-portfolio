## ADDED Requirements

### Requirement: Feature parity on Analog
The site MUST be built with AnalogJS and MUST keep every card, modal, the
contact form, CV download, theme toggle and randomizer, language selector and
404 page of the previous site.

#### Scenario: Keyboard modal flow
- **GIVEN** a visitor focused on a portfolio card
- **WHEN** they press Enter and then Escape
- **THEN** the modal opens with focus inside and closes with focus back on the card

#### Scenario: Mobile grid
- **GIVEN** a viewport narrower than 768px
- **WHEN** the home page loads
- **THEN** cards render in one column, drag reordering is off and vertical scroll works

### Requirement: Saved preferences survive
The site MUST honour the theme and grid order saved by the previous site.

#### Scenario: Returning visitor
- **GIVEN** a visitor with a saved dark theme and custom grid order
- **WHEN** they load the new site
- **THEN** both are applied, with no light flash

### Requirement: Localized prerendered pages
The site MUST prerender English, Spanish and Ukrainian pages with translated
HTML from Glossa through Etyma.

#### Scenario: Ukrainian page
- **GIVEN** JavaScript is disabled
- **WHEN** a visitor opens `/uk`
- **THEN** the HTML is in Ukrainian with `lang="uk"`

#### Scenario: Old Ukrainian URL
- **GIVEN** an indexed link to `/ua/`
- **WHEN** it is requested
- **THEN** the server redirects permanently to the Ukrainian page

### Requirement: Secrets stay server-side
The server routes MUST keep API keys out of client bundles and keep the current
contact-form validation.

#### Scenario: Invalid submission
- **GIVEN** a contact request with an invalid email
- **WHEN** it reaches `/api/send-email`
- **THEN** the route answers 400 and sends nothing
