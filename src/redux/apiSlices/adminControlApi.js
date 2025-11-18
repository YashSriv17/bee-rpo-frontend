import { createApi } from "@reduxjs/toolkit/query/react";
import baseQuery from "../baseQuery";
import { showToast } from "../../components/toastService";

export const adminControlApi = createApi({
    reducerPath: "adminControlApi",
    baseQuery,
    tagTypes: ['entities'],
    endpoints: (builder) => ({
        getEntitiesList: builder.query({
            query: () => 'entities',
            providesTags: ['entities'],
            async onQueryStarted(_, { queryFulfilled }) {
                try {
                    await queryFulfilled;
                } catch (error) {
                    showToast({
                        title: "Error fetching entities list",
                        status: "error",
                    });
                }
            },
        }),
        documentApprove: builder.mutation({
            query: ({ id, document_flag, remarks }) => ({
                url: `entity/document-status/${id}`,
                method: 'POST',
                body: { document_flag, remarks },
            }),
            invalidatesTags: ['entities'],
            onQueryStarted: async (_, { queryFulfilled }) => {
                try {
                    const { data } = await queryFulfilled;
                    showToast({
                        title: 'Document status updated.',
                        description: data.message || "",
                        status: 'success',
                    });
                } catch ({ error }) {
                    showToast({
                        title: 'Error updating document status',
                        description: error?.data?.detail || 'Unknown error',
                        status: 'error',
                    });
                }
            },
        }),
        addSectorType: builder.mutation({
            query: (payload) => ({
                url: 'sector_type/',
                method: 'POST',
                body: payload,
            }),
            onQueryStarted: async (_, { queryFulfilled }) => {
                try {
                    await queryFulfilled;
                    showToast({
                        title: 'New sector created',
                        status: 'success',
                    });
                } catch ({ error }) {
                    showToast({
                        title: 'Error creating sector',
                        description: error?.data?.detail || 'Unknown error',
                        status: 'error',
                    });
                }
            },
        }),
        editSectorType: builder.mutation({
            query: (payload) => ({
                url: `sector_type/${payload?.sector_code}`,
                method: 'PUT',
                body: payload,
            }),
            onQueryStarted: async (_, { queryFulfilled }) => {
                try {
                    const { data } = await queryFulfilled;
                    showToast({
                        title: `Sector ${data?.sector_name} is updated`,
                        status: 'success',
                    });
                } catch ({ error }) {
                    showToast({
                        title: 'Error updating sector',
                        description: error?.data?.detail || 'Unknown error',
                        status: 'error',
                    });
                }
            },
        }),
        getPatNumbers: builder.query({
            query: () => ({
                url: 'pat-registration/',
                method: 'GET',
            }),
            onQueryStarted: async (_, { queryFulfilled }) => {
                try {
                    await queryFulfilled;
                } catch ({ error }) {
                    showToast({
                        title: 'Error fetching PAT numbers',
                        description: error?.data?.detail || 'Unknown error',
                        status: 'error',
                    });
                }
            },
        }),
        addPatNumber: builder.mutation({
            query: (payload) => ({
                url: 'pat-registration/',
                method: 'POST',
                body: payload,
            }),
            onQueryStarted: async (_, { queryFulfilled }) => {
                try {
                    await queryFulfilled;
                    showToast({
                        title: 'New sector created',
                        status: 'success',
                    });
                } catch ({ error }) {
                    showToast({
                        title: 'Error creating sector',
                        description: error?.data?.detail || 'Unknown error',
                        status: 'error',
                    });
                }
            },
        }),
    })
})

export const { useGetEntitiesListQuery, useDocumentApproveMutation, useAddSectorTypeMutation, useEditSectorTypeMutation, useGetPatNumbersQuery, useAddPatNumberMutation } = adminControlApi