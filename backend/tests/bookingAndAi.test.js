import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateNightsAndTotal,
  datesOverlap,
  hasBookingConflict,
} from "../src/utils/bookingUtils.js";
import {
  buildPropertyDescriptionPrompt,
  normalizeDestination,
  parseAndValidateTripPlan,
} from "../src/utils/aiHelpers.js";

test("datesOverlap detects overlapping date ranges", () => {
  assert.equal(
    datesOverlap("2026-12-19", "2026-12-21", "2026-12-19", "2026-12-21"),
    true
  );
  assert.equal(
    datesOverlap("2026-12-19", "2026-12-23", "2026-12-20", "2026-12-22"),
    true
  );
  assert.equal(
    datesOverlap("2026-12-19", "2026-12-22", "2026-12-21", "2026-12-25"),
    true
  );
  assert.equal(
    datesOverlap("2026-12-20", "2026-12-22", "2026-12-18", "2026-12-25"),
    true
  );
});

test("datesOverlap allows back-to-back check-out and check-in on the same day", () => {
  assert.equal(
    datesOverlap("2026-12-19", "2026-12-21", "2026-12-21", "2026-12-24"),
    false
  );
  assert.equal(
    datesOverlap("2026-12-21", "2026-12-24", "2026-12-19", "2026-12-21"),
    false
  );
});

test("hasBookingConflict checks array of currentBookings", () => {
  const bookings = [
    { fromDate: new Date("2026-12-19"), toDate: new Date("2026-12-21") },
    { fromDate: new Date("2026-12-25"), toDate: new Date("2026-12-28") },
  ];
  assert.equal(hasBookingConflict(bookings, "2026-12-20", "2026-12-22"), true);
  assert.equal(hasBookingConflict(bookings, "2026-12-21", "2026-12-25"), false);
  assert.equal(hasBookingConflict([], "2026-12-20", "2026-12-22"), false);
});

test("calculateNightsAndTotal computes nights and rejects invalid ranges", () => {
  const result = calculateNightsAndTotal("2026-12-19", "2026-12-22", 3000);
  assert.equal(result.numberOfNights, 3);
  assert.equal(result.totalPrice, 9000);

  assert.throws(
    () => calculateNightsAndTotal("2026-12-22", "2026-12-22", 3000),
    /at least 1 night/i
  );
  assert.throws(
    () => calculateNightsAndTotal("2026-12-24", "2026-12-22", 3000),
    /at least 1 night/i
  );
});

test("normalizeDestination trims and compacts destination names", () => {
  assert.deepEqual(normalizeDestination("  New Delhi "), {
    trimmed: "New Delhi",
    compact: "newdelhi",
  });
});

test("parseAndValidateTripPlan parses fenced JSON and normalizes days", () => {
  const raw = `\`\`\`json
  {
    "tripTitle": "Goa Coastal Escape",
    "summary": "Three sunny days in Goa.",
    "tips": ["Rent a scooter"],
    "days": [
      {
        "day": 1,
        "title": "North Goa Beaches",
        "morning": "Walk along Candolim Beach",
        "afternoon": "Visit Fort Aguada",
        "evening": "Sunset dinner by the shore"
      }
    ]
  }
  \`\`\``;

  const parsed = parseAndValidateTripPlan(raw, 2);
  assert.equal(parsed.tripTitle, "Goa Coastal Escape");
  assert.equal(parsed.days.length, 1);
  assert.equal(parsed.days[0].morning, "Walk along Candolim Beach");
});

test("parseAndValidateTripPlan rejects malformed JSON or incomplete days", () => {
  assert.throws(() => parseAndValidateTripPlan("not json", 2), /malformed JSON/i);
  assert.throws(
    () =>
      parseAndValidateTripPlan(
        JSON.stringify({ tripTitle: "Test", days: [{ day: 1, morning: "Only" }] }),
        1
      ),
    /morning, afternoon, and evening/i
  );
});

test("buildPropertyDescriptionPrompt prevents inventing unverified claims", () => {
  const prompt = buildPropertyDescriptionPrompt({
    propertyName: "Olive Coastal Inn",
    city: "Chennai",
    amenities: ["Wifi", "Kitchen"],
  });
  assert.match(prompt, /Do NOT invent any amenities/i);
  assert.match(prompt, /Olive Coastal Inn/);
  assert.match(prompt, /Wifi, Kitchen/);
});
