import mongoose from "mongoose";
import { Property } from "../Models/propertyModel.js";
import { APIFeatures } from "../utils/APIFeatures.js";
import imagekit from "../utils/ImagekitIO.js";

const AMENITY_ICON_MAP = {
  Wifi: "wifi",
  "Wi-Fi": "wifi",
  Kitchen: "kitchen",
  "Free Parking": "local_parking",
  Parking: "local_parking",
  Ac: "ac_unit",
  AC: "ac_unit",
  "Air Conditioning": "ac_unit",
  Tv: "tv",
  TV: "tv",
  Pool: "pool",
  "Swimming Pool": "pool",
  "Washing Machine": "local_laundry_service",
  Gym: "fitness_center",
  Restaurant: "restaurant",
  Bar: "local_bar",
  Spa: "spa",
  "Pet-Friendly": "pets",
};

const uploadSingleImageToImageKit = async (item, userId, index) => {
  if (typeof item === "string") {
    if (item.startsWith("data:image/")) {
      const uploaded = await imagekit.upload({
        file: item,
        fileName: `property_${userId}_${Date.now()}_${index}.jpg`,
        folder: "/homelyhub/properties",
      });
      return { url: uploaded.url, public_id: uploaded.fileId };
    }
    if (/^https?:\/\//i.test(item)) {
      return { url: item, public_id: `ext_${Date.now()}_${index}` };
    }
    throw new Error("Invalid image format.");
  }

  if (item && typeof item === "object") {
    if (typeof item.url === "string" && item.url.startsWith("data:image/")) {
      const uploaded = await imagekit.upload({
        file: item.url,
        fileName: `property_${userId}_${Date.now()}_${index}.jpg`,
        folder: "/homelyhub/properties",
      });
      return { url: uploaded.url, public_id: uploaded.fileId };
    }
    if (typeof item.url === "string" && /^https?:\/\//i.test(item.url)) {
      return {
        url: item.url,
        public_id: item.public_id || `ext_${Date.now()}_${index}`,
      };
    }
  }

  throw new Error("Each image must be a valid image file or URL.");
};

// get all properties
const getProperties = async (req, res) => {
  try {
    const countFeatures = new APIFeatures(Property.find(), req.query)
      .search()
      .filter();
    const total = await countFeatures.query.clone().countDocuments();

    const features = new APIFeatures(Property.find(), req.query)
      .search()
      .filter()
      .paginate();

    const doc = await features.query.sort({ _id: -1 });
    res.status(200).json({
      status: "success",
      no_of_responses: doc.length,
      total,
      data: doc,
    });
  } catch (error) {
    console.error("Error fetching properties:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// get property by id
const getProperty = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        status: "fail",
        message: "Property not found",
      });
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        status: "fail",
        message: "Property not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: property,
    });
  } catch (error) {
    res.status(404).json({
      status: "fail",
      message: error.message,
    });
  }
};

// upload property images to ImageKit
const uploadPropertyImages = async (req, res) => {
  try {
    const rawImages = Array.isArray(req.body.images)
      ? req.body.images
      : req.body.image
      ? [req.body.image]
      : [];

    if (rawImages.length === 0) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide at least one image to upload.",
      });
    }

    const uploaded = await Promise.all(
      rawImages.map((img, idx) =>
        uploadSingleImageToImageKit(img, req.user._id, idx)
      )
    );

    res.status(200).json({
      status: "success",
      data: uploaded,
    });
  } catch (error) {
    console.error("ImageKit upload error:", error);
    res.status(400).json({
      status: "fail",
      message: error.message || "Image upload failed.",
    });
  }
};

// create a new property listing (authenticated owner)
const createProperty = async (req, res) => {
  try {
    const {
      propertyName,
      description,
      extraInfo,
      propertyType,
      roomType,
      maximumGuest,
      amenities,
      images,
      price,
      address,
      coordinates,
      chekInTime,
      checkInTime,
      chekOutTime,
      checkOutTime,
    } = req.body;

    if (!Array.isArray(images) || images.length < 6) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide at least 6 images for the property.",
      });
    }

    const processedImages = await Promise.all(
      images.map((img, idx) => uploadSingleImageToImageKit(img, req.user._id, idx))
    );

    const normalizedAmenities = Array.isArray(amenities)
      ? amenities
          .map((item) => {
            const name = typeof item === "string" ? item : item?.name;
            if (!name) return null;
            return {
              name,
              icon:
                (typeof item === "object" && item.icon) ||
                AMENITY_ICON_MAP[name] ||
                "check_circle",
            };
          })
          .filter(Boolean)
      : [];

    const parsedCoords =
      coordinates &&
      coordinates.lat !== undefined &&
      coordinates.lng !== undefined &&
      !Number.isNaN(Number(coordinates.lat)) &&
      !Number.isNaN(Number(coordinates.lng))
        ? { lat: Number(coordinates.lat), lng: Number(coordinates.lng) }
        : undefined;

    const newProperty = await Property.create({
      propertyName,
      description,
      extraInfo: extraInfo || "Check in on time. Good services.",
      propertyType: propertyType || "House",
      roomType: roomType || "Entire Home",
      maximumGuest: Number(maximumGuest),
      amenities: normalizedAmenities,
      images: processedImages,
      price: Number(price),
      address: {
        area: address?.area?.trim() || "",
        city: address?.city?.trim() || "",
        state: address?.state?.trim() || "",
        pincode: address?.pincode ? Number(address.pincode) : undefined,
      },
      coordinates: parsedCoords,
      chekInTime: chekInTime || checkInTime || "11:00",
      chekOutTime: chekOutTime || checkOutTime || "13:00",
      userId: req.user._id,
    });

    res.status(201).json({
      status: "success",
      data: newProperty,
    });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message || "Failed to create property.",
    });
  }
};

// get listings created by current authenticated user
const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ userId: req.user._id }).sort({
      createdAt: -1,
      _id: -1,
    });
    res.status(200).json({
      status: "success",
      no_of_responses: properties.length,
      data: properties,
    });
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: error.message,
    });
  }
};

export {
  getProperties,
  getProperty,
  createProperty,
  uploadPropertyImages,
  getMyProperties,
};
