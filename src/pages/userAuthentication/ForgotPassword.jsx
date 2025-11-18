import React, { useState, useEffect, useRef } from 'react'
import deloitte_theme from '../../theme'
import {
    FormControl,
    FormLabel,
    Input,
    Button,
    InputGroup,
    InputRightElement
} from '@chakra-ui/react';
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { motion } from "framer-motion";
import { useLazyGetMobileQuery, useResetPasswordMutation } from '../../redux/apiSlices/authApi';
import { showToast } from '../../components/toastService';
import instance from '../../api_instance';
import { useNavigate } from 'react-router-dom';

function ForgotPassword() {
    const navigate = useNavigate();
    const usernameFieldRef = useRef(null);
    const [username, setUsername] = useState('');
    useEffect(() => {
        if (usernameFieldRef.current) {
            usernameFieldRef.current.focus();
        }
    }, []);

    const [userVerificationStatus, setUserVerificationStatus] = useState(false);

    const [getMobile, { isLoading: usernameVerifying }] = useLazyGetMobileQuery();
    const [mobile, setMobile] = useState('')
    const handleGetNumber = async () => {
        if (!username) {
            showToast({
                title: 'Please provide username !',
                status: "warning"
            })
            return;
        }
        const { mobile } = await getMobile(username).unwrap();
        setMobile(mobile);
    }
    const [showVerificationField, setShowVerificationField] = useState(false);
    const handleGetOTP = async () => {
        if (!mobile) {
            showToast({
                title: 'Please verify username and get the mobile number !',
                status: "warning"
            })
            return;
        }
        try {
            const { message } = await instance.post("/auth/send-otp", { number: mobile });
            showToast({
                title: message || "OTP Sent to the mobile number",
                status: "success",
            });

            setShowVerificationField(true);
        } catch ({ error }) {
            showToast({
                title: "Verification Failed",
                description: error.response?.data?.detail || "Could not send OTP.",
                status: "error",
            });
        }
    }

    const [otp, setOtp] = useState('');
    const handleVerifyOTP = async () => {
        if (!otp) {
            showToast({
                title: 'Please enter the OTP sent to your mobile number !',
                status: "warning"
            })
            return;
        }
        try {
            const otpRes = await instance.post("/auth/verify-otp", {
                number: mobile,
                otp,
            });

            await resetPassword(username).unwrap();
            navigate("/formpage?type=login")
            // setUserVerificationStatus(true);
            // showToast({
            //     title: "OTP Verified",
            //     description: otpRes.data?.message || "OTP verification successful.",
            //     status: "success",
            // });
        } catch (otpError) {
            console.log(otpError);

            showToast({
                title: "OTP Verification Failed",
                description: otpError.response?.data?.detail || "Invalid OTP. Please try again.",
                status: "error",
            });
            return;
        }
    }

    const [password, setPassword] = useState({
        newPassword: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState({
        newPassword: false,
        confirmPassword: false
    })
    const [resetPassword, { isLoading: reseting }] = useResetPasswordMutation();
    const handleChangePassword = async () => {

    }

    return (
        <div className="h-[70vh] rounded-lg shadow-lg">
            {/* Header  */}
            <div className="flex flex-col items-center gap-2 pb-2">
                <p className="text-xl font-semibold text-gray-900 ">
                    Forgot Password
                </p>
                <div className="w-40 h-1 mx-auto rounded-full" style={{ backgroundColor: deloitte_theme.secondary }}></div>
            </div>
            {
                userVerificationStatus ?
                    <div
                        className="overflow-y-auto inset-shadow-sm flex flex-col"
                        style={{ padding: deloitte_theme.paddingX, gap: deloitte_theme.gap }}
                    >
                        <FormControl isInvalid={!!formError.password}>
                            <FormLabel className="text-sm text-gray-700">New Password</FormLabel>
                            <InputGroup>
                                <Input
                                    name="newPassword"
                                    type={showPassword.newPassword ? "text" : "password"}
                                    placeholder="Enter Password"
                                    value={password.newPassword}
                                    onChange={(e) => setPassword({ ...password, [e.target.name]: e.target.value })}
                                    size="md"
                                    borderColor="gray.300"
                                />
                                <InputRightElement width="3rem">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setShowPassword({ ...showPassword, newPassword: !showPassword.newPassword })}
                                    >
                                        {showPassword.newPassword ? <ViewOffIcon /> : <ViewIcon />}
                                    </Button>
                                </InputRightElement>
                            </InputGroup>
                        </FormControl>

                        <FormControl isInvalid={!!formError.password}>
                            <FormLabel className="text-sm text-gray-700">Confirm Password</FormLabel>
                            <InputGroup>
                                <Input
                                    name="confirmPassword"
                                    type={showPassword.confirmPassword ? "text" : "password"}
                                    placeholder="Enter Password"
                                    value={password.confirmPassword}
                                    onChange={(e) => setPassword({ ...password, [e.target.name]: e.target.value })}
                                    size="md"
                                    borderColor="gray.300"
                                />
                                <InputRightElement width="3rem">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setShowPassword({ ...showPassword, confirmPassword: !showPassword.confirmPassword })}
                                    >
                                        {showPassword.confirmPassword ? <ViewOffIcon /> : <ViewIcon />}
                                    </Button>
                                </InputRightElement>
                            </InputGroup>
                        </FormControl>

                    </div>
                    :
                    <div
                        className="overflow-y-auto inset-shadow-sm flex flex-col"
                        style={{ padding: deloitte_theme.paddingX, gap: deloitte_theme.gap }}
                    >
                        {/* Username Field */}
                        <FormControl>
                            <FormLabel className="text-sm text-gray-700">Username</FormLabel>
                            <Input
                                ref={usernameFieldRef}
                                placeholder="Enter Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                size="md"
                                borderColor="gray.300"
                            />
                        </FormControl>

                        {mobile ?
                            <Input
                                value={mobile}
                                size="md"
                                borderColor="gray.300"
                                readOnly
                            />
                            :
                            <Button
                                width="100%"
                                onClick={handleGetNumber}
                                color="black"
                                _hover={{ backgroundColor: deloitte_theme.buttonHoverPrimary }}
                                isLoading={usernameVerifying}
                            >
                                Verify
                            </Button>
                        }

                        {/* OTP Verification Section */}
                        {
                            mobile && <div className="flex items-start gap-4 w-full">
                                <motion.div
                                    animate={{ width: showVerificationField ? "35%" : "100%" }}
                                    transition={{ duration: 0.3 }}
                                    className="flex-shrink-0"
                                >
                                    <Button
                                        width="100%"
                                        onClick={handleGetOTP}
                                        color="black"
                                        border="1px solid"
                                        borderColor={deloitte_theme.buttonPrimary}
                                        backgroundColor={deloitte_theme.white}
                                        _hover={{
                                            backgroundColor: deloitte_theme.buttonHoverPrimary,
                                            color: "white",
                                        }}
                                        height="2.5rem"
                                        fontSize="sm"
                                    >
                                        {showVerificationField ? "Resend OTP" : "Get OTP"}
                                    </Button>
                                </motion.div>

                                {showVerificationField && (
                                    <motion.div
                                        animate={{ width: "65%", opacity: 1 }}
                                        initial={{ width: 0, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <FormControl>
                                            <Input
                                                placeholder="Enter OTP"
                                                value={otp}
                                                onChange={(e) => setOtp(e.target.value)}
                                                size="md"
                                                borderColor="gray.300"
                                            />
                                        </FormControl>
                                    </motion.div>
                                )}
                            </div>
                        }
                        {
                            showVerificationField &&
                            <Button
                                width="100%"
                                onClick={handleVerifyOTP}
                                color="black"
                                border="1px solid"
                                borderColor={deloitte_theme.buttonPrimary}
                                backgroundColor={deloitte_theme.white}
                                _hover={{
                                    backgroundColor: deloitte_theme.buttonHoverPrimary,
                                    color: "white",
                                }}
                                height="2.5rem"
                                fontSize="sm"
                            >
                                Submit
                            </Button>
                        }

                    </div>
            }
        </div>
    )
}

export default ForgotPassword