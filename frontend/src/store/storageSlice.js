import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { storageAPI } from '../services/api';

export const fetchFiles = createAsyncThunk(
  'storage/fetchFiles',
  async (userId = null, { rejectWithValue }) => {
    try {
      const response = await storageAPI.getFiles(userId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const uploadFile = createAsyncThunk(
  'storage/uploadFile',
  async ({ file, comment, userId }, { rejectWithValue }) => {
    try {
      const response = await storageAPI.uploadFile(file, comment, userId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteFile = createAsyncThunk(
  'storage/deleteFile',
  async (fileId, { rejectWithValue }) => {
    try {
      await storageAPI.deleteFile(fileId);
      return fileId;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const renameFile = createAsyncThunk(
  'storage/renameFile',
  async ({ fileId, newName }, { rejectWithValue }) => {
    try {
      const response = await storageAPI.renameFile(fileId, newName);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const storageSlice = createSlice({
  name: 'storage',
  initialState: {
    files: [],
    loading: false,
    error: null,
    uploadProgress: 0,
  },
  reducers: {
    clearStorageError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFiles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFiles.fulfilled, (state, action) => {
        state.loading = false;
        state.files = action.payload;
      })
      .addCase(fetchFiles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(uploadFile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.loading = false;
        state.files.unshift(action.payload);
      })
      .addCase(uploadFile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(deleteFile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteFile.fulfilled, (state, action) => {
        state.loading = false;
        state.files = state.files.filter(file => file.id !== action.payload);
      })
      .addCase(deleteFile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(renameFile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(renameFile.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.files.findIndex(file => file.id === action.payload.id);
        if (index !== -1) {
          state.files[index] = action.payload;
        }
      })
      .addCase(renameFile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearStorageError } = storageSlice.actions;
export default storageSlice.reducer;