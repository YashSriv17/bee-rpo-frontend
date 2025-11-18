import { useEffect, useRef, useState } from "react";
import {
  FormControl,
  FormLabel,
  Input,
  Button,
  useToast,
  InputGroup,
  InputRightElement,
  FormErrorMessage,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import deloitte_theme from "../../theme";
import { motion } from "framer-motion";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { useLoginMutation } from "../../redux/apiSlices/authApi";
import instance from "../../api_instance";
import { showToast } from "../../components/toastService";

const LoginForm = () => {
  const navigate = useNavigate();
  const [loginApi, { isLoading }] = useLoginMutation();
  const [mobileNumber, setMobileNumber] = useState("");
  const usernameFieldRef = useRef(null);
  const [showPassword, setShowPassword] = useState(false);

  const [userDetails, setUserDetails] = useState({
    username: "",
    password: "",
    verificationCode: "",
  });

  const [showVerificationField, setShowVerificationField] = useState(false);
  const [formError, setFormError] = useState({ username: "", password: "" });

  useEffect(() => {
    if (usernameFieldRef.current) {
      usernameFieldRef.current.focus();
    }
  }, []);

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setUserDetails((prev) => ({ ...prev, [name]: value }));
    setFormError((prev) => ({ ...prev, [name]: "" }));
  };

  const handleVerification = async () => {
    if (!userDetails.username) {
      showToast({
        title: "Username Required",
        description: "Please enter your username first.",
        status: "warning",
      });
      return;
    }

    try {
      const res = await instance.get("/get-mobile-by-username", {
        params: { username: userDetails.username },
      });

      const mobile = res.data.mobile;
      setMobileNumber(mobile);

      await instance.post("/auth/send-otp", { number: mobile });

      showToast({
        title: "OTP Sent",
        description: `An OTP has been sent to your registered mobile.`,
        status: "success",
      });

      setShowVerificationField(true);
    } catch (error) {
      showToast({
        title: "Verification Failed",
        description: error.response?.data?.detail || "Could not send OTP.",
        status: "error",
      });
    }
  };

  const handleLogin = async () => {
    // Basic validations
    let hasError = false;
    if (!userDetails.username) {
      setFormError((prev) => ({
        ...prev,
        username: "Username is required.",
      }));
      hasError = true;
    }
    if (!userDetails.password) {
      setFormError((prev) => ({
        ...prev,
        password: "Password is required.",
      }));
      hasError = true;
    }
    if (hasError) return;

    if (showVerificationField && (!userDetails.verificationCode || !mobileNumber)) {
      showToast({
        title: "OTP Required",
        description: "Please enter the OTP sent to your mobile.",
        status: "warning",
      });
      return;
    }

    try {
      if (showVerificationField) {
        try {
          const otpRes = await instance.post("/auth/verify-otp", {
            number: mobileNumber,
            otp: userDetails.verificationCode,
          });

          showToast({
            title: "OTP Verified",
            description: otpRes.data?.message || "OTP verification successful.",
            status: "success",
          });
        } catch (otpError) {
          showToast({
            title: "OTP Verification Failed",
            description: otpError.response?.data?.detail || "Invalid OTP. Please try again.",
            status: "error",
          });
          return;
        }
      }

      // Continue login API call
      const response = await loginApi({
        username: userDetails.username,
        password: userDetails.password,
        verificationCode: userDetails.verificationCode,
      }).unwrap();

      const role_code = response.role_code;
      if (role_code === "ADM") navigate("/admin-dashboard");
      else if (role_code === "AEA") navigate("/aea-dashboard");
      else if (role_code === "FIRM") navigate("/firm-dashboard");
      else if (role_code === "SLDC") navigate("/sldc-dashboard");
      else if (role_code === "SDA") navigate("/sda-dashboard");
      else if (role_code === "MOP") navigate("/mop-dashboard");
      else navigate("/slr-dashboard");
    } catch ({error}) {
      console.error(error);
    }
  };

  return (
    <div className="h-[70vh] rounded-lg shadow-lg">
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
          Login
        </h1>
        <div
          className="w-40 h-1 mx-auto rounded-full"
          style={{ backgroundColor: deloitte_theme.secondary }}
        ></div>
      </div>

      <div
        className="overflow-y-auto inset-shadow-sm flex flex-col"
        style={{ padding: deloitte_theme.paddingX, gap: deloitte_theme.gap }}
      >
        {/* Username Field */}
        <FormControl isInvalid={!!formError.username}>
          <FormLabel className="text-sm text-gray-700">Username</FormLabel>
          <Input
            ref={usernameFieldRef}
            name="username"
            placeholder="Enter Username"
            value={userDetails.username}
            onChange={onChangeHandler}
            size="md"
            borderColor="gray.300"
          />
          <FormErrorMessage>{formError.username}</FormErrorMessage>
        </FormControl>

        {/* Password Field with Eye Toggle */}
        <FormControl isInvalid={!!formError.password}>
          <FormLabel className="text-sm text-gray-700">Password</FormLabel>
          <InputGroup>
            <Input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter Password"
              value={userDetails.password}
              onChange={onChangeHandler}
              size="md"
              borderColor="gray.300"
            />
            <InputRightElement width="3rem">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <ViewOffIcon /> : <ViewIcon />}
              </Button>
            </InputRightElement>
          </InputGroup>
          <FormErrorMessage>{formError.password}</FormErrorMessage>
        </FormControl>

        {/* OTP Verification Section */}
        <div className="flex items-start gap-4 w-full">
          <motion.div
            animate={{ width: showVerificationField ? "35%" : "100%" }}
            transition={{ duration: 0.3 }}
            className="flex-shrink-0"
          >
            <Button
              width="100%"
              onClick={() => handleVerification()}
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
              {showVerificationField ? "Resend" : "Verify"}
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
                  name="verificationCode"
                  placeholder="Enter OTP"
                  value={userDetails.verificationCode}
                  onChange={onChangeHandler}
                  size="md"
                  borderColor="gray.300"
                />
              </FormControl>
            </motion.div>
          )}
        </div>

        {/* Login Button */}
        <Button
          width="100%"
          onClick={handleLogin}
          backgroundColor={
            showVerificationField
              ? deloitte_theme.buttonPrimary
              : deloitte_theme.buttonHoverTernary
          }
          color="black"
          _hover={{ backgroundColor: deloitte_theme.buttonHoverPrimary }}
          isLoading={isLoading}
        >
          Login
        </Button>

        {/* Forgot Password Link */}
        <div className="text-center">
          <p
            onClick={() => navigate("/formpage?type=forgotPassword")}
            className="text-sm text-gray-600 hover:underline cursor-pointer"
          >
            Forgot Password?
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
