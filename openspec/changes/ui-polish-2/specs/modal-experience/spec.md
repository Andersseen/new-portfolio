## ADDED Requirements

### Requirement: Loading state is visible

While a modal's details load, the dialog SHALL show a skeleton shaped like the final content,
fully opaque, from the first frame, and mark the dialog `aria-busy`.

#### Scenario: Slow details chunk
- **WHEN** a card is opened and the details chunk takes seconds to arrive
- **THEN** the skeleton is visible and non-empty until the details replace it

### Requirement: Dialogs are sized to their content

A modal SHALL be as tall as its content (within a minimum and a maximum, scrolling inside past
the maximum) and SHALL NOT leave a large empty area below the content.

#### Scenario: Short content
- **WHEN** the stack, articles or services modal is open on a tall viewport
- **THEN** the space below the last content element is at most the body padding

### Requirement: Surfaces use palette tokens

Cards and hairlines SHALL render the palette's own colours, with no hue shift.

#### Scenario: Design system card
- **WHEN** the design modal is open
- **THEN** a `volt-card`'s background equals `var(--surface)`

### Requirement: Navbar stays solid over scrolled content

The navbar SHALL keep its solid state while the page is scrolled, including while a menu has
locked scrolling, and a language switch SHALL keep the reader's scroll position.

#### Scenario: Switch language while scrolled
- **WHEN** the page is scrolled, the language menu is opened and another language is chosen
- **THEN** the bar is visible and solid throughout, and the scroll offset is restored
