import { createAsyncThunk } from "@reduxjs/toolkit";
import { API_BASE_URL } from "../../services/api";

export const fetchUserPreferences = createAsyncThunk(
  "settings/fetchUserPreferences",
  async (userId, { rejectWithValue }) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/users/${userId}/preferences`
      );

      const json = await res.json();
      if (!json?.data?.preference) {
        return rejectWithValue("Invalid preference data");
      }

      return json.data.preference;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);
