import Groq from "groq-sdk";
import { Property } from "../Models/propertyModel.js";
import {
  buildPropertyDescriptionPrompt,
  buildTripGeniePrompt,
  escapeRegex,
  normalizeDestination,
  parseAndValidateTripPlan,
} from "../utils/aiHelpers.js";

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new Groq({
    apiKey: apiKey.trim(),
    timeout: 20000,
  });
};

const getGroqModel = () =>
  process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b";

const classifyGroqError = (aiErr) => {
  const status = aiErr?.status || aiErr?.response?.status;
  const errCode = aiErr?.error?.error?.code || aiErr?.code || "";
  const rawMessage = String(aiErr?.message || "");

  if (
    aiErr?.name === "APIConnectionTimeoutError" ||
    /timeout|timed out/i.test(rawMessage)
  ) {
    return {
      httpStatus: 504,
      code: "GROQ_TIMEOUT",
      message: "The Groq AI service timed out. Please try again in a moment.",
    };
  }

  if (
    status === 401 ||
    /invalid_api_key|invalid api key|unauthorized/i.test(
      `${errCode} ${rawMessage}`
    )
  ) {
    return {
      httpStatus: 502,
      code: "INVALID_GROQ_API_KEY",
      message:
        "Groq rejected the server's GROQ_API_KEY (invalid or revoked key). Update backend/.env and restart the backend.",
    };
  }

  if (
    status === 429 ||
    /rate_limit|rate limit|too many requests/i.test(`${errCode} ${rawMessage}`)
  ) {
    return {
      httpStatus: 429,
      code: "GROQ_RATE_LIMIT",
      message:
        "Groq AI rate limit reached. Please wait a short moment and try again.",
    };
  }

  if (
    status === 404 ||
    /model_not_found|decommissioned|unsupported.*model|does not exist/i.test(
      `${errCode} ${rawMessage}`
    )
  ) {
    return {
      httpStatus: 502,
      code: "UNSUPPORTED_GROQ_MODEL",
      message: `Configured GROQ_MODEL ("${getGroqModel()}") is unsupported or unavailable on Groq.`,
    };
  }

  return {
    httpStatus: 502,
    code: "GROQ_PROVIDER_ERROR",
    message:
      "Failed to generate response from the Groq AI provider. Please try again.",
  };
};

