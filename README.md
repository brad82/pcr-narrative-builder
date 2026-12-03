# PCR Narrative Builder (proof of concept)

Build the three PCR narrative boxes (Signs/Symptoms, First Aid on Scene, First Aid at Base) from ordered blocks.
Offline web app. All data stays on the device (IndexedDB).

```bash
npm install
npm run dev      # develop
npm test         # engine tests
npm run build && npm run preview   # offline/PWA build
```

## Layout
- `src/engine/` – pure TypeScript, no React. Types, sentence engine, report helpers. Ports to the iPhone app.
- `src/blocks/` – block definitions (plain data). **Edit wording here.**
- `src/templates/` – pre-filled reports (Isolated Long Bone Injury, Isolated Head Injury).
- `src/storage/` – on-device history.
- `src/ui/` – MUI interface.

## Where a block appears in "Add block"
- `path`: folders above it, e.g. `['Standard Treatments', 'Musculoskeletal']`. New folders appear automatically.
- `keywords`: extra search words (synonyms, abbreviations), e.g. `['glasgow', 'coma']`.
- `phase`: `'scene'`, `'base'` or `'any'` decides which tab offers it.
- Order in the picker follows the order of `BLOCKS` in `src/blocks/index.ts`.

## Medication contraindications
Each medication in `src/blocks/medications.ts` takes a list of contraindications. The patroller must tap **Confirm: none met** before the block is added. An unconfirmed block (e.g. a duplicate) adds nothing to the narrative. This uses the `confirm` field type, which any block can use.

## Writing block sentences
Each block has `narrative` sentences (→ On Scene / At Base box) and `findings` sentences (→ Signs/Symptoms).

| Syntax | Meaning |
| --- | --- |
| `{id}` | the field's phrase (option `phrase`, else its label lower-cased) |
| `{id\|text}` | fallback text when the field is empty |
| `{id!}` | required: drop the whole sentence if empty |
| `{id.e}` | GCS part (`e`, `v`, `m`) |
| `[ ... ]` | optional group: removed if any placeholder inside is empty |

A sentence with placeholders where none are filled is dropped. Sentences with no placeholders always appear. Start a sentence with `!` to always keep it, e.g. `'!Acetaminophen[ {dose}] given PO[ at {time}].'`

Example: `'Patient found {position}[ on {surface}].'`
