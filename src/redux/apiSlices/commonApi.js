// src/store/commonApi.js
import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';
import { showToast } from '../../components/toastService';

export const commonApi = createApi({
  reducerPath: 'commonApi',
  baseQuery,
  tagTypes: ['Common'],
  endpoints: (builder) => ({
    getCommonData: builder.query({
      async queryFn(_arg, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          // Parallel requests
          const [stateRes, sectorRes, orgRes, financialYearRes, submissionPeriodRes] = await Promise.all([
            fetchWithBQ("states/"),
            fetchWithBQ("sector_type/"),
            fetchWithBQ("organization_options/"),
            fetchWithBQ("financial-year/"),
            fetchWithBQ("submission-period/")
          ]);

          if (stateRes.error) return { error: stateRes.error };
          if (sectorRes.error) return { error: sectorRes.error };
          if (orgRes.error) return { error: orgRes.error };
          if (financialYearRes.error) return { error: financialYearRes.error };
          if (submissionPeriodRes.error) return { error: submissionPeriodRes.error };

          return {
            data: {
              states: stateRes.data,
              sectorTypes: sectorRes.data,
              organizationOptions: orgRes.data,
              financialYears: financialYearRes.data,
              submissionPeriods: submissionPeriodRes.data
            },
          };
        } catch (err) {
          showToast({
            title: "Failed to fetch common data",
            description: err.message,
            status: "error",
          });
          return { error: { status: 500, data: err.message } };
        }
      },
      providesTags: ['Common'],
    }),
  }),
});

export const { useGetCommonDataQuery } = commonApi;
