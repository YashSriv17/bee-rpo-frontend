import { useState, useEffect } from "react";
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Select,
  Heading,
  Divider,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import instance from "../../api_instance";
import { showToast } from "../../components/toastService";
import ConfirmModal from "../../components/ConfirmModal";
import TableComponent from "../../components/TableComponent";
import deloitte_theme from "../../theme";
import { isValidFormData, isValidMobile, isValidEmail } from "../../utils/validation";

const PatRegForm = () => {
  const [formData, setFormData] = useState({
    registration_number: "",
    organisation_name: "",
    address: "",
    sector_code: "",
    plant_head_name: "",
    mobile_number: "",
    plant_head_email: "",
    plant_head_recovery_email: "",
    telephone_number: "",
    state_code: "",
  });

  const [patRegs, setPatRegs] = useState([]);
  const [sectorOptions, setSectorOptions] = useState([]);
  const [editingRegNo, setEditingRegNo] = useState(null);
  const [stateOptions, setStateOptions] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRegistrations();
    fetchSectorOptions();
    fetchStateOptions();
  }, []);

  useEffect(() => {
    if (deleteConfirmed && toDelete) {
      handleDelete();
    }
  }, [deleteConfirmed, toDelete]); // Added toDelete to dependency array

  const fetchRegistrations = async () => {
    try {
      const res = await instance.get("/pat-registration/");
      setPatRegs(res.data);
    } catch (error) { // Changed from empty catch
      showToast({
        title: "Error",
        description: "Failed to fetch PAT registrations.",
        status: "error",
      });
    }
  };

  const fetchSectorOptions = async () => {
    try {
      const res = await instance.get("/sector_type/");
      setSectorOptions(res.data);
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to load sector options.",
        status: "error",
      });
    }
  };

  const fetchStateOptions = async () => {
    try {
      const res = await instance.get("/states/");
      setStateOptions(res.data);
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to load state options.",
        status: "error",
      });
    }
  };

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const clearForm = () => {
    setFormData({
      registration_number: "",
      organisation_name: "",
      organisation_address: "",
      sector_code: "",
      plant_head_name: "",
      mobile_number: "",
      plant_head_email: "",
      plant_head_recovery_email: "",
      telephone_number: "",
      state_code: "",
    });
    setEditingRegNo(null);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const optionalFields = ["telephone_number", "plant_head_recovery_email"];
    if (!isValidFormData(formData, optionalFields)) return false;
    
    if (!isValidMobile(formData.mobile_number)) return false;
    if (!isValidEmail(formData.plant_head_email)) return false;
    if (formData.plant_head_recovery_email && !isValidEmail(formData.plant_head_recovery_email)) return false;
    
    setIsSubmitting(true);
    try {
      if (editingRegNo) {
        await instance.put(`/pat-registration/${editingRegNo}`, formData);
        showToast({
          title: "Success",
          description: "Registration updated successfully.",
          status: "success",
        });
      } else {
        await instance.post("/pat-registration/", formData);
        showToast({
          title: "Success",
          description: "Registration created successfully.",
          status: "success",
        });
      }
      clearForm();
      fetchRegistrations();
    } catch (error) {
      showToast({
        title: "Error",
        description: error.response?.data?.detail || "An unexpected error occurred.",
        status: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await instance.delete(`/pat-registration/${toDelete}`);
      showToast({
        title: "Deleted",
        description: "Registration has been deleted.",
        status: "info",
      });
      fetchRegistrations();
    } catch (error) {
      showToast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to delete the record.",
        status: "error",
      });
    } finally {
      setToDelete(null);
      setDeleteConfirmed(false);
      setIsDeleteModalOpen(false); // Close modal on completion
    }
  };

  const formFields = [
    { name: "registration_number", label: "Registration No." },
    { name: "organisation_name", label: "Organization Name" },
    { name: "address", label: "Organization Address" },
    { name: "plant_head_name", label: "Plant Head Name" },
    { name: "mobile_number", label: "Mobile Number" },
    { name: "plant_head_email", label: "Plant Head Email" },
    { name: "plant_head_recovery_email", label: "Plant Head Recovery Email", isRequired: false },
    { name: "telephone_number", label: "Telephone Number", isRequired: false }
  ];

  return (
    <Box maxW="8xl" mx="auto" py={10} px={4}>
      <Box bg="white" p={8} borderRadius="xl" shadow="lg" borderWidth="1px">
        <Heading as="h1" size="xl" mb={2} color="teal.600" textAlign="center">
          PAT Registration Management
        </Heading>
        <Text color="gray.500" textAlign="center" mb={6}>
          {editingRegNo ? `Editing Registration: ${editingRegNo}` : "Add a new PAT Registration"}
        </Text>

        <Divider mb={8} />

        <form onSubmit={handleSubmit}>
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>

            <FormControl isRequired>
              <FormLabel>State</FormLabel>
              <Select
                name="state_code"
                value={formData.state_code}
                onChange={handleChange}
                placeholder="Select State"
                isDisabled={isSubmitting}
              >
                {stateOptions.map((opt) => (
                  <option key={opt.state_code} value={opt.state_code}>
                    {opt.state_name} ({opt.state_code})
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Sector Type</FormLabel>
              <Select
                name="sector_code"
                value={formData.sector_code}
                onChange={handleChange}
                placeholder="Select Sector"
                isDisabled={isSubmitting}
              >
                {sectorOptions
                  .filter((option) => option.entity_type === "INDUSTRY")
                  .map((opt) => (
                    <option key={opt.sector_code} value={opt.sector_code}>
                      {opt.sector_name} ({opt.sector_code})
                    </option>
                  ))}
              </Select>
            </FormControl>

            {formFields.map((field) => (
              <FormControl key={field.name} isRequired={field.isRequired !== false}>
                <FormLabel>{field.label}</FormLabel>
                <Input
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={`Enter ${field.label}`}
                  isDisabled={isSubmitting}
                />
              </FormControl>
            ))}

          </SimpleGrid>

          <Flex mt={8} justify="flex-end" gap={4}>
            {editingRegNo && (
              <Button onClick={clearForm} colorScheme="gray" minW="120px">
                Cancel Edit
              </Button>
            )}
            <Button
              colorScheme="teal"
              minW="150px"
              type="submit"
              isLoading={isSubmitting}
              loadingText={editingRegNo ? "Updating..." : "Adding..."}
            >
              {editingRegNo ? "Update Registration" : "Add Registration"}
            </Button>
          </Flex>
        </form>
      </Box>

      <Divider my={10} />

      <Box bg="white" borderRadius="xl" shadow="lg" borderWidth="1px" overflowX="auto">
        <TableComponent
          name='Registered PAT'
          data={patRegs}
          isDownload
        />
      </Box>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => {
          setDeleteConfirmed(true);
          setIsDeleteModalOpen(false);
        }}
        title="Confirm Deletion"
        body="Are you sure you want to delete this registration? This action cannot be undone."
      />
    </Box>
  );
};

export default PatRegForm;