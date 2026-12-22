## ADDED Requirements

### Requirement: Volt UI provides the atoms

Every interface atom that Volt UI ships SHALL be rendered by Volt UI, imported only from
`@voltui/components/quartz`. A hand-written stand-in is allowed only where Volt has no equivalent,
and SHALL be recorded in `docs/feedback/volt-ui-next-minor.md`.

#### Scenario: Single headless engine
- **GIVEN** the application source
- **WHEN** the unit tests run
- **THEN** no file imports Volt from its default entry point or imports `ng-primitives`

### Requirement: Community tabs follow the tabs pattern

#### Scenario: Keyboard
- **GIVEN** the community modal is open and a tab has focus
- **WHEN** the visitor presses the right arrow
- **THEN** the next tab is selected and focused, and its panel is the only visible one

#### Scenario: Phone
- **GIVEN** a 390 px wide viewport
- **WHEN** the community modal is open
- **THEN** the tabs fit without horizontal scrolling and each is at least 44 px tall

### Requirement: Dialogs keep focus and give it back

#### Scenario: Closing with the keyboard
- **GIVEN** a tile was opened with Enter
- **WHEN** the visitor presses Escape
- **THEN** the dialog closes and the tile has focus again

#### Scenario: Reduced motion
- **GIVEN** the visitor prefers reduced motion
- **WHEN** a dialog opens or closes
- **THEN** it does so without a flight or slide

### Requirement: The contact form reports its errors

#### Scenario: Submitting an empty form
- **WHEN** the visitor submits without filling the fields
- **THEN** nothing is sent, the empty fields are marked invalid and the first one has focus
