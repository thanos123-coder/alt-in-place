# Alt In Place

Review reused images across a publication for conflicting roles, missing link purposes and unmatched long descriptions.

As an accessibility editor, you find a publisher’s compass logo in a decorative border, a link to the map and a diagram legend. Copying one description to all three would hide the link’s purpose. Use your illustration inventory to decide which occurrences need independent review.

## Recover a missing long description

A long-description review proposes unique same-art candidates and traces matching, mismatched and unused records. Legend points at L2 for Harbor. L1 is the only Compass candidate, and the reverse list shows the wrong-art use of L2.

Every populated long-description reference has its own occurrence row with the original identifier, location and artwork match.

![Alt In Place offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `descriptionRepairs` in Results. For a broken complex-image reference, inspect the preview of a sole same-art candidate. If several records match, compare them in descriptions. Check descriptionUse before editing any shared text.

Filter descriptionLinks by longId to find all affected occurrences. Use useRow to locate the source even when the name contains a pipe.

Matching artwork does not establish that the text fits the local purpose. An unused record may be needed in another edition. Blank references are omitted from this reverse list. Review descriptionRepairs for complex images needing a new link.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**The chapter link opens the index** — Chapter now links to the index. Its missing alternative still needs review, but the wording from the Contents map link is no longer suggested.

Choose **Compare examples** to load the second case and inspect `occurrence`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Check the spacing table if a reuse suggestion disappears. Extra spaces can separate artwork IDs or break a long description reference.

## Input reference

- **`uses`** · Each unique use identifies shared art, location and role from decorative, informative, link or complex. Record alt text, intended purpose and optional longId. Blank alt means an empty alternative.
  
  Headers — `use`, `art`, `location`, `role`, `alt`, `purpose`, `longId`
- **`descriptions`** · Each unique longId identifies one art item and its extended description in text.
  
  Headers — `longId`, `art`, `text`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `artwork` · 1 sample rows
- `occurrence` · 5 sample rows
- `spacing` · 0 sample rows
- `descriptionRepairs` · 1 sample rows
- `descriptionUse` · 2 sample rows
- `descriptionLinks` · 1 sample rows

First row of `descriptionRepairs` from the included example

```json
{
  "use": "Legend",
  "location": "Appendix",
  "art": "Compass",
  "purpose": "Read key",
  "currentId": "L2",
  "reference": "Wrong artwork",
  "linkedArt": "Harbor",
  "matchingRecords": 1,
  "candidateId": "L1",
  "preview": "The arrow points north above the four bearings.",
  "action": "Review candidate"
}
```

The art editor checks artwork for divergent roles. The occurrence table lists findings and possible wording for individual locations. Correct a purpose, then rerun to see whether a repeated image still qualifies for reuse.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv descriptionRepairs
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace uses=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `alt-in-place --demo`. Remove it with `npm uninstall --global alt-in-place`.

## Method and limits

Group occurrences by art and compare role and stated purpose. Flag text on decorative uses, empty alternatives elsewhere, absent link purposes and missing or mismatched long descriptions on complex uses. Suggest reuse only when role and nonempty purpose match and there is exactly one distinct existing alternative in that group.

This inventory cannot judge the quality of prose or detect context already communicated by nearby content. Inspect the finished reading experience.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
