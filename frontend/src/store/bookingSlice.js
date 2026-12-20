import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance, { getErrorMessage } from "../utils/axios";

export const prepareBookingOrder = createAsyncThunk(
  "booking/prepareBookingOrder",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(
        "/api/v1/rent/user/booking/create-order",
        payload
      );
      return data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Could not prepare booking order.")
      );
    }
  }
);

export const confirmBookingPayment = createAsyncThunk(
  "booking/confirmBookingPayment",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(
        "/api/v1/rent/user/booking/verify-payment",
        payload
      );
      return data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Booking confirmation failed.")
      );
    }
  }
);

export const fetchMyBookings = createAsyncThunk(
  "booking/fetchMyBookings",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get("/api/v1/rent/user/booking");
      return data?.data?.bookings || [];
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to load your bookings.")
      );
    }
  }
);

export const fetchBookingById = createAsyncThunk(
  "booking/fetchBookingById",
  async (bookingId, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(
        `/api/v1/rent/user/booking/${bookingId}`
      );
      return data?.data?.booking || data?.data?.bookings;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to load booking details.")
      );
    }
  }
);

const initialState = {
  bookings: [],
  bookingDetails: null,
  order: null,
  confirmedBooking: null,
  loading: false,
  actionLoading: false,
  error: null,
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    clearBookingFlow: (state) => {
      state.order = null;
      state.confirmedBooking = null;
      state.error = null;
    },
    clearBookingError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(prepareBookingOrder.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.confirmedBooking = null;
      })
      .addCase(prepareBookingOrder.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.order = action.payload;
      })
      .addCase(prepareBookingOrder.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      .addCase(confirmBookingPayment.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(confirmBookingPayment.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.confirmedBooking = action.payload?.booking || null;
        state.order = null;
      })
      .addCase(confirmBookingPayment.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchMyBookings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload;
      })
      .addCase(fetchMyBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchBookingById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.bookingDetails = null;
      })
      .addCase(fetchBookingById.fulfilled, (state, action) => {
        state.loading = false;
        state.bookingDetails = action.payload;
      })
      .addCase(fetchBookingById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearBookingFlow, clearBookingError } = bookingSlice.actions;

export default bookingSlice.reducer;
