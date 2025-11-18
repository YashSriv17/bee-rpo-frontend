import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  FormControl,
  FormLabel,
  useToast,
} from "@chakra-ui/react";
import instance from "../../api_instance";
import ConfirmModal from "../../components/ConfirmModal";
import SubmissionPeriodManager from "./SubmissionPeriodManager"; // Adjust path if needed
import TableComponent from "../../components/TableComponent";

const emptyFinancialYear = {
  id: "",
  fy_code: "",
  start_date: "",
  end_date: "",
};

const FinancialYearManager = () => {
  const [financialYears, setFinancialYears] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentFY, setCurrentFY] = useState(emptyFinancialYear);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteAction, setDeleteAction] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    isOpen: isFormOpen,
    onOpen: onFormOpen,
    onClose: onFormClose,
  } = useDisclosure();

  const toast = useToast();

  const fetchFinancialYears = async () => {
    setLoading(true);
    try {
      const { data } = await instance.get("/financial-year/");
      setFinancialYears(data);
    } catch (error) {
      toast({
        title: "Error fetching data",
        description: error.response?.data?.detail || error.message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFinancialYears();
  }, []);

  const openFormForEdit = (fy) => {
    setCurrentFY({
      id: fy.id,
      fy_code: fy.fy_code || "",
      start_date: fy.start_date || "",
      end_date: fy.end_date || "",
    });
    setEditId(fy.id);
    onFormOpen();
  };

  const openFormForCreate = () => {
    setCurrentFY(emptyFinancialYear);
    setEditId(null);
    onFormOpen();
  };

  const handleSubmit = async () => {
    try {
      const { fy_code, start_date, end_date } = currentFY;

      if (!fy_code || !start_date || !end_date) {
        toast({
          title: "Validation error",
          description: "FY Code, Start Date, and End Date are required.",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
        return;
      }

      setSubmitting(true);

      const payload = { fy_code, start_date, end_date };

      if (editId) {
        await instance.put(`/financial-year/${editId}`, payload);
        toast({
          title: "Updated successfully",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      } else {
        await instance.post("/financial-year/", payload);
        toast({
          title: "Created successfully",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }

      onFormClose();
      fetchFinancialYears();
    } catch (error) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || error.message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = (id) => {
    setDeleteId(id);
    setShowDeleteConfirm(true);
  };

  const handleDelete = async () => {
    try {
      await instance.delete(`/financial-year/${deleteId}`);
      toast({
        title: "Deleted successfully",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      fetchFinancialYears();
    } catch (error) {
      toast({
        title: "Delete failed",
        description: error.response?.data?.detail || error.message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    if (deleteAction && deleteId !== null) {
      handleDelete();
      setDeleteAction(false);
    }
  }, [deleteAction]);

  return (
    <Box p={6}>
      <Flex justify="space-between" align="center" mb={4}>
        <Heading size="md">Financial Year Management</Heading>
        <Button colorScheme="blue" onClick={openFormForCreate}>
          Add Financial Year
        </Button>
      </Flex>


           <TableComponent
              name="Financial Years"
              data={financialYears.map((fy) => ({
                id: fy.id,
                fy_code: fy.fy_code,
                start_date: fy.start_date,
                end_date: fy.end_date,
              }))}
              isFilter
              noDataMessage="No financial years found."
              tableProps={{ variant: "striped", colorScheme: "gray", size: "md" }}
            />


      {/* Create / Edit Modal */}
      <Modal isOpen={isFormOpen} onClose={onFormClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            {editId ? "Edit Financial Year" : "Add Financial Year"}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {editId && (
              <FormControl mb={4} isDisabled>
                <FormLabel>ID</FormLabel>
                <Input value={currentFY.id} isReadOnly />
              </FormControl>
            )}
            <FormControl mb={4} isRequired>
              <FormLabel>FY Code</FormLabel>
              <Input
                placeholder="Enter FY Code (e.g., 2025-26)"
                value={currentFY.fy_code}
                onChange={(e) =>
                  setCurrentFY((prev) => ({ ...prev, fy_code: e.target.value }))
                }
              />
            </FormControl>
            <FormControl mb={4} isRequired>
              <FormLabel>Start Date</FormLabel>
              <Input
                type="date"
                value={currentFY.start_date}
                onChange={(e) =>
                  setCurrentFY((prev) => ({
                    ...prev,
                    start_date: e.target.value,
                  }))
                }
              />
            </FormControl>
            <FormControl mb={4} isRequired>
              <FormLabel>End Date</FormLabel>
              <Input
                type="date"
                value={currentFY.end_date}
                onChange={(e) =>
                  setCurrentFY((prev) => ({
                    ...prev,
                    end_date: e.target.value,
                  }))
                }
              />
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button mr={3} onClick={onFormClose} disabled={submitting}>
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleSubmit}
              isLoading={submitting}
              loadingText={editId ? "Updating" : "Creating"}
              disabled={submitting}
            >
              {editId ? "Update" : "Create"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Reusable Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        setAction={setDeleteAction}
      />

      {/* Render SubmissionPeriodManager below FinancialYearManager */}
      <Box mt={10}>
        <SubmissionPeriodManager />
      </Box>
    </Box>
  );
};

export default FinancialYearManager;
