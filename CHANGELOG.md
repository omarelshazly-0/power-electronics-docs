# Change log

## Hallmark review

- Improved the chapter index legibility, keyboard focus and narrow-screen containment while preserving the approved visual direction.
- Removed animation replay controls for reduced-motion preferences and disabled their replay behavior in that mode.
- Increased selected explanatory text and label sizes, bounded image grid tracks and removed a viewport-width calculation from the chapter navigation.
- Centralized existing CSS colours and font stacks as tokens, refined selected labels and replaced the decorative brand glyph with an SVG.
- Improved control states and technical-label legibility, adjusted the power-budget heading column, and verified responsive navigation and reduced motion.

## Project identity and team

- Shortened student names in the website roster while keeping compound names intact.
- Added the university, department, instructor, teaching assistant and ten student names from the technical report cover to a dedicated website section.
- Added direct team navigation and share descriptions; student IDs are omitted from the public website.


## Mobile diagrams and information layout

- Reworked the system and protection diagrams as vertical flows and removed horizontal diagram scrolling.
- Adapted chart labels and condensed the monitoring and validation summaries for smaller screens.
- Kept proposed and unverified status visible; numerical values remain sourced from the specification data.

## GitHub Pages preparation

- Added a GitHub Actions workflow to build and deploy the website from `main`.
- Configured Vite for both the repository Pages URL and user-site URLs.
- Added the current final report PDF to the website and linked it in “Engineering, in detail”.
- Included the editable DOCX and final PDF in the repository; left original sources and drafts out of the upload.
- Included only the canonical numerical specification JSON required by the website build; original source documents remain out of the repository.
