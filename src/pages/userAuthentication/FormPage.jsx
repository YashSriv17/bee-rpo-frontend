import { motion, AnimatePresence } from "framer-motion";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";
import { useSearchParams } from "react-router-dom";
import deloitte_theme from "../../theme";
import renewableIllustration from "../../assets/registration_images/renewable_energy_illustration.png";
import AEARegistration from "./AEARegistration";
import FirmRegistration from "./FirmRegistration";
import ForgotPassword from "./ForgotPassword";

const FormPage = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");

  const renderForm = () => {
    switch (type) {
      case "login":
        return <LoginForm />;
      case "register":
        return <SignupForm />;
      case "registerAEA":
        return <AEARegistration/>;
      case "registerFirm":
        return <FirmRegistration/>;
      case "forgotPassword":
        return <ForgotPassword/>;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col justify-center items-center md:flex-row h-[80vh] w-full"
      style={{
        padding: deloitte_theme.paddingX
      }}
    >
      <div className="w-[100%] flex justify-center items-center">
        <img
          src={renewableIllustration}
          alt="Renewable Energy Illustration"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Right Section - Form Rendering */}
      <div className="w-1/2 pr-3 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={type || "static"}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="w-full"
          >
            {renderForm()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FormPage;
