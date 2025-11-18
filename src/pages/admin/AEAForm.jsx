import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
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
import { isValidEmail, isValidMobile } from "../../utils/validation";


const AEAForm = () => {
  const toast = useToast();

  const [formData, setFormData] = useState({
    aea_id: "",
    full_name: "",
    email: "",
    mobile: "",
    valid_from: "",
    valid_to: "",
    source_type: "",
  });

  const [aeaRegs, setAeaRegs] = useState([]);
  const [editingAeaId, setEditingAeaId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  useEffect(() => {
    if (deleteConfirmed && toDelete) {
      handleDelete();
    }
  }, [deleteConfirmed, toDelete]);

  const fetchRegistrations = async () => {
    try {
      const res = await instance.get("/aea/");
      setAeaRegs(res.data);
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to fetch AEA registrations.",
        status: "error",
      });
    }
  };

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const clearForm = () => {
    setFormData({
      aea_id: "",
      full_name: "",
      email: "",
      mobile: "",
      valid_from: "",
      valid_to: "",
      source_type: "",
    });
    setEditingAeaId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const { aea_id, full_name, email, mobile, valid_from, valid_to, source_type } = formData;
    if (!aea_id || !full_name || !email || !mobile || !valid_from || !valid_to) {
      showToast({
        title: "Missing Fields",
        description: "Please fill in all required fields.",
        status: "warning",
      });
      return;
    }

    if(!isValidMobile(mobile)) return;
    if(!isValidEmail(email)) return;

    setIsSubmitting(true);

    try {
      if (editingAeaId) {
        await instance.put(`/aea/${editingAeaId}`, formData);
        showToast({
          title: "Success",
          description: "AEA updated successfully.",
          status: "success",
        });
      } else {
        await instance.post("/aea/", formData);
        showToast({
          title: "Success",
          description: "AEA created successfully.",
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

  const handleEdit = (aea) => {
    setFormData({
    aea_id: aea.aea_id,
    full_name: aea.full_name,
    email: aea.email,
    mobile: aea.mobile,
    valid_from: aea.valid_from,
    valid_to: aea.valid_to,
    source_type: aea.source_type,
  });
    setEditingAeaId(aea.aea_id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openDelete = (aeaId) => {
    setToDelete(aeaId);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      await instance.delete(`/aea/${toDelete}`);
      showToast({
        title: "Deleted",
        description: "AEA record has been deleted.",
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
      setIsDeleteModalOpen(false);
    }
  };

  const formFields = [
    { name: "aea_id", label: "AEA ID", maxLength: 50, isRequired: true },
    { name: "full_name", label: "Full Name", maxLength: 255, isRequired: true },
    { name: "email", label: "Email", maxLength: 100, isRequired: true, type: "email" },
    { name: "mobile", label: "Mobile", maxLength: 10, isRequired: true, type: "tel" },
    { name: "valid_from", label: "Valid From", type: "date", isRequired: true },
    { name: "valid_to", label: "Valid To", type: "date", isRequired: true },
    { name: "source_type", label: "Source Type", maxLength: 50, isRequired: false },
  ];

  return (
    <Box maxW="8xl" mx="auto" py={10} px={4}>
      <Box bg="white" p={8} borderRadius="xl" shadow="lg" borderWidth="1px">
        <Heading as="h1" size="xl" mb={2} color="teal.600" textAlign="center">
          Accredited Energy Auditor Management
        </Heading>
        <Text color="gray.500" textAlign="center" mb={6}>
          {editingAeaId ? `Update AEA: ${editingAeaId}` : "Add a new Energy Auditor"}
        </Text>
        <Divider mb={8} />

        <form onSubmit={handleSubmit}>
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            {formFields.map((field) => (
              <FormControl key={field.name} isRequired={field.isRequired}>
                <FormLabel>{field.label}</FormLabel>
                <Input
                  name={field.name}
                  type={field.type || "text"}
                  maxLength={field.maxLength}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={`Enter ${field.label}`}
                  isDisabled={isSubmitting}
                  bg={useColorModeValue("gray.50", "gray.600")}
                />
              </FormControl>
            ))}
          </SimpleGrid>

          <Flex mt={8} justify="flex-end" gap={4}>
            {editingAeaId && (
              <Button onClick={clearForm} colorScheme="gray" minW="120px">
                Cancel Edit
              </Button>
            )}
            <Button
              colorScheme="teal"
              minW="150px"
              type="submit"
              isLoading={isSubmitting}
              loadingText={editingAeaId ? "Updating..." : "Adding..."}
            >
              {editingAeaId ? "Update Registration" : "Add Registration"}
            </Button>
          </Flex>
        </form>
      </Box>

      <Divider my={10} />

      <Box mt={10}>
        <TableComponent
          name="Registered Entities"
          data={aeaRegs}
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

export default AEAForm;
