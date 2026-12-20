import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance, { getErrorMessage } from "../utils/axios";

export const fetchProperties = createAsyncThunk(
  "property/fetchProperties",
  async (params = {}, { rejectWithValue }) => {
    try {
      const cleanParams = {};
      Object.entries(params).forEach(([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== "" &&
          !(Array.isArray(value) && value.length === 0)
        ) {
          cleanParams[key] = Array.isArray(value) ? value.join(",") : value;
        }
      });
      const { data } = await axiosInstance.get("/api/v1/rent/listing", {
        params: cleanParams,
      });
      return data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to load properties.")
      );
    }
  }
);

export const fetchPropertyById = createAsyncThunk(
  "property/fetchPropertyById",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/api/v1/rent/listing/${id}`);
      return data.data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Property could not be found.")
      );
    }
  }
);

export const createProperty = createAsyncThunk(
  "property/createProperty",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post("/api/v1/rent/listing", payload);
      return data.data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to create property listing.")
      );
    }
  }
);

export const fetchMyProperties = createAsyncThunk(
  "property/fetchMyProperties",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(
        "/api/v1/rent/listing/my-listings"
      );
      return data.data || [];
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to load your listings.")
      );
    }
  }
);

const initialState = {
  properties: [],
  total: 0,
  loading: false,
  error: null,
  filters: {
    city: "",
    dateIn: "",
    dateOut: "",
    guests: "",
    minPrice: "",
    maxPrice: "",
    propertyType: "",
    roomType: "",
    amenities: [],
    page: 1,
    limit: 12,
  },
  selectedProperty: null,
  detailLoading: false,
  detailError: null,
  createLoading: false,
  createError: null,
  createSuccess: false,
  myProperties: [],
  myPropertiesLoading: false,
};

const propertySlice = createSlice({
  name: "property",
  initialState,
  reducers: {
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = { ...initialState.filters };
    },
    clearSelectedProperty: (state) => {
      state.selectedProperty = null;
      state.detailError = null;
    },
    resetCreateState: (state) => {
      state.createLoading = false;
      state.createError = null;
      state.createSuccess = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.properties = action.payload?.data || [];
        state.total =
          action.payload?.total ?? action.payload?.no_of_responses ?? 0;
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch properties";
      })
      .addCase(fetchPropertyById.pending, (state) => {
        state.detailLoading = true;
        state.detailError = null;
        state.selectedProperty = null;
      })
      .addCase(fetchPropertyById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedProperty = action.payload;
      })
      .addCase(fetchPropertyById.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError = action.payload || "Property not found";
      })
      .addCase(createProperty.pending, (state) => {
        state.createLoading = true;
        state.createError = null;
        state.createSuccess = false;
      })
      .addCase(createProperty.fulfilled, (state, action) => {
        state.createLoading = false;
        state.createSuccess = true;
        if (action.payload) {
          state.myProperties.unshift(action.payload);
        }
      })
      .addCase(createProperty.rejected, (state, action) => {
        state.createLoading = false;
        state.createError = action.payload || "Failed to create property";
      })
      .addCase(fetchMyProperties.pending, (state) => {
        state.myPropertiesLoading = true;
      })
      .addCase(fetchMyProperties.fulfilled, (state, action) => {
        state.myPropertiesLoading = false;
        state.myProperties = action.payload;
      })
      .addCase(fetchMyProperties.rejected, (state) => {
        state.myPropertiesLoading = false;
      });
  },
});

export const {
  updateFilters,
  resetFilters,
  clearSelectedProperty,
  resetCreateState,
} = propertySlice.actions;

export default propertySlice.reducer;
