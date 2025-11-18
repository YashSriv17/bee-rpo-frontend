import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FormControl,
    FormLabel,
    Input,
    Button,
    HStack,
} from "@chakra-ui/react";
import deloitte_theme from "../../theme";
import instance from "../../api_instance";
import { showToast } from "../../components/toastService";
import { motion } from "framer-motion";
import { isValidMobile, isValidEmail } from "../../utils/validation";
import { useFirmRegistrationMutation } from "../../redux/apiSlices/authApi";
import { useLazySearchFirmByNameQuery } from "../../redux/apiSlices/firmDashboardApi";

function FirmRegistration() {
    const navigate = useNavigate();
    const [firmRegistration, { isLoading: registrationLoader }] = useFirmRegistrationMutation();
    const [triggerSearchFirm, { isFetching }] = useLazySearchFirmByNameQuery();

    const [formData, setFormData] = useState({
        firm_name: "",
        address: "",
        full_name: "",
        email: "",
        mobile: "",
    });

    // const [verificationCode, setVerificationCode] = useState("");
    const [mobileOtp, setMobileOtp] = useState("");
    const [emailOtp, setEmailOtp] = useState("");
    const [showEmailVerificationField, setShowEmailVerificationField] = useState(false);
    const [showMobileVerificationField, setShowMobileVerificationField] = useState(false);

    const onChangeHandler = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleMobileOtpChange = (e) => {
        const value = e.target.value.replace(/\D/g, "");
        if (value.length <= 6) setMobileOtp(value);
    };

    const handleEmailOtpChange = (e) => {
        const value = e.target.value.replace(/\D/g, "");
        if (value.length <= 6) setEmailOtp(value);
    };

    const handleSendVerification = async (type) => {
        if (type === "mobile") {
            const phoneNumber = formData.mobile;

            if (!isValidMobile(phoneNumber)) return;

            try {
                const response = await instance.post("/auth/send-otp", {
                    number: phoneNumber,
                });

                setShowMobileVerificationField(true);

                showToast({
                    title: "OTP Sent",
                    description: response.data?.message || "OTP sent to your mobile.",
                    status: "info",
                });
            } catch (error) {
                const errorMsg =
                    error.response?.data?.detail ||
                    `Failed to send OTP. Status: ${error.response?.status || "Unknown"}`;

                console.error("OTP Send Error:", errorMsg);
                showToast({
                    title: "Failed to Send OTP",
                    description: errorMsg,
                    status: "error",
                });
            }
        }

        if (type === "email") {
            setShowEmailVerificationField(true);

            showToast({
                title: "Verification Code Sent",
                description: "Code sent to your email.",
                status: "info",
            });
        }
    };

    const handleSearch = async () => {
        if (!formData.firm_name) {
            showToast({
                title: "Firm Name required",
                description: "Please enter Firm Name before searching.",
                status: "warning",
            });
            return;
        }

        const data = await triggerSearchFirm(formData.firm_name).unwrap();

        const { full_name, address } = data;

        setFormData((prev) => ({
            ...prev,
            address,
            full_name,
        }));
    };

    const handleRegister = async () => {
        if (
            !formData.firm_name ||
            !formData.address ||
            !formData.full_name ||
            !isValidEmail(formData.email) ||
            !isValidMobile(formData.mobile)
        ) {
            showToast({
                title: "Please fill all fields correctly",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
        if(!mobileOtp) {
            showToast({
                title: "Please enter the OTP sent to your phone number",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }

        try {
            const verifyResponse = await instance.post("/auth/verify-otp", {
                number: formData.mobile,
                otp: mobileOtp,
            });

            showToast({
                title: "OTP Verified",
                description: verifyResponse.data?.message || "Mobile number verified successfully.",
                status: "success",
            });
        } catch (error) {
            const errorMsg =
                error.response?.data?.detail || "OTP verification failed. Please try again.";

            console.error("OTP Verification Error:", errorMsg);
            showToast({
                title: "OTP Verification Failed",
                description: errorMsg,
                status: "error",
            });
            return;
        }


        try {
            await firmRegistration(formData);
            setFormData({
                firm_name: "",
                address: "",
                full_name: "",
                email: "",
                mobile: ""
            })
            navigate('/formpage?type=login');
        } catch (error) {
            console.error("Firm registration failed:", error);
        }
    };

    return (
        <div className="rounded-lg shadow-lg">
            <div
                className="text-center"
                style={{
                    paddingTop: deloitte_theme.paddingY,
                    paddingBottom: deloitte_theme.paddingY,
                }}
            >
                <h1
                    className="text-4xl font-extrabold text-gray-900 tracking-wide"
                    style={{
                        paddingTop: deloitte_theme.paddingY,
                        paddingBottom: deloitte_theme.paddingY,
                    }}
                >
                    Audit Firm Registration
                </h1>
                <div
                    className="w-40 h-1 mx-auto rounded-full"
                    style={{ backgroundColor: deloitte_theme.secondary }}
                ></div>
            </div>

            <div
                className="h-[65vh] overflow-y-auto inset-shadow-sm flex flex-col"
                style={{
                    padding: deloitte_theme.paddingX,
                    gap: deloitte_theme.gap,
                }}
            >
                <FormControl>
                    <FormLabel className="text-sm text-gray-700">Firm Name</FormLabel>
                    <HStack>
                        <Input
                            name="firm_name"
                            placeholder="Enter Full Name"
                            value={formData.firm_name}
                            onChange={onChangeHandler}
                            size="md"
                            borderColor="gray.300"
                        />
                        <Button
                            onClick={handleSearch}
                            isLoading={isFetching}
                            color="black"
                            border="1px solid"
                            borderColor={deloitte_theme.buttonPrimary}
                            backgroundColor={deloitte_theme.white}
                            _hover={{ backgroundColor: deloitte_theme.buttonHoverPrimary, color: "white" }}
                            height="2.5rem"
                            fontSize="sm"
                        >
                            Search
                        </Button>
                    </HStack>
                </FormControl>

                <FormControl>
                    <FormLabel className="text-sm text-gray-700">Address</FormLabel>
                    <Input
                        name="address"
                        placeholder="Enter Address"
                        value={formData.address}
                        onChange={onChangeHandler}
                        size="md"
                        borderColor="gray.300"
                    />
                </FormControl>

                <FormControl>
                    <FormLabel className="text-sm text-gray-700">Full Name</FormLabel>
                    <Input
                        name="full_name"
                        placeholder="Enter Lead Energy Auditor Name"
                        value={formData.full_name}
                        onChange={onChangeHandler}
                        size="md"
                        borderColor="gray.300"
                    />
                </FormControl>

                <FormControl>
                    <FormLabel className="text-sm text-gray-700">Email</FormLabel>
                    <Input
                        name="email"
                        placeholder="Enter Email"
                        type="email"
                        value={formData.email}
                        onChange={onChangeHandler}
                        size="md"
                        borderColor="gray.300"
                    />
                </FormControl>
                <div className="flex items-start gap-4 w-full">
                    <motion.div
                        animate={{ width: showEmailVerificationField ? "35%" : "100%" }}
                        transition={{ duration: 0.3 }}
                        className="flex-shrink-0"
                    >
                        <Button
                            width="100%"
                            onClick={() => handleSendVerification("email")}
                            color="black"
                            border="1px solid"
                            borderColor={!showEmailVerificationField && deloitte_theme.buttonWarning}
                            backgroundColor={deloitte_theme.white}
                            height="2.5rem"
                            fontSize="sm"
                        >
                            {showEmailVerificationField ? "Resend" : "Verify"}
                        </Button>
                    </motion.div>

                    {showEmailVerificationField && (
                        <motion.div
                            animate={{ width: "65%", opacity: 1 }}
                            initial={{ width: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <FormControl>
                                <Input
                                    name="emailOtp"
                                    placeholder="Enter Code Sent to Email"
                                    value={emailOtp}
                                    onChange={handleEmailOtpChange}
                                    pattern="\d{6}"
                                    inputMode="numeric"
                                    maxLength={6}
                                    size="md"
                                    borderColor="gray.300"
                                />
                            </FormControl>
                        </motion.div>
                    )}
                </div>

                <FormControl>
                    <FormLabel className="text-sm text-gray-700">Mobile</FormLabel>
                    <Input
                        name="mobile"
                        placeholder="Enter Mobile Number"
                        value={formData.mobile}
                        onChange={onChangeHandler}
                        size="md"
                        borderColor="gray.300"
                    />
                </FormControl>

                <div className="flex items-start gap-4 w-full">
                    <motion.div
                        animate={{ width: showMobileVerificationField ? "35%" : "100%" }}
                        transition={{ duration: 0.3 }}
                        className="flex-shrink-0"
                    >
                        <Button
                            width="100%"
                            onClick={() => handleSendVerification("mobile")}
                            color="black"
                            border="1px solid"
                            borderColor={!showMobileVerificationField && deloitte_theme.buttonWarning}
                            backgroundColor={deloitte_theme.white}
                            height="2.5rem"
                            fontSize="sm"
                        >
                            {showMobileVerificationField ? "Resend" : "Verify"}
                        </Button>
                    </motion.div>

                    {showMobileVerificationField && (
                        <motion.div
                            animate={{ width: "65%", opacity: 1 }}
                            initial={{ width: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <FormControl>
                                <Input
                                    name="mobileOtp"
                                    placeholder="Enter Code Sent to Mobile"
                                    value={mobileOtp}
                                    onChange={handleMobileOtpChange}
                                    pattern="\d{6}"
                                    inputMode="numeric"
                                    maxLength={6}
                                    size="md"
                                    borderColor="gray.300"
                                />
                            </FormControl>
                        </motion.div>
                    )}
                </div>

                {showMobileVerificationField && showEmailVerificationField && (
                    <Button
                        className="flex-shrink-0"
                        width="100%"
                        onClick={handleRegister}
                        backgroundColor={deloitte_theme.buttonPrimary}
                        _hover={{ backgroundColor: deloitte_theme.buttonHoverPrimary }}
                        height="2.5rem"
                        fontSize="sm"
                        isLoading={registrationLoader}
                    >
                        Register
                    </Button>
                )}
            </div>
        </div>
    );
}

export default FirmRegistration;
