// redux/sessionApi.js
import { createApi } from "@reduxjs/toolkit/query/react";
import baseQuery from "../baseQuery";
import { showToast } from "../../components/toastService";

export const sessionApi = createApi({
  reducerPath: "sessionApi",
  baseQuery,
  endpoints: (builder) => ({
    resumeSession: builder.mutation({
      query: (userId) => ({
        url: `refresh-session/${userId}`, 
        method: "POST",
      }),
    }),
    async onQueryStarted(_, { queryFulfilled }) {
      try {
        const { data } = await queryFulfilled;
        showToast({
          title: data?.message || "Session extended successfully",
          status: "success"
        });
      } catch ({ error }) {
        showToast({
          title: error?.data?.detail || "Unable extend session",
          status: "error"
        });
      }
    },
  }),

});

export const { useResumeSessionMutation } = sessionApi;

