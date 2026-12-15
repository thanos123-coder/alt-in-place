export const example = {
  uses: [
    {
      use: "Border",
      art: "Compass",
      location: "Cover",
      role: "decorative",
      alt: "",
      purpose: "",
      longId: "",
    },
    {
      use: "Contents",
      art: "Compass",
      location: "Contents",
      role: "link",
      alt: "Open the harbor map",
      purpose: "Open map",
      longId: "",
    },
    {
      use: "Chapter",
      art: "Compass",
      location: "Chapter 3",
      role: "link",
      alt: "",
      purpose: "Open map",
      longId: "",
    },
    {
      use: "Legend",
      art: "Compass",
      location: "Appendix",
      role: "complex",
      alt: "Wind directions",
      purpose: "Read key",
      longId: "L2",
    },
    {
      use: "Menu",
      art: "Compass",
      location: "Credits",
      role: "link",
      alt: "",
      purpose: "",
      longId: "",
    },
  ],
  descriptions: [
    {
      longId: "L1",
      art: "Compass",
      text: "The arrow points north above the four bearings.",
    },
    {
      longId: "L2",
      art: "Harbor",
      text: "The east pier is beside the ferry.",
    },
  ],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function ids(rows, key) {
  const map = new Map();
  for (const row of rows) {
    fields(row, key);
    check(!map.has(row[key]), "Duplicate " + key + " " + row[key]);
    map.set(row[key], row);
  }
  return map;
}

function indexed(...parts) {
  return JSON.stringify(parts);
}

function group(rows, key) {
  const out = new Map();
  for (const row of rows) {
    const k = key(row);
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(row);
  }
  return out;
}

function fields(row, names) {
  for (const key of names.split(" ")) check(row[key].trim().length > 0, "Enter a nonblank " + key);
}

export function analyze(input) {
  const { uses, descriptions } = input,
    byId = ids(descriptions, "longId");
  ids(uses, "use");
  for (const d of descriptions) fields(d, "art text");
  const spacing = [];
  for (const [table, records] of [
    ["uses", uses],
    ["descriptions", descriptions],
  ])
    for (const [i, record] of records.entries())
      for (const field of ["art", "longId"]) {
        const value = record[field];
        if (value !== value.trim())
          spacing.push({ table, row: i + 1, field, value, suggested: value.trim() });
      }
  const alternatives = new Map(),
    key = (u) => indexed(u.art, u.role, u.purpose.trim());
  for (const u of uses) {
    fields(u, "art location role");
    check(["decorative", "informative", "link", "complex"].includes(u.role), "Unknown role for " + u.use);
    const k = key(u);
    if (!alternatives.has(k)) alternatives.set(k, new Set());
    if (u.alt.trim()) alternatives.get(k).add(u.alt.trim());
  }
  let warningBudget = 8000000;
  const occurrence = uses.map((u) => {
    const findings = [],
      wording = alternatives.get(key(u));
    const decorative = u.role === "decorative",
      alt = u.alt.trim();
    if (u.art !== u.art.trim()) findings.push("Check spacing in art ID");
    if (u.longId !== u.longId.trim()) findings.push("Check spacing in long description ID");
    if (decorative && alt) findings.push("Text on decorative use");
    if (!decorative && !alt) findings.push("Missing alternative");
    if (u.role === "link" && !u.purpose.trim()) findings.push("Missing link purpose");
    if (u.role === "complex") {
      const d = byId.get(u.longId);
      if (!d) findings.push("Missing long description");
      else if (d.art !== u.art) findings.push("Long description belongs to " + d.art);
    }
    if (!decorative && u.purpose.trim() && wording.size > 1) findings.push("Competing wording");
    const candidate = !decorative && !alt && u.purpose.trim() && wording.size === 1 ? [...wording][0] : "";
    warningBudget -= findings.reduce((n, f, i) => n + f.length + (i ? 3 : 0), 0);
    check(warningBudget >= 0, "Occurrence warnings too large. Split this inventory or shorten artwork IDs.");
    return { ...u, status: findings.length ? findings.join(" | ") : "No rule flagged", candidate };
  });
  const artwork = [];
  for (const [art, rows] of group(occurrence, (r) => r.art)) {
    const roles = new Set(rows.map((r) => r.role));
    artwork.push({
      art,
      uses: rows.length,
      roles: [...roles].join(" | "),
      mixedRoles: roles.size > 1,
      purposes: new Set(rows.map((r) => r.purpose.trim()).filter(Boolean)).size,
      review: rows.filter((r) => r.status !== "No rule flagged").length,
    });
  }
  const catalog = group(descriptions, (d) => d.art),
    references = group(
      uses.filter((u) => u.longId.trim()),
      (u) => u.longId,
    );
  const descriptionRepairs = [];
  for (const u of uses) {
    if (u.role !== "complex") continue;
    const linked = byId.get(u.longId),
      matches = catalog.get(u.art) ?? [];
    const valid = linked?.art === u.art;
    const sole = !valid && matches.length === 1 ? matches[0] : null;
    const text = sole?.text ?? "";
    const end = /[\uD800-\uDBFF]/u.test(text[199]) ? 199 : 200;
    descriptionRepairs.push({
      use: u.use,
      location: u.location,
      art: u.art,
      purpose: u.purpose,
      currentId: u.longId,
      reference: valid ? "Same artwork" : linked ? "Wrong artwork" : "Missing reference",
      linkedArt: linked?.art ?? "",
      matchingRecords: matches.length,
      candidateId: sole?.longId ?? "",
      preview: text.length > 200 ? text.slice(0, end) + "…" : text,
      action: valid
        ? "Check current wording"
        : sole
          ? "Review candidate"
          : matches.length
            ? "Compare same-art records"
            : "Find or write description",
    });
  }
  const descriptionUse = descriptions.map((d) => {
    const refs = references.get(d.longId) ?? [];
    const correct = refs.filter((u) => u.art === d.art),
      wrong = refs.filter((u) => u.art !== d.art);
    const links = (items) => items.map((u) => u.use).join(" | ");
    return {
      longId: d.longId,
      art: d.art,
      matchingUses: links(correct),
      wrongArtUses: links(wrong),
      matchingCount: correct.length,
      wrongArtCount: wrong.length,
      unreferenced: !refs.length,
      action: !refs.length
        ? "Check unused copy"
        : wrong.length
          ? "Verify mismatched links"
          : "Check context before editing",
    };
  });
  const descriptionLinks = [];
  for (const [index, u] of uses.entries()) {
    if (!u.longId.trim()) continue;
    const record = byId.get(u.longId);
    descriptionLinks.push({
      longId: u.longId,
      use: u.use,
      useRow: index + 1,
      location: u.location,
      role: u.role,
      art: u.art,
      linkedArt: record?.art ?? "",
      reference: !record ? "Missing reference" : record.art === u.art ? "Same artwork" : "Wrong artwork",
    });
  }
  return { artwork, occurrence, spacing, descriptionRepairs, descriptionUse, descriptionLinks };
}
