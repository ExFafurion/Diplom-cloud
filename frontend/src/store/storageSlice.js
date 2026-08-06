import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { storageAPI } from '../services/api';

export const fetchFiles = createAsyncThunk('storage/fetchFiles', async (userId = null) => {
  const response = await storageAPI.getFiles(userId);
  return response.data;
});

export const uploadFile = createAsyncThunk('storage/uploadFile', async ({ file, comment, userId }) => {
  const response = await storageAPI.uploadFile(file, comment, userId);
  return response.data;
});

export const deleteFile = createAsyncThunk('storage/deleteFile', async (fileId) => {
  await storageAPI.deleteFile(fileId);
  return fileId;
});

export const renameFile = createAsyncThunk('storage/renameFile', async ({ fileId, newName }) => {
  const response = await storageAPI.renameFile(fileId, newName);
  return response.data;
});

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
        state.error = action.error.message;
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.files.unshift(action.payload);
      })
      .addCase(deleteFile.fulfilled, (state, action) => {
        state.files = state.files.filter(file => file.id !== action.payload);
      })
      .addCase(renameFile.fulfilled, (state, action) => {
        const index = state.files.findIndex(file => file.id === action.payload.id);
        if (index !== -1) {
          state.files[index] = action.payload;
        }
      });
  },
});

export const { clearStorageError } = storageSlice.actions;
export default storageSlice.reducer;