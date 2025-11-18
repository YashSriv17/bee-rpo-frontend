import { createApi } from "@reduxjs/toolkit/query/react";
import baseQuery from "../baseQuery";
import { showToast } from "../../components/toastService";

export const trackStatusApi = createApi({
    reducerPath: "trackStatusApi",
    baseQuery,
    endpoints: (builder) => ({
        trackStatus: builder.query({
            query: (mobile) => ({
                url: "track-status",
                method: "GET",
                params: { mobile }
            }),
        }),
        makePayment: builder.mutation({
            query: ({ entity_id }) => ({
                url: "entity/make-payment",
                method: "POST",
                body: entity_id
            })
        })
    })
})

export const { useLazyTrackStatusQuery, useMakePaymentMutation } = trackStatusApi;