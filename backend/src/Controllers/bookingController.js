import mongoose from "mongoose";
import { Property } from "../Models/propertyModel.js";
import { Booking } from "../Models/bookingModel.js";
import {
  calculateNightsAndTotal,
  hasBookingConflict,
} from "../utils/bookingUtils.js";

// create an order (development/mock confirmation mode)
const createOrder = async (req, res) => {
  try {
    const { propertyId, fromDate, toDate, guests } = req.body;

    if (!propertyId || !mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Valid propertyId is required.",
      });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    const guestCount = Number(guests);
    if (
      Number.isNaN(guestCount) ||
      guestCount < 1 ||
      guestCount > property.maximumGuest
    ) {
      return res.status(400).json({
        success: false,
        message: `Guests must be between 1 and ${property.maximumGuest}.`,
      });
    }

    const { numberOfNights, totalPrice } = calculateNightsAndTotal(
      fromDate,
      toDate,
      property.price
    );

    if (hasBookingConflict(property.currentBookings, fromDate, toDate)) {
      return res.status(409).json({
        success: false,
        message:
          "This property is already booked for the selected dates. Please choose different dates.",
      });
    }

    const orderId = "mock_order_" + Date.now();
    res.status(200).json({
      success: true,
      mode: "development-mock",
      message:
        "Reservation summary prepared in development/mock confirmation mode (no live payment charged).",
      orderId,
      amount: totalPrice,
      numberOfNights,
      propertyId,
      fromDate,
      toDate,
      guests: guestCount,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message || "Unable to prepare booking order.",
    });
  }
};

// verify payment & atomically create booking (development/mock confirmation)
const verifyPayment = async (req, res) => {
  try {
    const { orderId, bookingDetails, forceStatus } = req.body;

    if (forceStatus !== "success") {
      return res.status(400).json({
        success: false,
        mode: "development-mock",
        message: "Booking confirmation was cancelled or failed.",
        orderId,
      });
    }

    if (!bookingDetails || !bookingDetails.propertyId) {
      return res.status(400).json({
        success: false,
        message: "Booking details and propertyId are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(bookingDetails.propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid propertyId.",
      });
    }

    const property = await Property.findById(bookingDetails.propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    const guestCount = Number(bookingDetails.guests);
    if (
      Number.isNaN(guestCount) ||
      guestCount < 1 ||
      guestCount > property.maximumGuest
    ) {
      return res.status(400).json({
        success: false,
        message: `Guests must be between 1 and ${property.maximumGuest}.`,
      });
    }

    const { fromDate, toDate, numberOfNights, totalPrice } =
      calculateNightsAndTotal(
        bookingDetails.fromDate,
        bookingDetails.toDate,
        property.price
      );

    // Pre-generate booking ID and atomically guard against overlapping bookings
    const bookingId = new mongoose.Types.ObjectId();

    const updatedProperty = await Property.findOneAndUpdate(
      {
        _id: property._id,
        currentBookings: {
          $not: {
            $elemMatch: {
              fromDate: { $lt: toDate },
              toDate: { $gt: fromDate },
            },
          },
        },
      },
      {
        $push: {
          currentBookings: {
            bookingId,
            fromDate,
            toDate,
            userId: req.user._id,
          },
        },
      },
      { new: true }
    );

    if (!updatedProperty) {
      return res.status(409).json({
        success: false,
        message:
          "Property is no longer available for the selected dates due to an overlapping booking.",
      });
    }

    let newBooking;
    try {
      newBooking = await Booking.create({
        _id: bookingId,
        property: property._id,
        user: req.user._id,
        price: totalPrice,
        fromDate,
        toDate,
        guests: guestCount,
        numberOfNights,
        paid: true,
      });
    } catch (createErr) {
      // Roll back the currentBookings entry if Booking.create fails
      await Property.findByIdAndUpdate(property._id, {
        $pull: { currentBookings: { bookingId } },
      });
      throw createErr;
    }

    const populatedBooking = await Booking.findById(newBooking._id);
    const paymentId = "mock_pay_" + Date.now();

    res.status(201).json({
      success: true,
      mode: "development-mock",
      message:
        "Booking confirmed via development/mock confirmation (no live payment gateway charged).",
      paymentId,
      orderId,
      booking: populatedBooking || newBooking,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message || "Failed to confirm booking.",
    });
  }
};

// get my bookings
const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.status(200).json({
      success: true,
      results: bookings.length,
      data: {
        bookings,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// get one booking detail (enforces owner check)
const getBookingDetails = async (req, res) => {
  try {
    const bookingId = req.params.bookingId || req.params.id;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const ownerId = booking.user?._id?.toString() || booking.user?.toString();
    if (ownerId !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this booking.",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        booking,
        bookings: booking,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export { getUserBookings, getBookingDetails, createOrder, verifyPayment };
