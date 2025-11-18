import { createSlice } from "@reduxjs/toolkit";

const sessionSlice = createSlice({
  name: "session",
  initialState: {
    timeLeft: 0,
    isSessionActive: false,
    isModalOpen: false,
  },
  reducers: {
    startSession: (state) => {
      state.isSessionActive = true;
      state.timeLeft = 20 * 60; // 20 min
    },
    decrementTime: (state) => {
      if (state.isSessionActive && state.timeLeft > 0) {
        state.timeLeft -= 1;
      }
    },
    openModal: (state) => {
      state.isModalOpen = true;
    },
    closeModal: (state) => {
      state.isModalOpen = false;
    },
    continueSession: (state) => {
      state.timeLeft = 20 * 60; // reset timer to 20 min
      state.isModalOpen = false;
    },
    endSession: (state) => {
      state.isSessionActive = false;
      state.timeLeft = 0;
      state.isModalOpen = false;
    },
  },
});

export const {
  startSession,
  decrementTime,
  openModal,
  closeModal,
  continueSession,
  endSession,
} = sessionSlice.actions;

export default sessionSlice.reducer;
