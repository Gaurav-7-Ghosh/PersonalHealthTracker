# Pitch deck

- `personal-health-tracker-pitch.pptx`: 13-slide deck with speaker notes.
- `personal-health-tracker-pitch.pdf`: the same deck as a PDF.

Content comes from two project docs: "Workout & Lifestyle app: what it is and how to scale it" and "Agentic flows for the MVP: review". Pricing, paywall and competitor points are unresearched suggestions and are marked that way on the slides.

## Rebuilding

`source/prep.js` rounds the screenshots (from the project's `health-screens/` and `muscle-map/` folders) into `source/img/`, and `source/build.js` writes the deck with pptxgenjs. Needs `pptxgenjs`, `react`, `react-dom`, `react-icons` and `sharp`, plus the pptx skill's `apply_theme.js` (path in `SKILL`):

```
node prep.js
SKILL=<pptx skill dir> node build.js personal-health-tracker-pitch.pptx
```
