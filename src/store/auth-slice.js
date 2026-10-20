import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { clearAccessToken, getAccessToken, logout, refresh } from "../services/auth.js";

export const initializeAuth = createAsyncThunk("auth/initialize", async () => {
  if (!getAccessToken()) return null;
  return refresh();
});

export const signOut = createAsyncThunk("auth/signOut", async () => {
  await logout();
});

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, status: "idle", error: null },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      state.status = "authenticated";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = action.payload ? "authenticated" : "anonymous";
      })
      .addCase(initializeAuth.rejected, (state, action) => {
        clearAccessToken();
        state.user = null;
        state.status = "anonymous";
        state.error = action.error.message || "Unable to restore your session.";
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
        state.status = "anonymous";
        state.error = null;
      })
      .addCase(signOut.rejected, (state, action) => {
        state.error = action.error.message || "Unable to sign out.";
      });
  },
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;
