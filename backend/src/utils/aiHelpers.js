/**
 * Pure helpers for AI Trip Genie parsing/validation and destination normalization.
 */

export const normalizeDestination = (destination = "") => {
  const trimmed = String(destination).trim();
  const compact = trimmed.toLowerCase().replace(/\s+/g, "");
  return { trimmed, compact };
};

export const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const extractJsonPayload = (rawText) => {
  if (typeof rawText !== "string" || !rawText.trim()) {
    throw new Error("AI returned an empty response.");
  }

  let cleaned = rawText.trim();
  // Strip optional markdown code fences
  const fencedMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fencedMatch) {
    cleaned = fencedMatch[1].trim();
  }

  // Extract outermost JSON object if extra prose surrounds it
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new Error("AI returned malformed JSON that could not be parsed.");
  }
};

const normalizeActivity = (val, fallback) => {
  if (typeof val === "string" && val.trim()) return val.trim();
  if (val && typeof val === "object") {
    const parts = [val.activity || val.title, val.details || val.description]
      .filter((p) => typeof p === "string" && p.trim())
      .map((p) => p.trim());
    if (parts.length > 0) return parts.join(" — ");
  }
  return fallback;
};

export const parseAndValidateTripPlan = (rawText, expectedDays) => {
  const parsed = extractJsonPayload(rawText);

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("AI itinerary must be a JSON object.");
  }

  if (!Array.isArray(parsed.days) || parsed.days.length === 0) {
    throw new Error("AI itinerary is missing a non-empty 'days' array.");
  }

  const normalizedDays = parsed.days.slice(0, expectedDays).map((dayObj, index) => {
    if (!dayObj || typeof dayObj !== "object") {
      throw new Error(`Day ${index + 1} entry is invalid.`);
    }

    const morning = normalizeActivity(dayObj.morning, "");
    const afternoon = normalizeActivity(dayObj.afternoon, "");
    const evening = normalizeActivity(dayObj.evening, "");

    if (!morning || !afternoon || !evening) {
      throw new Error(
        `Day ${index + 1} must include morning, afternoon, and evening activities.`
      );
    }

    return {
      day: Number(dayObj.day) || index + 1,
      title:
        typeof dayObj.title === "string" && dayObj.title.trim()
          ? dayObj.title.trim()
          : `Day ${index + 1}`,
      morning,
      afternoon,
      evening,
    };
  });

  return {
    tripTitle:
      typeof parsed.tripTitle === "string" && parsed.tripTitle.trim()
        ? parsed.tripTitle.trim()
        : "Your Personalized Trip Plan",
    summary:
      typeof parsed.summary === "string" && parsed.summary.trim()
        ? parsed.summary.trim()
        : "A curated day-by-day itinerary tailored to your preferences.",
    tips: Array.isArray(parsed.tips)
      ? parsed.tips.filter((t) => typeof t === "string" && t.trim()).slice(0, 5)
      : [],
    days: normalizedDays,
  };
};

export const buildTripGeniePrompt = ({
  destination,
  totalBudget,
  days,
  guests,
  interests,
}) => {
  const interestsText = Array.isArray(interests)
    ? interests.join(", ")
    : String(interests);

  return `Create a ${days}-day travel itinerary for ${destination} for ${guests} guest(s) with a total budget of INR ${totalBudget} and interests: ${interestsText}.

Return ONLY valid JSON matching this exact structure (no markdown, no extra text):
{
  "tripTitle": "Short inviting title",
  "summary": "2-sentence overview of the trip",
  "tips": ["Practical budget/travel tip 1", "Practical tip 2"],
  "days": [
    {
      "day": 1,
      "title": "Theme of the day",
      "morning": "Morning activity details",
      "afternoon": "Afternoon activity details",
      "evening": "Evening activity details"
    }
  ]
}

Requirements:
- Include exactly ${days} items in "days", numbered 1 through ${days}.
- Each day MUST have non-empty string values for "morning", "afternoon", and "evening".
- Keep recommendations realistic for ${destination} and aligned with the budget.`;
};

export const buildPropertyDescriptionPrompt = (facts) => {
  const lines = [];
  if (facts.propertyName) lines.push(`Property Name: ${facts.propertyName}`);
  if (facts.propertyType) lines.push(`Property Type: ${facts.propertyType}`);
  if (facts.roomType) lines.push(`Room Type: ${facts.roomType}`);

  const locationParts = [facts.area, facts.city, facts.state].filter(Boolean);
  if (locationParts.length > 0) {
    lines.push(`Location: ${locationParts.join(", ")}`);
  }

  if (facts.maximumGuest) lines.push(`Maximum Guests: ${facts.maximumGuest}`);
  if (facts.price) lines.push(`Price per Night: INR ${facts.price}`);
  if (Array.isArray(facts.amenities) && facts.amenities.length > 0) {
    lines.push(`Amenities: ${facts.amenities.join(", ")}`);
  }
  if (facts.chekInTime || facts.chekOutTime) {
    lines.push(
      `Check-in / Check-out: ${facts.chekInTime || "11:00"} / ${
        facts.chekOutTime || "13:00"
      }`
    );
  }
  if (facts.extraInfo) lines.push(`Owner Notes: ${facts.extraInfo}`);

  return `Write a concise, warm, accurate 3 to 4 sentence property listing description using ONLY the verified property facts below.

STRICT RULES:
- Do NOT invent any amenities, views, beaches, mountains, distances, nearby landmarks, or claims not explicitly stated in the facts below.
- Do NOT exaggerate or add unverified promises.
- Keep it 3 to 4 sentences long, plain text without markdown headings or bullet points.

Verified Property Facts:
${lines.join("\n")}`;
};
