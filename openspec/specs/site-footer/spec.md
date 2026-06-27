# Spec: Site Footer

## Purpose

Defines the requirements for the page footer, covering company branding, contact information, copyright notice, and visual consistency with the dark theme.

## Requirements

### Requirement: Footer displays company branding
The page SHALL include a `<footer>` element at the bottom of the document containing the ZoomFromTheMoon product name and a brief tagline.

#### Scenario: Footer shows product name
- **WHEN** the page is loaded
- **THEN** the footer SHALL display "ZoomFromTheMoon" as the product name

#### Scenario: Footer shows tagline
- **WHEN** the page is loaded
- **THEN** the footer SHALL display a short description of the product

### Requirement: Footer displays company contact information
The footer SHALL display the company name, mailing address, and contact email address.

#### Scenario: Company name is visible
- **WHEN** the page is loaded
- **THEN** the footer SHALL show "Rehka Solution GmbH"

#### Scenario: Mailing address is visible
- **WHEN** the page is loaded
- **THEN** the footer SHALL show "Wuenschendorf 248", "8200 Gleisdorf", and "Austria"

#### Scenario: Contact email is visible
- **WHEN** the page is loaded
- **THEN** the footer SHALL show the contact email `zoomfromthemoon-preorder@outlook.com`

### Requirement: Footer displays copyright notice
The footer SHALL include a copyright line at the bottom.

#### Scenario: Copyright year and entity
- **WHEN** the page is loaded
- **THEN** the footer SHALL show "© 2026 Rehka Solution GmbH. All rights reserved."

### Requirement: Footer is visually consistent with the dark theme
The footer SHALL use the existing dark color palette (`#161b22` background, `#e6edf3` text) so it integrates with the page design.

#### Scenario: Footer background matches theme
- **WHEN** the page is rendered
- **THEN** the footer background SHALL be dark and contrast-appropriate for text readability
