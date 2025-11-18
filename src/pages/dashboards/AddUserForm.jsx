import React, { useState } from "react";
import {
  Flex,
  Text,
  FormControl,
  FormLabel,
  Input,
  Button,
  FormErrorMessage,
  Modal,
  ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody,
  InputGroup,
  InputRightElement,
  Select
} from "@chakra-ui/react";
import deloitte_theme from "../../theme";
import { useSelector } from "react-redux";
import { showToast } from "../../components/toastService";
import { useLazySearchEnergyManagerQuery, useAddEnergyManagerMutation } from "../../redux/apiSlices/entityDashboardApi";

const AddUserForm = ({ isOpen, onClose }) => {

  const { entity_id } = useSelector((state) => state.login)

  const [regNo, setRegNo] = useState('');
  const [energyManagerList, setEnergyManagerList] = useState([]);
  const [searchEnergyManager, { isFetching: searching }] = useLazySearchEnergyManagerQuery();
  const handleSearch = async () => {
    try {
      const data = await searchEnergyManager(regNo).unwrap();
      if (!data || data.length === 0) {
        showToast({
          title: "No Energy Manager found with this Registration Number.",
          description:
            "Please contact BEE at bee@gmail.com.",
          status: "warning",
        });
        return;
      }
      setEnergyManagerList(data);
      showToast({
        title: 'Energy Manager found successfully.',
        status: 'success'
      })
    } catch (error) {
      console.error(error);
    }
  }

  const [formData, setFormData] = useState({
    full_name: "",
    primary_email: "",
    secondary_email: "",
    mobile: "",
    designation: "Energy Manager",
  });

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    const val = type === "file" ? files[0] : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
  };

  const isValidMobile = (mobile) => {
    return /^\d{10}$/.test(mobile);
  };

  const isValidEmail = (email) => {
    return (typeof email === 'string' &&
      email.includes('@') &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  };

  const handleValidation = () => {
    for (const key in formData) {
      if (formData[key] === "") {
        if (key !== "secondary_email") { // Allow empty secondary_email
          showToast({
            title: `${key.replace(/_/g, " ")} is required`,
            status: "error",
            duration: 3000,
            isClosable: true,
          });
          return false;
        }
      }
    }

    if (!isValidMobile(formData.mobile)) {
      showToast({
        title: 'Invalid Mobile Number',
        description: `Entered number has ${formData.mobile.length} digits. It must be exactly 10 digits.`,
        status: 'error',
      });
      return false;
    }

    if (!isValidEmail(formData.primary_email)) {
      showToast({
        title: 'Invalid Primary Email',
        description: 'Make sure it contains @ and a valid domain (e.g. user@example.com).',
        status: 'error',
      });
      return false;
    }

    if (formData.secondary_email && !isValidEmail(formData.secondary_email)) {
      showToast({
        title: 'Invalid Secondary Email',
        description: 'Make sure it contains @ and a valid domain (e.g. user@example.com).',
        status: 'error',
      });
      return false;
    }

    return true; // ✅ You missed this!
  };

  const [addEnergyManager, { isLoading: creating }] = useAddEnergyManagerMutation();

  const handleSubmit = async () => {
    if (!handleValidation()) return;
    const payload = {
      entity_id: entity_id,
      full_name: formData.full_name,
      primary_email: formData.primary_email,
      secondary_email: formData.secondary_email,
      mobile: formData.mobile,
      designation: "Energy Manager",
      role_code: "USR",
    };

    try {
      await addEnergyManager(payload).unwrap();
      onClose()
      setFormData({
        full_name: "",
        primary_email: "",
        secondary_email: "",
        mobile: "",
        designation: "Energy Manager",
      });
    } catch (error) {
      console.error("Network error:", error);
      showToast({
        title: error.message,
        description: error.response?.data?.detail || "An error occurred while creating the user.",
        status: "error",
      })
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
      <ModalOverlay />
      <ModalContent borderRadius="xl">
        <ModalHeader>Add New Energy Manager</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Flex direction="column" gap={deloitte_theme.gap}>
            {/* Search Energy Manager */}
            <FormControl isRequired>
              <FormLabel>Search Energy Manager by Registration Number</FormLabel>
              <InputGroup>
                <Input
                  placeholder="Enter Registration No (e.g. EM-0027)"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                />
                <InputRightElement width="5rem">
                  <Button size="sm" onClick={handleSearch} isLoading={searching}>
                    Search
                  </Button>
                </InputRightElement>
              </InputGroup>
            </FormControl>

            {/* Full Name */}
            <FormControl isRequired>
              <FormLabel>Full Name</FormLabel>
              {
                energyManagerList.length > 0 ?
                  <Select
                    name="full_name"
                    placeholder="Select Energy Manager"
                    value={formData.full_name}
                    onChange={handleChange}
                  >
                    {energyManagerList.map(user => (
                      <option key={user.id} value={user.name}>
                        {user.name}
                      </option>
                    ))}
                  </Select>
                  :
                  <Text size="sm" color={deloitte_theme.textSecondary}>Search for a Energy Manager</Text>
              }
              {/* <Input name="full_name" value={formData.full_name} onChange={handleChange} borderColor="green.500" size="sm" /> */}
            </FormControl>

            {/* Designation */}
            <FormControl>
              <FormLabel>Designation / Dept.</FormLabel>
              <Input
                name="designation"
                value={formData.designation}
                onChange={handleChange}
              />
            </FormControl>

            {/* Email */}
            <FormControl isRequired isInvalid={formData.primary_email && !isValidEmail(formData.primary_email)}>
              <FormLabel>Official Email</FormLabel>
              <Input
                name="primary_email"
                type="email"
                value={formData.primary_email}
                onChange={handleChange}
              />
              <FormErrorMessage>
                {formData.primary_email && !isValidEmail(formData.primary_email) ?
                  "Make sure it contains @ and a valid domain (e.g. user@example.com)" : ""}
              </FormErrorMessage>
            </FormControl>

            {/* Email */}
            <FormControl isInvalid={formData.secondary_email && !isValidEmail(formData.secondary_email)}>
              <FormLabel>Secondary Email</FormLabel>
              <Input
                name="secondary_email"
                type="email"
                value={formData.secondary_email}
                onChange={handleChange}
              />
              <FormErrorMessage>
                {formData.secondary_email && !isValidMobile(formData.secondary_email) ?
                  "Make sure it contains @ and a valid domain (e.g. user@example.com)" : ""}
              </FormErrorMessage>
            </FormControl>

            {/* Mobile */}
            <FormControl isRequired isInvalid={formData.mobile && !isValidMobile(formData.mobile)}>
              <FormLabel>Mobile Number</FormLabel>
              <Input
                name="mobile"
                type="tel"
                value={formData.mobile}
                onChange={handleChange}
              />
              <FormErrorMessage>
                {formData.mobile && !isValidMobile(formData.mobile) ?
                  "Mobile number must be exactly 10 digits." : ""}
              </FormErrorMessage>
            </FormControl>

            <Button
              type="submit"
              size="sm"
              bg={deloitte_theme.buttonPrimary}
              color="white"
              fontWeight="bold"
              _hover={{ bg: deloitte_theme.buttonHover }}
              width="full"
              isLoading={creating}
              onClick={handleSubmit}
            >
              Submit
            </Button>
          </Flex>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default AddUserForm;
