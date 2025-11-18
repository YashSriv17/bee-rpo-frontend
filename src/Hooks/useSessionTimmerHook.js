
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { decrementTime, openModal, endSession } from "../redux/sessionSlice";
import { useLogoutMutation } from "../redux/apiSlices/authApi";

export const useSessionTimer = () => {
  const { timeLeft, isSessionActive, isModalOpen } = useSelector(
    (state) => state.session
  );
  const dispatch = useDispatch();
  const intervalRef = useRef(null);
  const [logout] = useLogoutMutation();

  // ⏳ countdown interval
  useEffect(() => {
    if (!isSessionActive) return;

    // console.log("✅ Session started. Countdown running...");

    intervalRef.current = setInterval(() => {
      dispatch(decrementTime());
    }, 1000);

    return () => {
      // console.log("🛑 Session stopped or component unmounted.");
      clearInterval(intervalRef.current);
    };
  }, [isSessionActive, dispatch]);


  useEffect(() => {
    if (!isSessionActive) return;

    // console.log(`⏰ Time left: ${timeLeft} seconds`);

    // ⚠️ Show modal when 2 minutes left
    if (timeLeft <= 120 && timeLeft > 0 && !isModalOpen) {
      // console.log("⚠️ 2-minute warning. Opening modal...");
      dispatch(openModal());
    }

    // 🚪 Auto logout when timer hits 0
    if (timeLeft === 0) {
      // console.log("🚪 Session expired. Logging out...");
      logout().unwrap().catch((error) => {
        console.error("Logout failed", error);
      });
    }
    // if (timeLeft > 0) {
    //   const min = String(Math.floor(timeLeft / 60)).padStart(2, "0");
    //   const sec = String(timeLeft % 60).padStart(2, "0");
    //   console.log(`⏳ Session left: ${min}:${sec}`);
    // }
  }, [timeLeft, isSessionActive, dispatch, logout, isModalOpen]);

  return { timeLeft, isSessionActive, isModalOpen };
};
