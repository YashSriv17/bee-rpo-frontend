import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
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
  Select,
  FormErrorMessage,
} from "@chakra-ui/react";
import instance from "../../api_instance";
import ConfirmModal from "../../components/ConfirmModal";
import TableComponent from "../../components/TableComponent";

const emptySubmissionPeriod = {
  id: "",
  period_code: "",
  fy_id: "",
  start_date: "",
  end_date: "",
};

const SubmissionPeriodManager = () => {
  const [periods, setPeriods] = useState([]);
  const [financialYears, setFinancialYears] = useState([]);
  const [current, setCurrent] = useState(emptySubmissionPeriod);

  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteAction, setDeleteAction] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const {
    isOpen: isFormOpen,
    onOpen: onFormOpen,
    onClose: onFormClose,
  } = useDisclosure();

  const toast = useToast();

  const parseErrorMessage = (error) => {
    if (!error) return "Unknown error";
    if (typeof error === "string") return error;
    if (Array.isArray(error)) return error.join(", ");
    if (typeof error === "object") {
      for (const key in error) {
        if (Array.isArray(error[key])) return error[key].join(", ");
        if (typeof error[key] === "string") return error[key];
      }
    }
    return "An error occurred";
  };

  const fetchFinancialYears = async () => {
    try {
      const { data } = await instance.get("/financial-year/");
      setFinancialYears(data);
    } catch (error) {
      toast({
        title: "Error fetching financial years",
        description: parseErrorMessage(error.response?.data?.detail) || error.message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
  };

  const fetchPeriods = async () => {
    try {
      const { data } = await instance.get("/submission-period/");
      setPeriods(data);
    } catch (error) {
      toast({
        title: "Error fetching submission periods",
        description: parseErrorMessage(error.response?.data?.detail) || error.message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    fetchPeriods();
    fetchFinancialYears();
  }, []);

  const openFormForEdit = (item) => {
    setCurrent({
      id: item.id,
      period_code: item.period_code,
      fy_id: item.financial_year?.id || "",
      start_date: item.start_date,
      end_date: item.end_date,
    });
    setEditId(item.id);
    setFormErrors({});
    onFormOpen();
  };

  const openFormForCreate = () => {
    setCurrent(emptySubmissionPeriod);
    setEditId(null);
    setFormErrors({});
    onFormOpen();
  };

  const handleSubmit = async () => {
    try {
      setSubmitLoading(true);
      const { period_code, fy_id, start_date, end_date } = current;
      const payload = { period_code, fy_id: parseInt(fy_id), start_date, end_date };

      if (editId) {
        await instance.put(`/submission-period/${editId}`, payload);
        toast({ title: "Updated successfully", status: "success", duration: 3000 });
      } else {
        await instance.post(`/submission-period/`, payload);
        toast({ title: "Created successfully", status: "success", duration: 3000 });
      }

      onFormClose();
      fetchPeriods();
      setCurrent(emptySubmissionPeriod);
      setEditId(null);
      setFormErrors({});
    } catch (error) {
      toast({
        title: "Submission Error",
        description: parseErrorMessage(error.response?.data?.detail) || error.message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  const confirmDelete = (id) => {
    setDeleteId(id);
    setShowDeleteConfirm(true);
  };

  const handleDelete = async () => {
    try {
      await instance.delete(`/submission-period/${deleteId}`);
      toast({ title: "Deleted successfully", status: "success", duration: 3000 });
      fetchPeriods();
    } catch (error) {
      toast({
        title: "Delete failed",
        description: parseErrorMessage(error.response?.data?.detail) || error.message,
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
      setShowDeleteConfirm(false);
    }
  }, [deleteAction, deleteId]);

  const uniquePeriodCodes = ['Q1', 'Q2', 'Q3', 'Q4', 'ANNUAL'];

  return (
    <Box p={6} mt={10}>
      <Flex justify="space-between" align="center" mb={4}>
        <Heading size="md">Submission Period Management</Heading>
        <Button colorScheme="blue" onClick={openFormForCreate}>
          Add Submission Period
        </Button>
      </Flex>
           <TableComponent
              name="Submission Periods"
              data={periods.map((item) => ({
                id: item.id,
                period_code: item.period_code,
                fy_code: item.financial_year?.fy_code || "-",
                start_date: item.start_date,
                end_date: item.end_date,
              }))}
            />

      {/* Modal */}
      <Modal isOpen={isFormOpen} onClose={onFormClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editId ? "Edit Submission Period" : "Add Submission Period"}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {editId && (
              <FormControl mb={4} isDisabled>
                <FormLabel>ID</FormLabel>
                <Input value={current.id} isReadOnly />
              </FormControl>
            )}

            <FormControl mb={4} isRequired isInvalid={!!formErrors.period_code}>
              <FormLabel>Period Code</FormLabel>
              <Select
                placeholder="Select period code"
                value={current.period_code}
                onChange={(e) => setCurrent((prev) => ({ ...prev, period_code: e.target.value }))}
              >
                {uniquePeriodCodes.map((code) => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </Select>
              <FormErrorMessage>{formErrors.period_code}</FormErrorMessage>
            </FormControl>

            <FormControl mb={4} isRequired isInvalid={!!formErrors.fy_id}>
              <FormLabel>Financial Year (FY Code)</FormLabel>
              <Select
                placeholder="Select FY Code"
                value={current.fy_id}
                onChange={(e) => setCurrent((prev) => ({ ...prev, fy_id: e.target.value }))}
              >
                {financialYears.map((fy) => (
                  <option key={fy.id} value={fy.id}>
                    {fy.fy_code}
                  </option>
                ))}
              </Select>
              <FormErrorMessage>{formErrors.fy_id}</FormErrorMessage>
            </FormControl>

            <FormControl mb={4} isRequired isInvalid={!!formErrors.start_date}>
              <FormLabel>Start Date</FormLabel>
              <Input
                type="date"
                value={current.start_date}
                // min={today}
                onChange={(e) => setCurrent((prev) => ({ ...prev, start_date: e.target.value }))}
              />
              <FormErrorMessage>{formErrors.start_date}</FormErrorMessage>
            </FormControl>

            <FormControl mb={4} isRequired isInvalid={!!formErrors.end_date}>
              <FormLabel>End Date</FormLabel>
              <Input
                type="date"
                value={current.end_date}
                // min={current.start_date || today}
                onChange={(e) => setCurrent((prev) => ({ ...prev, end_date: e.target.value }))}
              />
              <FormErrorMessage>{formErrors.end_date}</FormErrorMessage>
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button mr={3} onClick={onFormClose} isDisabled={submitLoading}>
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleSubmit}
              isLoading={submitLoading}
              loadingText={editId ? "Updating" : "Creating"}
            >
              {editId ? "Update" : "Create"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        setAction={setDeleteAction}
      />
    </Box>
  );
};

export default SubmissionPeriodManager;
