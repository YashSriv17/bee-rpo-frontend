import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';
import { showToast } from '../../components/toastService';

export const entityDashboardApi = createApi({
    reducerPath: "entityDashboardApi",
    baseQuery,
    tagTypes: ['Firms', 'EnergyManagers'],
    endpoints: (builder) => ({
        getEnergyManagers: builder.query({
            query: (entity_id) => `users/?entity_id=${entity_id}`,
            providesTags: ['EnergyManagers'],
            transformResponse: (response) => response,
            onError: (error) => {
                showToast({
                    title: "Error fetching energy managers",
                    description: error?.error?.data?.detail || 'Unknown error',
                    status: "error",
                });
            }
        }),
        searchEnergyManager: builder.query({
            query: (registration_number) => ({
                url: `energy-managers/search/`,
                method: 'GET',
                params: { registration_number },
            }),
            async onQueryStarted (_, { queryFulfilled }) {
                try {
                    await queryFulfilled;
                } catch ({ error }) {
                    showToast({
                        title: 'Error fiding Energy Manager',
                        description: error?.data?.detail || 'Unknown error',
                        status: 'error',
                    });
                }
            }
        }),
        addEnergyManager: builder.mutation({
            query: (payload) => ({
                url: 'addUser',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['EnergyManagers'],
            onQueryStarted: async (_, { queryFulfilled }) => {
                try {
                    await queryFulfilled;
                    showToast({
                        title: 'Energy Manager created successfully.',
                        status: 'success',
                    });
                } catch (err) {
                    showToast({
                        title: 'Error creating Energy Manager',
                        description: err?.error?.data?.detail || 'Unknown error',
                        status: 'error',
                    });
                }
            },
        }),
        getRegisteredFirms: builder.query({
            query: (entity_id) => `firms/entity_id/${entity_id}`,
            providesTags: ['Firms'],
            transformResponse: (response) => response,
            onError: () => {
                showToast({
                    title: "Error fetching registered firm",
                    status: "error",
                });
            }
        }),
        getListedFirms: builder.query({
            query: () => `firms/listed`,
            transformResponse: (response) => response || [],
            onError: () => {
                showToast({
                    title: "Error fetching listed firms",
                    status: "error",
                });
            }
        }),
        registerFirm: builder.mutation({
            query: ({ entity_id, firm_id, fy_id }) => ({
                url: `firms/entity-firm-mapping`,
                method: 'POST',
                body: { entity_id, firm_id, fy_id },
            }),
            invalidatesTags: ['Firms'], // <-- triggers refetch of registered firms
            onQueryStarted: async (arg, { queryFulfilled }) => {
                try {
                    await queryFulfilled;
                    showToast({ title: "Empanelled Energy Auditing Firm registered successfully!", status: "success" });
                } catch ({ error }) {
                    showToast({
                        title: "Error registering firm",
                        description: error?.data?.detail || 'Unknown error',
                        status: "error"
                    });
                }
            },
        }),
    })
})

export const {
    useGetEnergyManagersQuery,
    useLazySearchEnergyManagerQuery,
    useAddEnergyManagerMutation,
    useGetListedFirmsQuery,
    useGetRegisteredFirmsQuery,
    useRegisterFirmMutation,
} = entityDashboardApi