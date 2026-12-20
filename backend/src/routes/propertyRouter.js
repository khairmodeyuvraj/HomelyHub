import express from "express";
import {
  getProperties,
  getProperty,
  createProperty,
  uploadPropertyImages,
  getMyProperties,
} from "../Controllers/propertyController.js";
import { protect } from "../Controllers/authController.js";

const propertyRouter = express.Router();

propertyRouter.get("/", getProperties);
propertyRouter.post("/", protect, createProperty);
propertyRouter.post("/new", protect, createProperty);
propertyRouter.post("/upload-images", protect, uploadPropertyImages);
propertyRouter.get("/my-listings", protect, getMyProperties);
propertyRouter.get("/:id", getProperty);

export { propertyRouter };
