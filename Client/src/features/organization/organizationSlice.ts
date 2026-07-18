import { createSlice } from '@reduxjs/toolkit';
import { SliceNames } from '@/constants/redux-constant';
import {
  fetchOrganizationTreeThunk,
  fetchReporteesThunk,
  updateReportingManagerThunk,
} from './organization-async-thunk';
import type { OrganizationState } from './organizationTypes';

const initialState: OrganizationState = {
  tree: [],
  stats: null,
  reportees: [],
  loading: false,
  error: null,
  updateManagerLoading: false,
};

const organizationSlice = createSlice({
  name: SliceNames.ORGANIZATION,
  initialState,
  reducers: {
    clearOrganizationError: (state) => {
      state.error = null;
    },
    clearReportees: (state) => {
      state.reportees = [];
    },
    clearTree: (state) => {
      state.tree = [];
    },
  },
  extraReducers: (builder) => {
    // Fetch organization tree
    builder
      .addCase(fetchOrganizationTreeThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrganizationTreeThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.tree = action.payload.tree;
        state.stats = action.payload.stats;
        state.error = null;
      })
      .addCase(fetchOrganizationTreeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch reportees
    builder
      .addCase(fetchReporteesThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReporteesThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.reportees = action.payload;
        state.error = null;
      })
      .addCase(fetchReporteesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update reporting manager
    builder
      .addCase(updateReportingManagerThunk.pending, (state) => {
        state.updateManagerLoading = true;
        state.error = null;
      })
      .addCase(updateReportingManagerThunk.fulfilled, (state) => {
        state.updateManagerLoading = false;
        state.error = null;
      })
      .addCase(updateReportingManagerThunk.rejected, (state, action) => {
        state.updateManagerLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearOrganizationError, clearReportees, clearTree } = organizationSlice.actions;

export default organizationSlice.reducer;
