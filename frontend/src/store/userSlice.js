import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance, { getErrorMessage } from "../utils/axios";

export const loadCurrentUser = createAsyncThunk(
  "user/loadCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get("/api/v1/rent/user/me");
      return data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Not authenticated"));
    }
  }
);

export const signupUser = createAsyncThunk(
  "user/signupUser",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(
        "/api/v1/rent/user/signup",
        payload
      );
      return data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Signup failed."));
    }
  }
);

export const loginUser = createAsyncThunk(
  "user/loginUser",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(
        "/api/v1/rent/user/login",
        payload
      );
      return data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Login failed."));
    }
  }
);

export const logoutUser = createAsyncThunk(
  "user/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await axiosInstance.get("/api/v1/rent/user/logout");
      return true;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Logout failed."));
    }
  }
);

export const updateProfile = createAsyncThunk(
  "user/updateProfile",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.patch(
        "/api/v1/rent/user/updateMe",
        payload
      );
      return data.user;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to update profile.")
      );
    }
  }
);

export const updatePassword = createAsyncThunk(
  "user/updatePassword",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.patch(
        "/api/v1/rent/user/updateMyPassword",
        payload
      );
      return data.user;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to update password.")
      );
    }
  }
);

export const forgotPassword = createAsyncThunk(
  "user/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(
        "/api/v1/rent/user/forgotPassword",
        { email }
      );
      return data.message || "Reset link sent to your email.";
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to send password reset email.")
      );
    }
  }
);

export const resetPassword = createAsyncThunk(
  "user/resetPassword",
  async ({ token, password, passwordConfirm }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.patch(
        `/api/v1/rent/user/resetPassword/${token}`,
        { password, passwordConfirm }
      );
      return data.user;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Reset token is invalid or expired.")
      );
    }
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  authChecked: false,
  loading: false,
  error: null,
  successMessage: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    clearUserFeedback: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
        state.authChecked = true;
      })
      .addCase(loadCurrentUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.authChecked = true;
      })
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.authChecked = true;
        state.successMessage = "Account created successfully!";
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.authChecked = true;
        state.successMessage = "Welcome back!";
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = null;
        state.successMessage = "Logged out successfully.";
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.successMessage = "Profile updated successfully.";
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updatePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updatePassword.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.successMessage = "Password updated successfully.";
      })
      .addCase(updatePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(forgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.authChecked = true;
        state.successMessage = "Password reset successfully!";
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearUserFeedback } = userSlice.actions;

export default userSlice.reducer;
