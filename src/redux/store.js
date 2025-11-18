import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { authApi } from "./apiSlices/authApi";
import { entityDashboardApi } from "./apiSlices/entityDashboardApi";
import { aeaDashboardApi } from "./apiSlices/aeaDashboardApi";
import { firmDashboardApi } from "./apiSlices/firmDashboardApi";
import { commonApi } from "./apiSlices/commonApi";
import { patApi } from "./apiSlices/patApi";
import { formApi } from "./apiSlices/formApi";
import { trackStatusApi } from "./apiSlices/trackStatusApi";
import { adminControlApi } from "./apiSlices/adminControlApi";
import loginReducer from "./LoginSlice";
import registrationReducer from "./RegistrationSlice";
import commonReducer from "./CommonSlice";
import sessionReducer from "./sessionSlice";
import formReducer from "./FormSlice";
import { sessionApi } from "./apiSlices/sessionApi";
import { entityApi } from "./apiSlices/entityApi";

const store = configureStore({
  reducer: {
    login: loginReducer,
    registration: registrationReducer,
    commonState: commonReducer,
    session: sessionReducer,
    formState: formReducer,
    [authApi.reducerPath]: authApi.reducer,
    [entityDashboardApi.reducerPath]: entityDashboardApi.reducer,
    [aeaDashboardApi.reducerPath]: aeaDashboardApi.reducer,
    [firmDashboardApi.reducerPath]: firmDashboardApi.reducer,
    [commonApi.reducerPath]: commonApi.reducer,
    [patApi.reducerPath]: patApi.reducer,
    [formApi.reducerPath]: formApi.reducer,
    [trackStatusApi.reducerPath]: trackStatusApi.reducer,
    [sessionApi.reducerPath]: sessionApi.reducer,
    [adminControlApi.reducerPath]: adminControlApi.reducer,
    [entityApi.reducerPath]: entityApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(entityDashboardApi.middleware)
      .concat(aeaDashboardApi.middleware)
      .concat(firmDashboardApi.middleware)
      .concat(commonApi.middleware)
      .concat(patApi.middleware)
      .concat(formApi.middleware)
      .concat(trackStatusApi.middleware)
      .concat(sessionApi.middleware)
      .concat(adminControlApi.middleware)
      .concat(entityApi.middleware),
});

// For enabling refetchOnFocus/refetchOnReconnect behaviors for auto-refecthing data
setupListeners(store.dispatch);

export default store;
