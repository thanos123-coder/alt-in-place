import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, example } from "./engine.mjs";

test("Artwork identity does not override role or purpose", () => {
  const input = structuredClone(example);
  const r = analyze(input);
  assert.equal(r.artwork[0].mixedRoles, true);
  assert.equal(r.occurrence[0].status, "No rule flagged");
  assert.equal(r.occurrence[2].candidate, "Open the harbor map");
  assert.equal(r.occurrence[4].candidate, "");
  assert.match(r.occurrence[4].status, /link purpose/);
});

test("Changing reference corrects a mismatched description", () => {
  const input = structuredClone(example);
  assert.match(analyze(input).occurrence[3].status, /Harbor/);
  input.uses[3].longId = "L1";
  assert.equal(analyze(input).occurrence[3].status, "No rule flagged");
});

test("Competing wording withholds recommendation", () => {
  const input = structuredClone(example);
  input.uses.push({ ...input.uses[1], use: "Back", alt: "Show piers" });
  assert.equal(analyze(input).occurrence[2].candidate, "");
});

test("Duplicate identifiers cannot establish a unique long description", () => {
  const input = structuredClone(example);
  input.descriptions.push(input.descriptions[0]);
  assert.throws(() => analyze(input), /Duplicate/);
});

test("Spacing hints identify both source tables without merging artwork", () => {
  const x = structuredClone(example);
  x.uses[2].art += " ";
  x.descriptions[1].longId += " ";
  const r = analyze(x);
  assert.equal(r.occurrence[2].candidate, "");
  assert.match(r.occurrence[2].status, /spacing in art/);
  assert.deepEqual(
    r.spacing.map((s) => [s.table, s.row, s.suggested]),
    [
      ["uses", 3, "Compass"],
      ["descriptions", 2, "L2"],
    ],
  );
});

test("Legend has a single same-art candidate and one mislinked record", () => {
  const r = analyze(example);
  assert.deepEqual(
    r.descriptionRepairs.map((x) => [x.use, x.currentId, x.candidateId]),
    [["Legend", "L2", "L1"]],
  );
  assert.ok(r.descriptionUse[0].unreferenced);
  assert.equal(r.descriptionUse[1].wrongArtUses, "Legend");
});
test("A second same-art record suppresses a shortcut even with identical text", () => {
  const x = structuredClone(example);
  x.descriptions.push({ ...x.descriptions[0], longId: "L3" });
  const [r] = analyze(x).descriptionRepairs;
  assert.equal(r.matchingRecords, 2);
  assert.equal(r.candidateId, "");
  x.uses[3].art += " ";
  assert.equal(analyze(x).descriptionRepairs[0].matchingRecords, 0);
});
test("Repairing a link updates all affected reverse references", () => {
  const x = structuredClone(example);
  x.uses[3].longId = "L1";
  x.uses.push({ ...x.uses[3], use: "Other", art: "Harbor" });
  const r = analyze(x);
  assert.deepEqual(
    r.descriptionUse.map((x) => [x.matchingCount, x.wrongArtCount, x.unreferenced]),
    [
      [1, 1, false],
      [0, 0, true],
    ],
  );
  assert.equal(r.descriptionRepairs[0].candidateId, "");
  assert.equal(r.descriptionRepairs[1].candidateId, "L2");
});

test("Every literal description link has one source row even with pipes or missing targets", () => {
  const x = structuredClone(example);
  x.uses[3].use = "Chart | Legend";
  x.uses[0].longId = "L1";
  x.uses[1].longId = "L1 ";
  const rows = analyze(x).descriptionLinks;
  assert.deepEqual(
    rows.map((r) => [r.useRow, r.use, r.longId, r.reference]),
    [
      [1, "Border", "L1", "Same artwork"],
      [2, "Contents", "L1 ", "Missing reference"],
      [4, "Chart | Legend", "L2", "Wrong artwork"],
    ],
  );
});
import { calculate } from "./workspace.mjs";
test("Reject excessive exported text before serialization", () => {
  const array = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)),
    longText = "a".repeat(20000);
  const x = {
    descriptions: [
      { longId: "Bad", art: longText, text: "wrong" },
      { longId: longText, art: "A", text: "candidate" },
    ],
    uses: array(14000, (j) => ({
      use: "U" + j,
      art: "A",
      location: "P",
      role: "complex",
      alt: "Alt",
      purpose: "Read",
      longId: "Bad",
    })),
  };
  assert.throws(() => calculate(x), /too large|split|excessive|limit/i);
});
test("Bound repeated joins inside the engine before exporting", () => {
  const array = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)),
    longText = "a".repeat(20000);
  const x = {
    descriptions: [{ longId: "Bad", art: longText, text: "wrong" }],
    uses: array(3300, (j) => ({
      use: "U" + j,
      art: "A",
      location: "P",
      role: "complex",
      alt: "",
      purpose: "Read",
      longId: "Bad",
    })),
  };
  assert.throws(() => analyze(x), /too large|split|excessive|limit/i);
});
