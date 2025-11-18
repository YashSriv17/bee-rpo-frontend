import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  VStack,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Stack,
  Text,
  IconButton,
  Flex,
  Select,
} from "@chakra-ui/react";
import { EditIcon, DeleteIcon } from "@chakra-ui/icons";
import instance from "../../api_instance";
import { showToast } from "../../components/toastService";
import ConfirmModal from "../../components/ConfirmModal";
import TableComponent from "../../components/TableComponent";

const OrganizationOptionsCRUD = () => {
  const [formData, setFormData] = useState({
    entity_type: "",
    state_code: "",
    organization_name: "",
    sector_type: "",
    organization_code: "",
  });

  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sectorTypes, setSectorTypes] = useState([]);
  const [states, setStates] = useState([]);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [editData, setEditData] = useState(null);

  const {
    isOpen: isDelOpen,
    onOpen: onDelOpen,
    onClose: onDelClose,
  } = useDisclosure();
  const [deleteOrgCode, setDeleteOrgCode] = useState(null);
  const [confirmDeleteAction, setConfirmDeleteAction] = useState(false);

  useEffect(() => {
    fetchOrganizations();
    fetchSectorTypes();
    fetchStates();
  }, []);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const res = await instance.get("/organization_options");
      setOrganizations(res.data);
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to load organizations.",
        status: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSectorTypes = async () => {
    try {
      const res = await instance.get("/sector_type/");
      setSectorTypes(res.data);
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to load sector types.",
        status: "error",
      });
    }
  };

  const fetchStates = async () => {
    try {
      const res = await instance.get("/states/");
      setStates(res.data);
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to load states.",
        status: "error",
      });
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEditChange = (e) => {
    setEditData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await instance.post("/organization_options/", formData);
      showToast({
        title: "Success",
        description: "Organization created successfully.",
        status: "success",
      });
      setFormData({
        entity_type: "",
        state_code: "",
        organization_name: "",
        sector_type: "",
        organization_code: "",
      });
      fetchOrganizations();
    } catch (error) {
      showToast({
        title: "Error",
        description:
          error.response?.data?.detail || "Failed to create organization.",
        status: "error",
      });
    }
  };

  const openEditModal = (org) => {
    setEditData(org);
    onOpen();
  };

  const handleUpdate = async () => {
    try {
      await instance.put(
        `/organization_options/${editData.organization_code}`,
        editData
      );
      showToast({
        title: "Success",
        description: "Organization updated successfully.",
        status: "success",
      });
      fetchOrganizations();
      onClose();
    } catch (error) {
      showToast({
        title: "Error",
        description:
          error.response?.data?.detail || "Failed to update organization.",
        status: "error",
      });
    }
  };

  const confirmDelete = (org_code) => {
    setDeleteOrgCode(org_code);
    onDelOpen();
  };

  useEffect(() => {
    if (confirmDeleteAction && deleteOrgCode) {
      const deleteOrg = async () => {
        try {
          await instance.delete(`/organization_options/${deleteOrgCode}`);
          showToast({
            title: "Deleted",
            description: "Organization deleted successfully.",
            status: "info",
          });
          fetchOrganizations();
        } catch (error) {
          showToast({
            title: "Error",
            description:
              error.response?.data?.detail || "Failed to delete organization.",
            status: "error",
          });
        } finally {
          setConfirmDeleteAction(false);
          setDeleteOrgCode(null);
          onDelClose();
        }
      };
      deleteOrg();
    }
  }, [confirmDeleteAction]);

  return (
    <Box maxW="container.lg" mx="auto" p={6}>
      <Text fontSize="3xl" fontWeight="extrabold" mb={6} color="teal.700">
        Organization Options Management
      </Text>

      {/* Create Form */}
      <Box
        as="form"
        onSubmit={handleSubmit}
        mb={8}
        borderWidth={1}
        borderRadius="lg"
        p={6}
        boxShadow="xl"
        bg="white"
      >
        <VStack spacing={5} align="stretch">

          <FormControl id="entity_type" isRequired>
            <FormLabel>Entity Type</FormLabel>
            <Select
              name="entity_type"
              value={formData.entity_type}
              onChange={handleChange}
              placeholder="Select Entity Type"
              bg="gray.50"
            >
              {[
                {name: "Utility", value: "DISCOM"},
                {name: "Other Obligated Entities", value: "INDUSTRY"},
                {name: "Non Obligated", value: "NOBE"}
              ].map((sector) => (
                <option key={sector.value} value={sector.value}>
                  {sector.name}
                </option>
              ))}
            </Select>
          </FormControl>

          <FormControl id="state_code" isRequired>
            <FormLabel>State Code</FormLabel>
            <Select
              name="state_code"
              value={formData.state_code}
              onChange={handleChange}
              placeholder="Select State"
              bg="gray.50"
            >
              {states.map((state) => (
                <option key={state.state_code} value={state.state_code}>
                  {state.state_code} - {state.state_name}
                </option>
              ))}
            </Select>
          </FormControl>

          <FormControl id="organization_name" isRequired>
            <FormLabel>Organization Name</FormLabel>
            <Input
              name="organization_name"
              value={formData.organization_name}
              onChange={handleChange}
              placeholder="Organization Name"
              bg="gray.50"
            />
          </FormControl>

          <FormControl id="sector_type" isRequired>
            <FormLabel>Sector Type</FormLabel>
            <Select
              name="sector_type"
              value={formData.sector_type}
              onChange={handleChange}
              placeholder="Select Sector Type"
              bg="gray.50"
            >
              {sectorTypes
              .filter((option) => option.entity_type === formData.entity_type)
              .map((sector) => (
                <option key={sector.sector_code} value={sector.sector_code}>
                  {sector.sector_name}
                </option>
              ))}
            </Select>
          </FormControl>

          <FormControl id="organization_code" isRequired>
            <FormLabel>Organization Code</FormLabel>
            <Input
              name="organization_code"
              value={formData.organization_code}
              onChange={handleChange}
              placeholder="Organization Code (4 letter)"
              bg="gray.50"
            />
          </FormControl>

          <Button type="submit" colorScheme="teal" fontWeight="bold">
            Add Organization
          </Button>
        </VStack>
      </Box>
      
        <TableComponent
          name="Organizations"
          data={organizations.map((org) => ({
            entity_type: org.entity_type,
            state_code: org.state_code,
            organization_name: org.organization_name,
            sector_type: org.sector_type,
            organization_code: org.organization_code,
          }))}
          isFilter
          noDataMessage="No organizations found."
          tableProps={{ variant: "striped", colorScheme: "gray", size: "md" }}
        />

      {/* Edit Modal */}
      <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Edit Organization</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {editData && (
              <VStack spacing={4}>
                <FormControl id="entity_type" isRequired>
                  <FormLabel>Entity Type</FormLabel>
                  <Input
                    name="entity_type"
                    value={editData.entity_type}
                    onChange={handleEditChange}
                  />
                </FormControl>

                <FormControl id="state_code" isRequired>
                  <FormLabel>State Code</FormLabel>
                  <Input
                    name="state_code"
                    value={editData.state_code}
                    onChange={handleEditChange}
                  />
                </FormControl>

                <FormControl id="organization_name" isRequired>
                  <FormLabel>Organization Name</FormLabel>
                  <Input
                    name="organization_name"
                    value={editData.organization_name}
                    onChange={handleEditChange}
                  />
                </FormControl>

                <FormControl id="sector_type" isRequired>
                  <FormLabel>Sector Type</FormLabel>
                  <Select
                    name="sector_type"
                    value={editData.sector_type}
                    onChange={handleEditChange}
                    placeholder="Select Sector Type"
                  >
                    {sectorTypes.map((sector) => (
                      <option key={sector.sector_code} value={sector.sector_code}>
                        {sector.sector_name}
                      </option>
                    ))}
                  </Select>
                </FormControl>

                <FormControl id="organization_code" isRequired>
                  <FormLabel>Organization Code</FormLabel>
                  <Input
                    name="organization_code"
                    value={editData.organization_code}
                    onChange={handleEditChange}
                  />
                </FormControl>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="teal" mr={3} onClick={handleUpdate}>
              Save
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Reusable ConfirmModal for Delete */}
      <ConfirmModal
        isOpen={isDelOpen}
        onClose={onDelClose}
        setAction={setConfirmDeleteAction}
      />
    </Box>
  );
};

export default OrganizationOptionsCRUD;
