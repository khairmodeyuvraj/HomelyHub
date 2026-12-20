import express from "express";
import {
  generateTripPlan,
  generatePropertyDescription,
} from "../Controllers/aiController.js";
import { protect } from "../Controllers/authController.js";

const aiRouter = express.Router();

aiRouter.post("/trip-genie", generateTripPlan);
aiRouter.post("/generate-description", protect, generatePropertyDescription);

export { aiRouter };