// POST /api/v1/rent/ai/trip-genie
const generateTripPlan = async (req, res) => {
  try {
    const { destination, days, guests, interests } = req.body;
    const rawBudget = req.body.totalBudget ?? req.body.budget;

    if (!destination || typeof destination !== "string" || !destination.trim()) {
      return res.status(400).json({
        status: "fail",
        code: "VALIDATION_ERROR",
        message: "Destination is required.",
      });
    }

    const parsedBudget = Number(rawBudget);
    if (Number.isNaN(parsedBudget) || parsedBudget <= 0) {
      return res.status(400).json({
        status: "fail",
        code: "VALIDATION_ERROR",
        message: "Total budget must be a positive number.",
      });
    }

    const parsedDays = Number(days);
    if (!Number.isInteger(parsedDays) || parsedDays < 1 || parsedDays > 14) {
      return res.status(400).json({
        status: "fail",
        code: "VALIDATION_ERROR",
        message: "Number of days must be a whole number between 1 and 14.",
      });
    }

    const parsedGuests = Number(guests);
    if (
      !Number.isInteger(parsedGuests) ||
      parsedGuests < 1 ||
      parsedGuests > 20
    ) {
      return res.status(400).json({
        status: "fail",
        code: "VALIDATION_ERROR",
        message: "Guest count must be a whole number between 1 and 20.",
      });
    }

    const interestsList = Array.isArray(interests)
      ? interests.map((item) => String(item).trim()).filter(Boolean)
      : String(interests || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

    if (interestsList.length === 0) {
      return res.status(400).json({
        status: "fail",
        code: "VALIDATION_ERROR",
        message: "Please provide at least one interest.",
      });
    }

    const groq = getGroqClient();
    if (!groq) {
      return res.status(503).json({
        status: "fail",
        code: "MISSING_GROQ_API_KEY",
        message:
          "AI Trip Genie is currently unavailable because GROQ_API_KEY is not configured in backend/.env.",
      });
    }

    const prompt = buildTripGeniePrompt({
      destination: destination.trim(),
      totalBudget: parsedBudget,
      days: parsedDays,
      guests: parsedGuests,
      interests: interestsList,
    });

    let completion;
    try {
      completion = await groq.chat.completions.create({
        model: getGroqModel(),
        messages: [
          {
            role: "system",
            content:
              "You are a helpful travel planner that strictly outputs valid JSON.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.6,
        max_tokens: 2500,
        response_format: { type: "json_object" },
      });
    } catch (aiErr) {
      const classified = classifyGroqError(aiErr);
      console.error("Groq Trip Genie error:", classified.code, aiErr?.status || "");
      return res.status(classified.httpStatus).json({
        status: "fail",
        code: classified.code,
        message: classified.message,
      });
    }

    const rawContent = completion?.choices?.[0]?.message?.content || "";
    let itinerary;
    try {
      itinerary = parseAndValidateTripPlan(rawContent, parsedDays);
    } catch (parseErr) {
      console.error("Trip Genie JSON parse error:", parseErr.message);
      return res.status(502).json({
        status: "fail",
        code: "MALFORMED_AI_RESPONSE",
        message:
          "The AI returned a malformed itinerary response. Please try generating again.",
      });
    }

    // Normalize destination and query up to 6 matching properties
    const { trimmed, compact } = normalizeDestination(destination);
    const escapedCompact = escapeRegex(compact);
    const escapedTrimmed = escapeRegex(trimmed);
    const perNightBudget = Math.floor(parsedBudget / parsedDays);

    const recommendedProperties = await Property.find({
      $or: [
        { "address.city": new RegExp(escapedCompact, "i") },
        { "address.state": new RegExp(escapedCompact, "i") },
        { "address.area": new RegExp(escapedTrimmed, "i") },
        { "address.area": new RegExp(escapedCompact, "i") },
      ],
      maximumGuest: { $gte: parsedGuests },
      price: { $lte: perNightBudget },
    })
      .sort({ price: 1 })
      .limit(6);

    res.status(200).json({
      status: "success",
      data: {
        itinerary,
        searchCriteria: {
          destination: trimmed,
          totalBudget: parsedBudget,
          days: parsedDays,
          guests: parsedGuests,
          perNightBudget,
          interests: interestsList,
        },
        recommendedProperties,
      },
    });
  } catch (err) {
    console.error("Unexpected Trip Genie error:", err);
    res.status(500).json({
      status: "fail",
      code: "INTERNAL_ERROR",
      message: "Internal server error while planning trip.",
    });
  }
};

// POST /api/v1/rent/ai/generate-description (protected)
const generatePropertyDescription = async (req, res) => {
  try {
    const {
      propertyName,
      propertyType,
      roomType,
      area,
      city,
      state,
      maximumGuest,
      price,
      amenities,
      chekInTime,
      chekOutTime,
      extraInfo,
    } = req.body;

    const hasCoreFacts = Boolean(
      (propertyName && String(propertyName).trim()) ||
        (city && String(city).trim()) ||
        (propertyType && String(propertyType).trim())
    );

    if (!hasCoreFacts) {
      return res.status(400).json({
        status: "fail",
        code: "VALIDATION_ERROR",
        message:
          "Please fill in at least the property name, type, or city before generating a description.",
      });
    }

    const groq = getGroqClient();
    if (!groq) {
      return res.status(503).json({
        status: "fail",
        code: "MISSING_GROQ_API_KEY",
        message:
          "AI description generator is unavailable because GROQ_API_KEY is not configured in backend/.env.",
      });
    }

    const normalizedAmenities = Array.isArray(amenities)
      ? amenities
          .map((a) => (typeof a === "string" ? a : a?.name))
          .filter(Boolean)
      : [];

    const prompt = buildPropertyDescriptionPrompt({
      propertyName: propertyName?.trim(),
      propertyType: propertyType?.trim(),
      roomType: roomType?.trim(),
      area: area?.trim(),
      city: city?.trim(),
      state: state?.trim(),
      maximumGuest: maximumGuest ? Number(maximumGuest) : undefined,
      price: price ? Number(price) : undefined,
      amenities: normalizedAmenities,
      chekInTime: chekInTime?.trim(),
      chekOutTime: chekOutTime?.trim(),
      extraInfo: extraInfo?.trim(),
    });

    let completion;
    try {
      completion = await groq.chat.completions.create({
        model: getGroqModel(),
        messages: [
          {
            role: "system",
            content:
              "You write factual, concise 3-4 sentence accommodation descriptions. Never invent amenities, locations, views, or claims not explicitly provided.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
        max_tokens: 600,
      });
    } catch (aiErr) {
      const classified = classifyGroqError(aiErr);
      console.error("Groq description error:", classified.code, aiErr?.status || "");
      return res.status(classified.httpStatus).json({
        status: "fail",
        code: classified.code,
        message: classified.message,
      });
    }

    const description = completion?.choices?.[0]?.message?.content?.trim();
    if (!description) {
      return res.status(502).json({
        status: "fail",
        code: "MALFORMED_AI_RESPONSE",
        message: "AI returned an empty description. Please try again.",
      });
    }

    res.status(200).json({
      status: "success",
      data: { description },
    });
  } catch (err) {
    console.error("Unexpected description generator error:", err);
    res.status(500).json({
      status: "fail",
      code: "INTERNAL_ERROR",
      message: "Internal server error while generating description.",
    });
  }
};

export { generateTripPlan, generatePropertyDescription };
