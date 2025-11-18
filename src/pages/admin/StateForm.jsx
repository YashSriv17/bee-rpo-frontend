import React, { useState, useEffect } from "react";
import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Button,
  VStack,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  IconButton,
  ButtonGroup,
  useToast,
  useDisclosure,
} from "@chakra-ui/react";
import { EditIcon, DeleteIcon } from "@chakra-ui/icons";
import instance from "../../api_instance";
import { showToast } from "../../components/toastService";
import TableComponent from "../../components/TableComponent";
import ConfirmModal from "../../components/ConfirmModal";

const StateForm = () => {
  const [formData, setFormData] = useState({
    state_code: "",
    state_name: "",
  });

  const [states, setStates] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [originalStateCode, setOriginalStateCode] = useState(null);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [deleteTargetCode, setDeleteTargetCode] = useState(null);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);  // <-- loading state

  const toast = useToast();

  const fetchStates = async () => {
    try {
      const response = await instance.get("/states/");
      setStates(response.data);
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to load states.",
        status: "error",
      });
    }
  };

  useEffect(() => {
    fetchStates();
  }, []);

  useEffect(() => {
    if (deleteConfirmed && deleteTargetCode) {
      (async () => {
        try {
          await instance.delete(`/states/${deleteTargetCode}`);
          showToast({
            title: "Deleted",
            description: `State ${deleteTargetCode} deleted successfully.`,
            status: "success",
          });
          if (isEditing && originalStateCode === deleteTargetCode) {
            setFormData({ state_code: "", state_name: "" });
            setIsEditing(false);
            setOriginalStateCode(null);
          }
          fetchStates();
        } catch (error) {
          showToast({
            title: "Error",
            description:
              error.response?.data?.detail || "Failed to delete state.",
            status: "error",
          });
        }
        setDeleteConfirmed(false);
        setDeleteTargetCode(null);
        onClose();
      })();
    }
  }, [deleteConfirmed, deleteTargetCode, isEditing, originalStateCode, onClose]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.state_code.trim() || !formData.state_name.trim()) {
      showToast({
        title: "Validation Error",
        description: "Both fields are required.",
        status: "warning",
      });
      return;
    }

    setIsSubmitting(true);  // <-- start loading

    try {
      if (isEditing) {
        await instance.put(`/states/${originalStateCode}`, formData);
        showToast({
          title: "Success",
          description: "State updated successfully!",
          status: "success",
        });
      } else {
        await instance.post("/states/", formData);
        showToast({
          title: "Success",
          description: "State created successfully!",
          status: "success",
        });
      }
      setFormData({ state_code: "", state_name: "" });
      setIsEditing(false);
      setOriginalStateCode(null);
      fetchStates();
    } catch (error) {
      showToast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to save state.",
        status: "error",
      });
    } finally {
      setIsSubmitting(false);  // <-- end loading
    }
  };

  const handleEdit = (state) => {
    setFormData({
      state_code: state.state_code,
      state_name: state.state_name,
    });
    setOriginalStateCode(state.state_code);
    setIsEditing(true);
  };

  const handleDeleteClick = (code) => {
    setDeleteTargetCode(code);
    onOpen();
  };

  const handleCancel = () => {
    setFormData({ state_code: "", state_name: "" });
    setIsEditing(false);
    setOriginalStateCode(null);
  };

  return (
    <Box maxW="md" mx="auto" py={6}>
      <Box as="form" onSubmit={handleSubmit} mb={6}>
        <VStack spacing={4} align="stretch">
          <FormControl id="state_code" isRequired>
            <FormLabel>State Code</FormLabel>
            <Input
              name="state_code"
              value={formData.state_code}
              onChange={handleChange}
              placeholder="Enter State Code"
              isReadOnly={false}
              isDisabled={isSubmitting}  // disable input during submit
            />
          </FormControl>

          <FormControl id="state_name" isRequired>
            <FormLabel>State Name</FormLabel>
            <Input
              name="state_name"
              value={formData.state_name}
              onChange={handleChange}
              placeholder="Enter State Name"
              isDisabled={isSubmitting}  // disable input during submit
            />
          </FormControl>

          <Button
            type="submit"
            colorScheme="blue"
            width="full"
            isLoading={isSubmitting}   // loading spinner on button
            loadingText={isEditing ? "Updating..." : "Adding..."}
          >
            {isEditing ? "Update State" : "Add State"}
          </Button>

          {isEditing && (
            <Button
              variant="outline"
              width="full"
              onClick={handleCancel}
              isDisabled={isSubmitting} // disable cancel during submit
            >
              Cancel Edit
            </Button>
          )}
        </VStack>
      </Box>

          <TableComponent
            name="States"
            data={states.map((state) => ({
              state_code: state.state_code,
              state_name: state.state_name,
            }))}
            isFilter
            noDataMessage="No states found."
            tableProps={{ variant: "simple", size: "sm" }}
          />


      <ConfirmModal
        isOpen={isOpen}
        onClose={onClose}
        setAction={setDeleteConfirmed}
      />
    </Box>
  );
};

export default StateForm;
