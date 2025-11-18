// src/redux/api/entityApi.js
import { createApi } from "@reduxjs/toolkit/query/react";
import baseQuery from "../baseQuery";
import { showToast } from "../../components/toastService";

export const entityApi = createApi({
  reducerPath: "entityApi",
  baseQuery,
  endpoints: (builder) => ({
    getEntityDetails: builder.query({
      query: (entity_id) => `/entity/${entity_id}`,
      transformResponse: (response) => response?.data || response,
      async onQueryStarted(_, {queryFulfilled}){
        try {
          await queryFulfilled;
        } catch (error) {
          showToast({
            title: "Error fetching Entities details",
            status: "error"
          })
        }
      }
    }),
  }),
});

export const { useGetEntityDetailsQuery } = entityApi;
