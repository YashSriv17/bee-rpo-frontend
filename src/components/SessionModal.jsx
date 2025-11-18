import React from "react";
import { useSelector, useDispatch } from "react-redux";
import ConfirmModal from "./ConfirmModal";
import {
  closeModal,
  endSession,
  continueSession,
} from "../redux/sessionSlice";
import { useResumeSessionMutation } from "../redux/apiSlices/sessionApi";
import { useLogoutMutation } from "../redux/apiSlices/authApi";
import { showToast } from "./toastService";

const SessionModal = () => {
  const dispatch = useDispatch();
  const { isModalOpen, isSessionActive, timeLeft } = useSelector(
    (state) => state.session
  );

  const [resumeSession, { isLoading: isResuming }] = useResumeSessionMutation();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const userId = useSelector((state) => state.login?.user_id);
  const handleContinue = async () => {

    try {
      if (!userId) {
       console.error("User ID is missing ");
        return;
      }
      await resumeSession(userId).unwrap();
      dispatch(continueSession()); // reset to 20 min
      dispatch(closeModal());
    } catch (err) {
      console.error("Resume session failed:", err);
    }
  };

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      dispatch(endSession());
      dispatch(closeModal());
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <>
      <ConfirmModal
        isOpen={isModalOpen}
        onClose={handleLogout}
        onConfirm={handleContinue}
        title="Session Expiring Soon"
        message={`Your session will expire in ${Math.floor(
          timeLeft / 60
        )}m ${timeLeft % 60}s. Do you want to continue?`}
        confirmText="Continue"
        cancelText="Logout"
        confirmColor="green"
        cancelColor="red"
        isLoading={isResuming || isLoggingOut}
      />

      {/* 🔎 Debug logs */}
      {/* {console.log("Session Active:", isSessionActive ? "Yes" : "No")}
      {console.log("Time Left:", timeLeft)}
      {console.log("Modal Open:", isModalOpen ? "Yes" : "No")} */}
    </>
  );
};

export default SessionModal;
