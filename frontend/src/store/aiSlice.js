import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance, { getErrorMessage } from "../utils/axios";

export const generateTripGenie = createAsyncThunk(
  "ai/generateTripGenie",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(
        "/api/v1/rent/ai/trip-genie",
        payload
      );
      return data.data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Could not generate trip itinerary.")
      );
    }
  }
);

export const generatePropertyDescription = createAsyncThunk(
  "ai/generatePropertyDescription",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(
        "/api/v1/rent/ai/generate-description",
        payload
      );
      return data.data.description;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Could not generate description.")
      );
    }
  }
);

const initialState = {
  tripPlan: null,
  tripProperties: [],
  tripCriteria: null,
  tripLoading: false,
  tripError: null,
  generatedDescription: "",
  descLoading: false,
  descError: null,
};

const aiSlice = createSlice({
  name: "ai",
  initialState,
  reducers: {
    clearTripGenie: (state) => {
      state.tripPlan = null;
      state.tripProperties = [];
      state.tripCriteria = null;
      state.tripError = null;
    },
    clearDescriptionAi: (state) => {
      state.generatedDescription = "";
      state.descError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateTripGenie.pending, (state) => {
        state.tripLoading = true;
        state.tripError = null;
      })
      .addCase(generateTripGenie.fulfilled, (state, action) => {
        state.tripLoading = false;
        state.tripPlan = action.payload?.itinerary || null;
        state.tripProperties = action.payload?.recommendedProperties || [];
        state.tripCriteria = action.payload?.searchCriteria || null;
      })
      .addCase(generateTripGenie.rejected, (state, action) => {
        state.tripLoading = false;
        state.tripError = action.payload;
      })
      .addCase(generatePropertyDescription.pending, (state) => {
        state.descLoading = true;
        state.descError = null;
      })
      .addCase(generatePropertyDescription.fulfilled, (state, action) => {
        state.descLoading = false;
        state.generatedDescription = action.payload || "";
      })
      .addCase(generatePropertyDescription.rejected, (state, action) => {
        state.descLoading = false;
        state.descError = action.payload;
      });
  },
});

export const { clearTripGenie, clearDescriptionAi } = aiSlice.actions;

export default aiSlice.reducer;
