import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Select,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  IconButton,
  Heading,
  Divider,
  useToast,
  SimpleGrid,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { EditIcon, DeleteIcon } from "@chakra-ui/icons";
import instance from "../../api_instance";
import { showToast } from "../../components/toastService";
import ConfirmModal from "../../components/ConfirmModal";
import TableComponent from "../../components/TableComponent";

const AuditFirmForm = () => {
  const toast = useToast();

  const [formData, setFormData] = useState({
    firm_name: "",
    state_code: "",
    address: "",
    full_name: "",
    valid_from: "",
    valid_to: "",
    source_type: "",
  });

  const clearForm = () => {
    setFormData({
      firm_name: "",
      state_code: "",
      address: "",
      full_name: "",
      valid_from: "",
      valid_to: "",
      source_type: "",
    });
    setEditingRegNo(null);
  };


  const [firmRegs, setFirmRegs] = useState([]);
  // const [sectorOptions, setSectorOptions] = useState([]);
  const [editingRegNo, setEditingRegNo] = useState(null);
  const [stateOptions, setStateOptions] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRegistrations();
    fetchStateOptions();
  }, []);

  useEffect(() => {
    if (deleteConfirmed && toDelete) {
      handleDelete();
    }
  }, [deleteConfirmed, toDelete]); // Added toDelete to dependency array

  const fetchRegistrations = async () => {
    try {
      const res = await instance.get("/firms/");
      setFirmRegs(res.data);
    } catch (error) { // Changed from empty catch
      showToast({
        title: "Error",
        description: "Failed to fetch PAT registrations.",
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const {
      firm_name,
      state_code,
      address,
      full_name,
      valid_from,
      valid_to,
      source_type,
    } = formData;

    if (!firm_name || !state_code || !address || !full_name || !valid_from || !valid_to) {
      showToast({
        title: "Missing Fields",
        description: "Please fill in all required fields.",
        status: "warning",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingRegNo) {
        await instance.put(`/firms/${editingRegNo}`, formData);
        showToast({
          title: "Success",
          description: "Firm updated successfully.",
          status: "success",
        });
      } else {
        await instance.post("/firms/", formData);
        showToast({
          title: "Success",
          description: "Firm created successfully.",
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

  const handleEdit = (reg) => {
    setFormData(reg);
    setEditingRegNo(reg.firm_id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openDelete = (empanelmentNo) => {
    setToDelete(empanelmentNo);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      await instance.delete(`/firms/${toDelete}`);
      showToast({
        title: "Deleted",
        description: "Firm has been deleted.",
        status: "info",
      });
      fetchRegistrations();
    } catch (error) {
      showToast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to delete the firm.",
        status: "error",
      });
    } finally {
      setToDelete(null);
      setDeleteConfirmed(false);
      setIsDeleteModalOpen(false);
    }
  };

  const formFields = [
    { name: "firm_name", label: "Firm Name", maxLength: 255, isRequired: true },
    { name: "address", label: "Address", maxLength: 100, isRequired: true },
    { name: "full_name", label: "Audit Firm Head", maxLength: 255, isRequired: true },
    { name: "valid_from", label: "Valid From", type: "date", isRequired: true },
    { name: "valid_to", label: "Valid To", type: "date", isRequired: true },
    { name: "source_type", label: "Source Type", maxLength: 20 },
  ];

  return (
    <Box maxW="8xl" mx="auto" py={10} px={4}>
      <Box bg="white" p={8} borderRadius="xl" shadow="lg" borderWidth="1px">
        <Heading as="h1" size="xl" mb={2} color="teal.600" textAlign="center">
          Audit Firm Management
        </Heading>
        <Text color="gray.500" textAlign="center" mb={6}>
          {editingRegNo ? `Editing Registration: ${editingRegNo}` : "Add a new Audit Firm"}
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
                bg={useColorModeValue("gray.50", "gray.600")}
              >
                {stateOptions.map((opt) => (
                  <option key={opt.state_code} value={opt.state_code}>
                    {opt.state_name} ({opt.state_code})
                  </option>
                ))}
              </Select>
            </FormControl>

            {formFields.map((field) => (
              <FormControl key={field.name} isRequired={field.isRequired || false}>
                <FormLabel>{field.label}</FormLabel>
                <Input
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={`Enter ${field.label}`}
                  type={field.type || "text"}
                  maxLength={field.maxLength}
                  isDisabled={isSubmitting}
                  bg={useColorModeValue("gray.50", "gray.600")}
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

      <Box mt={10}>
        <TableComponent
          name="Registered Entities"
          data={firmRegs}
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

export default AuditFirmForm;