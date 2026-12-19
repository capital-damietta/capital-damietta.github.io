# CAPITAL site — backups branch

This branch is not served. GitHub Pages publishes `main` only, so nothing here
is part of https://capital-damietta.github.io/ .

## _backups/backup-1/
Snapshots of the page taken before content removals and the design overhaul:
- index-before-remove-calc-area.html — page before the location and calculator sections were removed
- index-before-remove-how-faq.html — page before the steps and FAQ sections were removed
- removed-how-faq.html — the exact markup of those two removed sections
- styles-before-overhaul.css — the whole previous stylesheet
- plus an older full copy of the site (brand/, fonts/, photos/, index.html, style.css)

## _backups/backup-units-20261218/
The units that were removed from the page, kept so they can be restored:
- cards.json — the card data for the eight New Damietta units
- unit-2.html … unit-9.html — their individual pages
- capital-r7/ — the removed New Administrative Capital unit (pre-removal index.html, unit-1.html, card-r7.html)
- area-photo-removed.html — the page state after the street photo was removed
Each folder has its own README.txt with the details.

## scripts/
- gen-unit-pages.py — builds a per-unit page from a card entry
- add-office-photos.py — fills the office photo strip inside the contact block

Restore anything with `git checkout backups -- <path>`, or fetch the branch:
`git fetch origin backups && git checkout origin/backups -- _backups/...`
