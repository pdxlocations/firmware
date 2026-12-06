// Pin selectRelease() to published Alpha/Beta releases so nightly and revoked builds cannot enter the release pipeline.
const assert = require("node:assert/strict");
const test = require("node:test");
const { selectRelease } = require("./release.cjs");

const alpha = {
  tag_name: "v2.8.3.65961e2",
  name: "Meshtastic Firmware 2.8.3.65961e2 Alpha",
  draft: false,
  published_at: "2026-11-30T00:54:48Z",
};
const beta = {
  ...alpha,
  tag_name: "v2.7.26.54e0d8d",
  name: "Meshtastic Firmware 2.7.26.54e0d8d Beta",
  published_at: "2026-06-24T11:19:27Z",
};

test("selects the newest Alpha/Beta and permits explicit Beta selection", () => {
  assert.equal(selectRelease([beta, alpha]), alpha);
  assert.equal(selectRelease([alpha, beta], "2.7.26"), beta);
  assert.equal(selectRelease([alpha, beta], beta.tag_name), beta);
});

test("rejects nightly, revoked, draft, unpublished, and unclassified releases", () => {
  const excluded = [
    { name: "Meshtastic Firmware 2.8.3.eb99f95 Nightly", tag_name: "v2.8.3.eb99f95" },
    { tag_name: "v2.8.3.65961e2-nightly" },
    { name: alpha.name + " (Revoked)" },
    { tag_name: "v2.8.3.65961e2-revoked" },
    { draft: true },
    { published_at: null },
    { name: "Meshtastic Firmware 2.8.3.65961e2" },
    { name: null },
  ];
  for (const overrides of excluded) {
    const release = { ...alpha, published_at: "2026-12-06T00:00:00Z", ...overrides };
    assert.equal(selectRelease([release, beta]), beta);
    assert.throws(() => selectRelease([release], release.tag_name), /No published Meshtastic Alpha\/Beta release/);
  }
});
