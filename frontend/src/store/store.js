import { configureStore } from "@reduxjs/toolkit";
import propertyReducer from "./propertySlice";
import userReducer from "./userSlice";
import bookingReducer from "./bookingSlice";
import aiReducer from "./aiSlice";

export const store = configureStore({
  reducer: {
    property: propertyReducer,
    user: userReducer,
    booking: bookingReducer,
    ai: aiReducer,
  },
});

export default store;
