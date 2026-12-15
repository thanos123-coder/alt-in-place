# Alt In Place

Creative production · Product report · Version 0.2.0 · 15 December 2026

**Review reused images across a publication for conflicting roles, missing link purposes and unmatched long descriptions.**

## Who would open it

As an accessibility editor, you find a publisher’s compass logo in a decorative border, a link to the map and a diagram legend. Copying one description to all three would hide the link’s purpose. Use your illustration inventory to decide which occurrences need independent review.

## Recover a missing long description

An editor who finds a chart pointing at the wrong extended description needs to know whether suitable copy already exists and who else relies on the current text. Alt In Place flags references to the wrong artwork and suggests short alternatives by purpose. Recovering a long reference still requires searching the inventory by hand.

A long-description review proposes unique same-art candidates and traces matching, mismatched and unused records.

Select `descriptionRepairs` in **Results**. For a broken complex-image reference, inspect the preview of a sole same-art candidate. If several records match, compare them in descriptions. Check descriptionUse before editing any shared text.

**Worked example** — Legend points at L2 for Harbor. L1 is the only Compass candidate, and the reverse list shows the wrong-art use of L2.

## Research and comparison

* [W3C complex images tutorial](https://www.w3.org/WAI/tutorials/images/complex/) — The short description identifies the image, while the detailed account carries its essential information. Fixing the short alternative alone can leave a reader with the wrong chart explanation.

* [DAISY on long descriptions](https://kb.daisy.org/publishing/docs/metadata/schema.org/accessibilityFeature/longDescription.html) — DAISY describes extended coverage for complex material where the short alternative is insufficient. Reviewing that coverage by occurrence helps locate gaps even when the art library contains a description.

The W3C examples associate an image with explanatory text in several ways. This inventory holds explicit identifiers, so it can reconcile those links and trace shared descriptions before a production editor changes one.

## Design and verification for version 0.2

Add a description repair sheet for complex occurrences and a reverse inventory of existing descriptions. Show a unique same-art candidate for a broken link, withhold a choice among competing records and distinguish valid references, wrong-art uses and unreferenced copy.

Index descriptions by literal artwork identifier and by description ID. Visit each use once to classify its current reference. For broken complex uses, distinguish zero, one and several exact candidates. Show a bounded text preview for a sole candidate and the location of the affected use. Keep the existing spacing warnings and avoid merging near matches.

**Check this case** — Legend points to Harbor description L2. Show Compass description L1 for review, with L2 carrying a wrong-art reference. A second Compass description must suppress the single suggestion. Correcting Legend to L1 leaves L2 unreferenced if no other use points there.

A shared artwork ID cannot establish that the wording explains this particular use. An unreferenced record may belong to another edition.

**Implementation limits** — Matching artwork does not establish that the text fits the local purpose. An unused record may be needed in another edition.

## Follow-up review

Every populated long-description reference has its own occurrence row with the original identifier, location and artwork match.

Filter descriptionLinks by longId to find all affected occurrences. Use useRow to locate the source even when the name contains a pipe.

**Regression case** — A use named Chart | Legend stays on one row. A padded L1 reference stays separate from the valid L1 link.

Blank references are omitted from this reverse list. Review descriptionRepairs for complex images needing a new link.

## Alternate example · The chapter link opens the index

Chapter now links to the index. Its missing alternative still needs review, but the wording from the Contents map link is no longer suggested.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `occurrence` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Check the spacing table if a reuse suggestion disappears. Extra spaces can separate artwork IDs or break a long description reference.

## Why build a separate tool

Group occurrences by shared artwork and contrast the intended purpose in each location before suggesting any wording be reused.

Try that task with [daisy/ace](https://github.com/daisy/ace) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`alt text stars:>=1000`](https://github.com/search?type=repositories&q=alt+text+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`alt text in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=alt+text+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`uses`** — Each unique use identifies shared art, location and role from decorative, informative, link or complex. Record alt text, intended purpose and optional longId. Blank alt means an empty alternative.

* **`descriptions`** — Each unique longId identifies one art item and its extended description in text.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Group occurrences by art and compare role and stated purpose. Flag text on decorative uses, empty alternatives elsewhere, absent link purposes and missing or mismatched long descriptions on complex uses. Suggest reuse only when role and nonempty purpose match and there is exactly one distinct existing alternative in that group.

## What to do with the result

The art editor checks artwork for divergent roles. The occurrence table lists findings and possible wording for individual locations. Correct a purpose, then rerun to see whether a repeated image still qualifies for reuse.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`uses`** — `use` (string), `art` (string), `location` (string), `role` (string), `alt` (string), `purpose` (string), `longId` (string)

* **`descriptions`** — `longId` (string), `art` (string), `text` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`artwork`** · 1 → 1 rows. `art`, `uses`, `roles`, `mixedRoles`, `purposes`, `review`.

* **`occurrence`** · 5 → 5 rows. `use`, `art`, `location`, `role`, `alt`, `purpose`, `longId`, `status`, `candidate`.

* **`spacing`** · 0 → 0 rows. Empty in both examples.

* **`descriptionRepairs`** · 1 → 1 rows. `use`, `location`, `art`, `purpose`, `currentId`, `reference`, `linkedArt`, `matchingRecords`, `candidateId`, `preview`, `action`.

* **`descriptionUse`** · 2 → 2 rows. `longId`, `art`, `matchingUses`, `wrongArtUses`, `matchingCount`, `wrongArtCount`, `unreferenced`, `action`.

* **`descriptionLinks`** · 1 → 1 rows. `longId`, `use`, `useRow`, `location`, `role`, `art`, `linkedArt`, `reference`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

This inventory cannot judge the quality of prose or detect context already communicated by nearby content. Inspect the finished reading experience.

## Acceptance cases

A decorative occurrence with blank alt passes. A link without purpose needs review. A long description belonging to another image cannot satisfy a complex use.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Artwork identity does not override role or purpose
* Changing reference corrects a mismatched description
* Competing wording withholds recommendation
* Duplicate identifiers cannot establish a unique long description
* Spacing hints identify both source tables without merging artwork
* Legend has a single same-art candidate and one mislinked record
* A second same-art record suppresses a shortcut even with identical text
* Repairing a link updates all affected reverse references
* Every literal description link has one source row even with pipes or missing targets
* Reject excessive exported text before serialization
* Bound repeated joins inside the engine before exporting

## Pilot before broader release

Have a screen reader user review a sample of repeated artwork. Compare missed context errors and unacceptable reuse suggestions with a manual audit.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
