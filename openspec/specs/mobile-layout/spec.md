# Spec: Mobile Layout

## Purpose

Defines the requirements for responsive, touch-friendly layout behavior on small-screen viewports, covering flex-wrap reflow, input sizing, and body padding.

## Requirements

### Requirement: Input rows wrap on small screens
The `.row` flex containers SHALL use `flex-wrap: wrap` so that inputs and buttons reflow vertically on narrow viewports instead of overflowing.

#### Scenario: Address search row on mobile
- **WHEN** the viewport width is less than 480px
- **THEN** the address input and "Show on map" button SHALL stack vertically, each filling the available width

#### Scenario: Lat/Lng row on mobile
- **WHEN** the viewport width is less than 480px
- **THEN** the latitude and longitude inputs SHALL stack vertically, each filling the full width

### Requirement: Inputs auto-size to fill available width
All `<input>` elements inside `.row` SHALL have `flex: 1 1 0; min-width: 0` so they grow and shrink with the container.

#### Scenario: Input fills row on desktop
- **WHEN** the viewport is wide
- **THEN** inputs SHALL expand to use available space in their row

#### Scenario: Input fills row on mobile
- **WHEN** the viewport is narrow and items wrap
- **THEN** each input SHALL fill 100% of the row width after wrapping

### Requirement: Body padding is touch-friendly on mobile
The page body SHALL have horizontal padding of at least `1rem` on small screens and SHALL NOT clip content.

#### Scenario: No horizontal scroll on mobile
- **WHEN** the viewport is 375px wide
- **THEN** no horizontal scroll SHALL appear and all content SHALL be visible within the viewport
