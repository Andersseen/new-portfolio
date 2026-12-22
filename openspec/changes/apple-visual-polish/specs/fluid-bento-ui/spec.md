## ADDED Requirements

### Requirement: Tiles preview their content
Each tile MUST show a preview of what its modal holds and MUST fit whichever slot it is moved to.

#### Scenario: Projects tile
- **WHEN** the Projects tile is in a wide slot
- **THEN** it shows its description and screenshots of the projects

#### Scenario: Reordered tile
- **WHEN** a visitor has moved any tile to a one-column or a two-column slot
- **THEN** its content neither overflows nor is cut off

### Requirement: Shared identity between tile and dialog
The dialog header MUST show the same icon and accent as the tile that opened it.

#### Scenario: Opening a tile
- **WHEN** a tile is activated
- **THEN** the dialog header shows that tile's icon next to its title

### Requirement: Bottom sheets can be dragged away
On phone-width modals and the About sheet, dragging the header down MUST move the sheet with the
pointer. Releasing MUST close it when the movement projects past the threshold, and otherwise return
it to rest.

#### Scenario: Flick down
- **WHEN** the header is flicked down
- **THEN** the dialog closes and focus returns to its opener

#### Scenario: Short drag
- **WHEN** the header is dragged a short distance and released without speed
- **THEN** the sheet returns to rest and stays open

#### Scenario: Interrupted gesture
- **WHEN** the browser cancels the pointer
- **THEN** the sheet returns to rest

#### Scenario: Desktop dialog
- **WHEN** the modal is shown as a centred dialog
- **THEN** dragging its header does not move it

#### Scenario: Without a pointer
- **WHEN** a visitor uses the keyboard
- **THEN** the close button and Escape close the same sheets

### Requirement: Brand logos stay visible
Brand logos MUST be visible in light, dark and generated palettes.

#### Scenario: Near-black logo in dark mode
- **WHEN** dark mode is active
- **THEN** the Angular and Medium logos are painted with the text colour

### Requirement: Visitor display preferences
Motion MUST be skipped under `prefers-reduced-motion`, and translucent chrome MUST be solid under
`prefers-reduced-transparency` and `prefers-contrast: more`.

#### Scenario: Reduced transparency
- **WHEN** the visitor prefers reduced transparency
- **THEN** the navbar has an opaque background and no blur
