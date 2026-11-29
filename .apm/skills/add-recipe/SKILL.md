---
name: add-recipe
description: Turn raw recipe text, notes, or a draft with optional photos into a Dutch and English recipe for this repository. Use when asked to add or import a new recipe to the site.
---

# Add a recipe

1. Read the supplied recipe and a comparable recipe under `content/recipes`. Identify the yield, quantities, timings, temperatures, components, and available photos. Rewrite rough notes into concise, chronological cooking steps. Preserve the author's method and measurements. Resolve meaningful contradictions with the user and flag any assumptions.
2. Offer a few distinct title options in the user's language. Wait for explicit title confirmation before finalizing the title, its translation, or the slug and writing the recipe files. While waiting, prepare the rewrite and locate the photos. A title copied from raw recipe text is a candidate unless the user explicitly confirms it. In the same question, ask for the actual cooking date or dates if they were not provided. Store confirmed dates as an identical `cookedOn: ["YYYY-MM-DD"]` list in both languages. Accept multiple dates and omit the field if none are confirmed. Never infer cooking dates from Git or `createdAt`.
3. Create `content/recipes/<slug>/index.nl.md` and `index.en.md`. Keep quantities, cooking details, yield, and image order equivalent across languages. Follow the frontmatter in a comparable recipe and check `src/modules/recipe/domain/schemas.ts` when unsure. Use minute values for timings, include explicit elapsed time when steps overlap or require overnight waiting, and distinguish optional chilling from required waiting. Attribute any supplied source in `sources`. Keep the original source title and language for linked references in both recipe versions. Do not translate source labels.
4. Copy the supplied local photos into the recipe's `images/` directory, preserving the original files. Use descriptive filenames and reference them in both versions' `images` arrays. The first photo is the recipe card and main gallery photo. Use the user's order when supplied. Otherwise put the strongest photo of the finished dish first, followed by useful additional views, and report the choice. If a named photo is missing, look for close filename matches before asking. Use the existing local photo studio for requested variants or crops. A preview alone does not apply a variant. Check both language files reference the chosen image after applying it. See `tools/image-enhancements/README.md`.

## Site Markdown

- Never use em dashes (U+2014) in either language version, including titles, descriptions, ingredients, instructions, notes, and source labels. Rephrase with separate sentences, commas, or parentheses. Keep en dashes in numeric ranges.

- Start with one plain-text description paragraph after the YAML frontmatter. Use `## Ingrediënten` and `## Bereiding` for Dutch and `## Ingredients` and `## Instructions` for English.
- For separate preparations, use `## Onderdelen` or `## Components`, a `###` heading per component, and `####` headings for each ingredient and instruction section. Keep a single cohesive preparation in the simple format.
- Put each ingredient on its own `- ` line. Write quantity, unit, ingredient and optional notes in that order. Prefer metric units and parser-friendly quantities. For example, `- 150 ml sojasaus {scale}` and `- 1/2 tl limoensap {scale}`. Use `{scale}` for measured quantities that should scale. Use plain text for ingredients to taste, and keep fixed equipment instructions out of scalable quantities. Check the ingredient parser for ranges, fractions and localized units when needed.
- Use a numbered list with one actionable step per item. Include heat, timing and sensory cues where supplied. Keep amounts tied to the ingredient list and check that measured ingredients are used in the steps.
- The site parses recipe content into fields and renders many of those fields as plain text. Keep titles, descriptions, ingredients, steps and notes free of inline Markdown such as bold markers, backticks and links. Avoid tables, nested lists, raw HTML and pasted entities. Use plain wording for stage labels within steps, and plain bullet lines under `## Notities` or `## Notes`. Put external links in source metadata.

## Verify

Run the repository's recipe validation. For a focused strict check, build the CLI with `corepack pnpm recipe:build` if needed, then run `node tools/cli/dist/index.js validate content/recipes/<slug> --strict`. Review both language files for matching values, valid photo references, ingredient scaling and stray formatting. If the local site is running, check both recipe pages and the gallery order. Commit, push, or open a PR when requested.
