import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';
import { showToast } from '../../components/toastService';
import { loginSuccess, logout, passwordChange } from '../LoginSlice';
import { clearPrefillData } from '../RegistrationSlice';
import { startSession, endSession } from "../sessionSlice";

export const authApi = createApi({
    reducerPath: "authApi",
    baseQuery: baseQuery,
    endpoints: (builder) => ({
        login: builder.mutation({
            query: (credentials) => ({
                url: "login",
                method: "POST",
                body: credentials,
            }),
            async onQueryStarted(arg, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(loginSuccess(data));
                    dispatch(startSession());
                } catch (error) {
                    showToast({
                        title: "Login Failed",
                        description: error?.error?.data?.detail,
                        status: "error",
                    });
                }
            }
        }),
        logout: builder.mutation({
            query: () => ({
                url: "logout",
                method: "POST",

            }),
            async onQueryStarted(arg, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(logout());
                    dispatch(endSession());
                } catch (error) {
                    showToast({
                        title: "Logout Failed",
                        description: error?.error?.data?.detail,
                        status: "error",
                    });
                }
            }
        }),
        getMobile: builder.query({
            query: (username) => ({
                url: "get-mobile-by-username",
                method: "GET",
                params: { username }
            }),
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                } catch ({ error }) {
                    showToast({
                        title: "Username Verification Failed",
                        description: error?.data?.detail || "Network Error",
                        status: "error",
                    });
                }
            }
        }),
        resetPassword: builder.mutation({
            query: (username) => ({
                url: "reset-password",
                method: "POST",
                params: {username},
            }),
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    showToast({
                        title: "Password reset Successfully",
                        description: data.message || "Your password has been updated.",
                        status: "success",
                    });
                } catch (error) {
                    showToast({
                        title: "Password reset Failed",
                        description: error?.error?.data?.detail || error.message,
                        status: "error",
                    });
                }
            }
        }),
        passwordChange: builder.mutation({
            query: (credentials) => ({
                url: "change-password",
                method: "POST",
                body: credentials,
            }),
            async onQueryStarted(arg, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(passwordChange());
                    showToast({
                        title: "Password Changed Successfully",
                        description: data.message || "Your password has been updated.",
                        status: "success",
                    });
                } catch (error) {
                    showToast({
                        title: "Password Change Failed",
                        description: error?.error?.data?.detail || error.message,
                        status: "error",
                    });
                }
            }
        }),
        entityRegistration: builder.mutation({
            query: (formData) => ({
                url: "register",
                method: "POST",
                body: formData
            }),
            async onQueryStarted(arg, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    showToast({
                        title: "Application submitted successfully.",
                        description: data.message || "Your application is under review.",
                        status: "success",
                    });
                    dispatch(clearPrefillData());
                } catch ({ error }) {
                    showToast({
                        title: "Registration Failed",
                        description: error?.data?.detail || error.message,
                        status: "error",
                    });
                }
            }
        }),
        firmRegistration: builder.mutation({
            query: (formData) => ({
                url: "firms/register",
                method: "POST",
                body: formData,
            }),
            async onQueryStarted(arg, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    showToast({
                        title: data.message,
                        description: "Login with your Username",
                        status: "success",
                    });
                } catch ({ error }) {
                    const errMsg =
                        error?.data?.detail ||
                        "Something went wrong.";
                    showToast({
                        title: "Firm Registration Failed",
                        description: errMsg,
                        status: "error",
                    });
                }
            }
        }),
        aeaRegistration: builder.mutation({
            query: (formData) => ({
                url: "aea/register",
                method: "POST",
                body: formData,
            }),
            async onQueryStarted(arg, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    showToast({
                        title: data.message,
                        description: "Login with your AEA Registration Number",
                        status: "success",
                    });
                } catch ({ error }) {
                    const errMsg =
                        error?.data?.detail ||
                        "Something went wrong.";
                    showToast({
                        title: "AEA Registration Failed",
                        description: errMsg,
                        status: "error",
                    });
                }
            }
        }),
    })
});

export const { useLoginMutation, useLogoutMutation, useLazyGetMobileQuery, usePasswordChangeMutation, useResetPasswordMutation, useEntityRegistrationMutation, useFirmRegistrationMutation, useAeaRegistrationMutation } = authApi;