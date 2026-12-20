//which property is required for the booking model
// The required properties for the booking model are typically defined based on the specific requirements of the application. Common required properties may include:
// 1. userId: The ID of the user making the booking.
// 2. propertyId: The ID of the property being booked.
// 3. startDate: The start date of the booking.

import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({

        property: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Property',
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        price: {
            type: Number,
            required: true
        },

        createdAt: {
            type: Date,
            default: Date.now
        },

        paid: {
            type: Boolean,
            default: false
        },

        fromDate: {
            type: Date,
            required: true
        },

        toDate: {
            type: Date,
            required: true
        },

        guests: {
            type: Number,
            required: true
        },

        numberOfNights: {
            type: Number,
            required: true
        }
    },
    {timestamps: true}
);

bookingSchema.pre(/^find/, function() {
    this.populate("user");

    this.populate({
        path: "property",
        select: "maximumGuest images propertyName address price chekInTime chekOutTime"
    });
});

const Booking = mongoose.model('Booking', bookingSchema);

export{ Booking };