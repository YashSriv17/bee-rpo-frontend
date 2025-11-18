import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useDisclosure } from "@chakra-ui/react";
import { useState, useRef, useEffect } from "react";
import {
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Flex,
  Button,
  Text
} from '@chakra-ui/react'
import { ChevronDownIcon } from '@chakra-ui/icons';

import deloitte_theme from "../theme";
import TrackStatusModal from "../pages/trackstatus/TrackStatusModal";
import PatCheckModal from "../pages/userAuthentication/PatCheckModal";
import { clearPrefillData, updateEntityField } from "../redux/RegistrationSlice";
import { useLogoutMutation } from "../redux/apiSlices/authApi";
import NotificationModal from "./NotificationModal";

// Import custom icons
import homeIcon from "../assets/navbar_images/home.svg";
import fbIcon from "../assets/navbar_images/facebook.svg";
import instaIcon from "../assets/navbar_images/instagram.svg";
import twitterIcon from "../assets/navbar_images/twitter.svg";
import trackIcon from "../assets/navbar_images/track.svg";
import loginIcon from "../assets/navbar_images/logini.svg";
import registerIcon from "../assets/navbar_images/registeri.svg";

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const notificationDisclosure = useDisclosure();
  const [regModalShow, setRegModalShow] = useState(false);
  const userDetails = useSelector((state) => state.login);
  const { pendingFormStatus } = useSelector((state) => state.formState);
  const { timeLeft } = useSelector((state) => state.session);

  const [logoutApi] = useLogoutMutation();
  const handleLogout = async () => {
    try {
      await logoutApi().unwrap();
      navigate("/");
      window.location.reload();
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    // only open when there are pending notifications, close when none
    if (pendingFormStatus?.length > 0) {
      notificationDisclosure.onOpen();
    } else {
      notificationDisclosure.onClose();
    }
  }, [pendingFormStatus?.length, notificationDisclosure.onOpen, notificationDisclosure.onClose]);

  return (
    <>
      <header className="flex items-center justify-between w-full border-b shadow-sm text-lg z-50"
        style={{
          marginTop: deloitte_theme.marginY,
          paddingLeft: deloitte_theme.paddingX,
          paddingRight: deloitte_theme.paddingX,
          gap: deloitte_theme.gap,
        }}>
        {/* Left section - Navigation */}
        <div className="flex items-center gap-2">
          <a
            href="/"
            className="flex items-center gap-2"
          >
            <img src={homeIcon} alt="Home" className="w-5 h-5" />
            <span className="text-lg">Home</span>
          </a>

          {/* About Us Dropdown */}
          <Menu>
            <MenuButton
              as={Button}
              variant="ghost"
              colorScheme="gray"
              fontWeight="normal"
              rightIcon={<ChevronDownIcon />}
              size="lg"
              sx={{
                _focus: { boxShadow: "none", backgroundColor: "transparent" },
                _active: { backgroundColor: "transparent" },
                _hover: { backgroundColor: "transparent" },
              }}
            >
              About Us
            </MenuButton>
            <MenuList bg={deloitte_theme.primary}>
              <MenuItem
                bg="transparent"
                _hover={{ bgColor: "green.100" }}
                onClick={() => navigate("/about-bee")}
              >
                About BEE
              </MenuItem>
              <MenuItem
                bg="transparent"
                _hover={{ bgColor: "green.100" }}
                onClick={() => navigate("/about-rco")}
              >
                About RCO
              </MenuItem>
            </MenuList>
          </Menu>
        </div>

        {/* Right section - Buttons and Social */}
        <div className="flex items-center gap-5">
          {userDetails.full_name ? (
            <span className="text-lg text-gray-800 bg-gray-100 border border-gray-300 px-2 py-1 rounded-md shadow-sm">
              Welcome, {userDetails.full_name}
            </span>
          ) : (
            <>
              <button
                onClick={onOpen}
                className="flex items-center gap-1"
              >
                <img src={trackIcon} alt="Track Status" className="w-5 h-5" />
                <span>Track Status</span>
              </button>

              <button
                onClick={() => navigate("/formpage?type=login")}
                className="flex items-center gap-1"
              >
                <img src={loginIcon} alt="Login" className="w-5 h-5" />
                <span>Login</span>
              </button>

              <Menu>
                <MenuButton
                  as={Button}
                  variant="ghost"
                  sx={{
                    px: 0,
                    _focus: { boxShadow: "none", bg: "transparent" },
                    _active: { bg: "transparent" },
                    _hover: { bg: "transparent" },
                  }}
                  onClick={() => {
                    dispatch(clearPrefillData());
                  }}
                >
                  <Flex align="center" gap={1}>
                    <img src={registerIcon} alt="Register" className="w-5 h-5" />
                    <Text fontSize="lg" fontWeight='normal'>Register</Text>
                    <ChevronDownIcon boxSize={4} />
                  </Flex>
                </MenuButton>

                <MenuList bg={deloitte_theme.primary}>
                  <MenuItem
                    bg="transparent"
                    _hover={{ bgColor: "green.100" }}
                    onClick={() => {
                      setRegModalShow(true)
                    }}>
                    Obligated Entity
                  </MenuItem>
                  <MenuItem
                    bg="transparent"
                    _hover={{ bgColor: "green.100" }}
                    onClick={() => {
                      dispatch(updateEntityField({ name: "isPat", value: "No" }));
                      dispatch(updateEntityField({ name: "entityType", value: "NOBE" }));
                      dispatch(updateEntityField({ name: "state", value: "OT" }));
                      navigate("/formpage?type=register");
                    }}>
                    Non Obligated Entity
                  </MenuItem>
                  <MenuItem
                    bg="transparent"
                    _hover={{ bgColor: "green.100" }}
                    onClick={() => navigate("/formpage?type=registerAEA")}>
                    Accredited Energy Auditor
                  </MenuItem>
                  <MenuItem
                    bg="transparent"
                    _hover={{ bgColor: "green.100" }}
                    onClick={() => navigate("/formpage?type=registerFirm")}>
                    Empaneled Audit Firm
                  </MenuItem>
                </MenuList>
              </Menu>
            </>
          )}

          {/* Social Icons */}
          <div className="flex items-center gap-4 ml-4">
            {/* <a href="/" title="Mail" className="flex items-center">
              <img src={mailIcon} alt="Mail" className="w-8 h-8" />
            </a> */}
            {timeLeft <= 300 && timeLeft > 0 &&
              <p className="bg-slate-300 px-3 py-1 rounded-2xl">{timeLeft}</p>
            }
            {
              userDetails.username ?
                <NotificationModal
                  isOpen={notificationDisclosure.isOpen}
                  onOpen={notificationDisclosure.onOpen}
                  onClose={notificationDisclosure.onClose}
                />
                :
                <>
                  <a href="#" title="Facebook" className="flex items-center">
                    <img src={fbIcon} alt="Facebook" className="w-7 h-7" />
                  </a>
                  <a href="#" title="Instagram" className="flex items-center">
                    <img src={instaIcon} alt="Instagram" className="w-7 h-7" />
                  </a>
                  <a href="#" title="Twitter" className="flex items-center">
                    <img src={twitterIcon} alt="Twitter" className="w-7 h-7" />
                  </a>
                </>
            }
          </div>

          {/* Logout Button */}
          {userDetails.username && (
            <Button
              onClick={handleLogout}
              color={deloitte_theme.buttonWarning}
              border="none"
              fontWeight="normal"
              backgroundColor={deloitte_theme.white}
              _hover={{ backgroundColor: deloitte_theme.buttonWarning, color: "white" }}
              fontSize="lg"
              px={2}
            >
              Logout
            </Button>
          )}
        </div>
      </header>

      {/* Modals */}
      <TrackStatusModal isOpen={isOpen} onClose={onClose} />
      <PatCheckModal
        isOpen={regModalShow}
        onClose={() => setRegModalShow(false)}
      />
    </>
  );
};

export default Navbar;
