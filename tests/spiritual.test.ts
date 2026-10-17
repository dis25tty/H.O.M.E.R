import { test } from "node:test";
import assert from "node:assert/strict";
import {
  festivalAwareness,
  spiritualBrief,
  panchangLink,
} from "../src/shared/spiritual.js";

test("festival awareness includes an ongoing festival but never repeats lunar dates next year", () => {
  assert.equal(
    festivalAwareness("2026-09-29").today[0].name,
    "Sankashti Chaturthi",
  );
  assert.equal(
    festivalAwareness("2026-10-15").today[0].name,
    "Sharad Navratri",
  );
  assert.equal(festivalAwareness("2026-10-20").today[0].name, "Vijayadashami");
  assert.equal(festivalAwareness("2027-09-29").today.length, 0);
  assert.equal(festivalAwareness("2027-09-29").needsUpdate, true);
  assert.match(spiritualBrief("2027-09-29"), /needs updating/);
  assert.match(
    spiritualBrief("2026-09-30"),
    /does not mean there are no festivals/,
  );
  assert.match(panchangLink("2026-09-29"), /29%2F09%2F2026/);
});
