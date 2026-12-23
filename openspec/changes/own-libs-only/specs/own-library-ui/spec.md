## ADDED Requirements

### Requirement: Tiles can be reordered by dragging
With a fine pointer on a viewport of 768 px or more, dragging a tile over another slot MUST swap the
two tiles, and the new order MUST persist.

#### Scenario: Swap
- **WHEN** a tile is dragged onto another tile and released
- **THEN** they exchange slots, and the order is the same after a reload

#### Scenario: A drag is not a click
- **WHEN** a tile is released after being dragged
- **THEN** its dialog does not open

#### Scenario: Touch
- **WHEN** the primary pointer is coarse
- **THEN** tiles cannot be dragged and the page scrolls normally

### Requirement: Icons come from Lumen
Every icon MUST come from `lumen-icons`, and the page MUST NOT request icons from another origin. An icon
that stands for a technology or a profile MUST have its name written next to it.

#### Scenario: Stack
- **WHEN** the Stack tile or its dialog is shown
- **THEN** each technology has a Lumen icon and a visible name

### Requirement: Motion comes from Angular Movement
Reordering, theme reveals, the screenshots' fan, the tabs' thumb and content fades MUST be played by
Angular Movement and MUST be instant under `prefers-reduced-motion`.

#### Scenario: Tabs
- **WHEN** a tab is selected, any number of times
- **THEN** the thumb ends behind that tab, and the dialog does not get shorter

#### Scenario: Keyboard press
- **WHEN** a focused tile is pressed with Enter or Space
- **THEN** it shows the same press feedback as with a pointer
