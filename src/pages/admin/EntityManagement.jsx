import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Flex,
  Heading,
  Textarea,
  Text,
  Badge,
  VStack,
  HStack,
  Tooltip,
  IconButton,
  Divider,
  Img,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Grid,
} from "@chakra-ui/react";
import { CheckIcon, CloseIcon, RepeatIcon } from "@chakra-ui/icons";
import { FaFilter } from "react-icons/fa";
import { AiFillFilePdf } from "react-icons/ai";
import { host } from "../../api_instance"; // Ensure this path is correct
import ConfirmModal from "../../components/ConfirmModal"; // Ensure this path is correct
import { showToast } from "../../components/toastService";
import deloitte_theme from "../../theme";
import { useSectorName, useStateName } from "../../Hooks/useLookUp";
import { useDocumentApproveMutation, useGetEntitiesListQuery } from "../../redux/apiSlices/adminControlApi";
import SkeletonComponent from "../../components/SkeletonComponent";

const EntityManagement = () => {
  const [remarks, setRemarks] = useState({});
  const [entityTypeFilter, setEntityTypeFilter] = useState("all");
  const [docStatusFilter, setDocStatusFilter] = useState("all");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("all");
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    action: null,
    entityId: null,
    flag: null,
  });

  const getStateName = useStateName();
  const getSectorName = useSectorName();
  const { data: entities = [], isLoading: entitiesLoading, refetch: refetchEntities } = useGetEntitiesListQuery();

  const [handleDocumentApproval, { isLoading: approving }] = useDocumentApproveMutation();

  const getDocUrl = (filename) => {
    if (!filename) return null;
    const safePath = filename.replace(/\\/g, "/");
    return `${host}${safePath.split("/").map(encodeURIComponent).join("/")}`;
  };

  const getFileType = (filename) => {
    if (!filename) return null;
    const ext = filename.split(".").pop().toLowerCase();
    if (["jpg", "jpeg", "png", "gif"].includes(ext)) return "image";
    if (ext === "pdf") return "pdf";
    return "other";
  };

  //------------------ Filter Functionality ----------------------------------
  const filteredEntities = entities.filter((entity) => {
    if (entityTypeFilter !== "all" && entity.entity_type !== entityTypeFilter)
      return false;

    if (docStatusFilter !== "all" && String(entity.document_flag) !== docStatusFilter)
      return false;

    if (paymentStatusFilter !== "all") {
      const isPaid = entity.payment_flag === true;
      if (paymentStatusFilter === "paid" && !isPaid) return false;
      if (paymentStatusFilter === "unpaid" && isPaid) return false;
    }
    return true;
  });

  const confirmAndExecute = async () => {
    const { action, entityId, flag } = confirmModal;
    try {
      if (action === "approve" || action === "reject") {
        await handleDocumentApproval({
          id: entityId,
          document_flag: flag,
          remarks: remarks[entityId] || ""
        }).unwrap();
      }
      setConfirmModal({
        isOpen: false,
        action: null,
        entityId: null,
        flag: null,
      });
    } catch ({ error }) {
      console.log(error);
    }
  };

  return (
    <Flex direction="column" gap={deloitte_theme.gap}>
      {/* --- Filter and Refresh Controls --- */}
      <Flex
        justify="space-between"
        align="center"
        flexWrap="wrap"
      >
        <Heading size="md" color={deloitte_theme.textPrimary}>
          Entities List
        </Heading>

        <Flex direction="row" align="center" gap={deloitte_theme.gap}>
          <IconButton
            aria-label="Refresh Entities"
            icon={<RepeatIcon />}
            onClick={refetchEntities}
            colorScheme="green"
            isRound
            boxShadow="md"
          />

          {/* Filter Button */}
          <Menu>
            <MenuButton
              as={Button}
              leftIcon={<FaFilter />}
              border="1px"
              borderColor={deloitte_theme.secondary}
              color={deloitte_theme.black}
              bg="transparent"
              _hover={{ bg: deloitte_theme.secondary }}
              _active={{ bg: deloitte_theme.secondary }}
              borderRadius="md"
              boxShadow="md"
              fontSize="sm"
            >
              Filters
            </MenuButton>

            <MenuList bg={deloitte_theme.primary}>

              {/* Entity Type */}
              <MenuItem bg="transparent" _hover={{ bg: "transparent" }}>
                <Box w="full">
                  <Heading size="sm" mb={2} color={deloitte_theme.textSecondary}>
                    Entity Type
                  </Heading>
                  <Flex gap={2} wrap="wrap">
                    {[
                      { label: "DISCOM", value: "DISCOM" },
                      { label: "OA/CPP", value: "INDUSTRY" },
                      { label: "Non Obligated", value: "NOBE" },
                    ].map((opt) => (
                      <Button
                        key={opt.value}
                        size="sm"
                        border="1px"
                        borderColor={deloitte_theme.secondary}
                        bg={
                          entityTypeFilter === opt.value
                            ? deloitte_theme.secondary // active
                            : "transparent" // inactive
                        }
                        color={deloitte_theme.black}
                        _hover={{ bg: deloitte_theme.secondary }}
                        onClick={() =>
                          setEntityTypeFilter(
                            entityTypeFilter === opt.value ? "all" : opt.value
                          )
                        }
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </Flex>
                </Box>
              </MenuItem>

              {/* Document Status */}
              <MenuItem bg="transparent" _hover={{ bg: "transparent" }}>
                <Box w="full">
                  <Heading size="sm" mb={2} color={deloitte_theme.textSecondary}>
                    Document Status
                  </Heading>
                  <Flex gap={2} wrap="wrap">
                    {[
                      { label: "Pending", value: "0" },
                      { label: "Approved", value: "1" },
                      { label: "Rejected", value: "2" },
                    ].map((opt) => (
                      <Button
                        key={opt.value}
                        size="sm"
                        border="1px"
                        borderColor={deloitte_theme.secondary}
                        bg={
                          docStatusFilter === opt.value
                            ? deloitte_theme.secondary // active
                            : "transparent" // inactive
                        }
                        color={deloitte_theme.black}
                        _hover={{ bg: deloitte_theme.secondary }}
                        onClick={() =>
                          setDocStatusFilter(
                            docStatusFilter === opt.value ? "all" : opt.value
                          )
                        }
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </Flex>
                </Box>
              </MenuItem>

              {/* Payment Status */}
              <MenuItem bg="transparent" _hover={{ bg: "transparent" }}>
                <Box w="full">
                  <Heading size="sm" mb={2} color={deloitte_theme.textSecondary}>
                    Payment Status
                  </Heading>
                  <Flex gap={2} wrap="wrap">
                    {[
                      { label: "Paid", value: "paid" },
                      { label: "Unpaid", value: "unpaid" },
                    ].map((opt) => (
                      <Button
                        key={opt.value}
                        size="sm"
                        border="1px"
                        borderColor={deloitte_theme.secondary}
                        bg={
                          paymentStatusFilter === opt.value
                            ? deloitte_theme.secondary
                            : "transparent"
                        }
                        color={deloitte_theme.black}
                        _hover={{ bg: deloitte_theme.secondary }}
                        onClick={() =>
                          setPaymentStatusFilter(
                            paymentStatusFilter === opt.value ? "all" : opt.value
                          )
                        }
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </Flex>
                </Box>
              </MenuItem>
            </MenuList>
          </Menu>
          {/* Filter section end */}
        </Flex>
      </Flex>

      {/* --- Entity Cards --- */}
      <Grid templateColumns='repeat(2, 1fr)' h="63vh" overflowY="auto" gap={deloitte_theme.gap} px={deloitte_theme.paddingX}>
        {entitiesLoading ? <SkeletonComponent /> :
          filteredEntities.length === 0 ? (
            <Text textAlign="center" color="gray.500" mt={10} fontSize="lg">
              No entities match the current filters.
            </Text>
          ) : (
            filteredEntities.map((entity) => {

              const isPending = entity.document_flag === 0;
              const isApprovedDoc = entity.document_flag === 1;
              const isPaid = entity.payment_flag === true;

              // --- Updated badge logic to include payment status ---
              const badgeColor =
                isPending ?
                  "orange"
                  : isApprovedDoc ?
                    !isPaid ?
                      "blue"
                      : "green"
                    : "red";

              const badgeText =
                isPending
                  ? "Document Approval Pending"
                  : isApprovedDoc ?
                    !isPaid
                      ? "Document Approved, Payment Pending"
                      : "Approved & Paid"
                    : "Document Rejected";

              return (
                <Card
                  key={entity.id}
                  boxShadow="md"
                  borderRadius="lg"
                  variant="outline"
                >
                  <CardHeader>
                    <Flex
                      justify="space-between"
                      align="center"
                      gap={2}
                      pb={deloitte_theme.paddingY}
                    >
                      <Heading size="lg" color="teal.700" isTruncated maxW="75%">
                        {entity.org_name || "N/A"}
                      </Heading>
                      <Badge
                        colorScheme={badgeColor}
                        px={3}
                        py={1}
                        borderRadius="full"
                      >
                        {badgeText}
                      </Badge>
                    </Flex>

                    <Text fontSize="md" color="gray.600">
                      <strong>Entity Registration No:</strong>{" "}
                      {entity.entity_reg_no || "N/A"} | <strong>Year:</strong>{" "}
                      {entity.registration_year || "N/A"}
                    </Text>

                    <Text fontSize="sm" color="gray.600">
                      <strong>State:</strong> {getStateName(entity.state_code) || "N/A"} |{" "}
                      <strong>Sector:</strong> {getSectorName(entity.sector_code) || "N/A"}
                    </Text>

                    <Text fontSize="sm" color="gray.600">
                      <strong>Entity Type:</strong> {entity.entity_type || "N/A"}
                    </Text>
                  </CardHeader>

                  <Divider />

                  <CardBody>
                    <Flex direction={{ base: "column", md: "row" }} gap={6}>
                      {/* Left side: Entity details */}
                      <VStack align="start" spacing={1} flex="1">
                        <Text>
                          <strong>Username:</strong> {entity.username || "N/A"}
                        </Text>
                        <Text>
                          <strong>Full Name:</strong> {entity.full_name || "N/A"}
                        </Text>
                        <Text>
                          <strong>Email:</strong> {entity.email || "N/A"} | <strong>Phone:</strong> {entity.mobile || "N/A"}
                        </Text>
                        <Text>
                          <strong>Address:</strong> {entity.address || "N/A"}
                        </Text>
                        <Text>
                          <strong>Remarks:</strong> {entity.remarks || "N/A"}
                        </Text>
                      </VStack>

                      {/* Right side: Documents */}
                      <Box>
                        <Text fontWeight="semibold" mb={2}>
                          Documents
                        </Text>
                        <HStack spacing={4}>
                          {[entity.doc_one, entity.doc_two].map((doc, idx) => {
                            if (!doc) {
                              return (
                                <Box
                                  key={idx}
                                  w="80px"
                                  h="80px"
                                  border="2px dashed"
                                  borderColor="gray.300"
                                  borderRadius="md"
                                  display="flex"
                                  alignItems="center"
                                  justifyContent="center"
                                  bg="gray.50"
                                >
                                  <Text fontSize="xs" color="gray.400">
                                    No Doc {idx + 1}
                                  </Text>
                                </Box>
                              );
                            }
                            const fileType = getFileType(doc);
                            const docUrl = getDocUrl(doc);
                            if (fileType === "pdf") {
                              return (
                                <Tooltip label="View PDF" key={idx}>
                                  <IconButton
                                    as="a"
                                    href={docUrl}
                                    target="_blank"
                                    icon={
                                      <AiFillFilePdf
                                        size="32px"
                                        color="#D53F8C"
                                      />
                                    }
                                    boxSize="80px"
                                  />
                                </Tooltip>
                              );
                            }
                            return (
                              <Tooltip label="View Image" key={idx}>
                                <a href={docUrl} target="_blank" rel="noopener noreferrer">
                                  <Img
                                    src={docUrl}
                                    boxSize="80px"
                                    objectFit="cover"
                                    borderRadius="md"
                                  // as="a"
                                  // href={docUrl}
                                  // target="_blank"
                                  />
                                </a>

                              </Tooltip>
                            );
                          })}
                        </HStack>
                      </Box>
                    </Flex>
                  </CardBody>

                  <Divider />

                  {/* Remarks Input and Action Buttons */}
                  {isPending && (
                    <Flex direction="column" gap={2} p={deloitte_theme.paddingX} justify="space-between">
                      <Textarea
                        isRequired={confirmModal.action === "reject"}
                        placeholder="Provide reasons for approval or rejection..."
                        value={remarks[entity.id] || ""}
                        onChange={(e) =>
                          setRemarks((prev) => ({
                            ...prev,
                            [entity.id]: e.target.value,
                          }))
                        }
                      />
                      <Flex gap={deloitte_theme.gap}>
                        <Button
                          colorScheme="green"
                          leftIcon={<CheckIcon />}
                          onClick={() =>
                            setConfirmModal({
                              isOpen: true,
                              action: "approve",
                              entityId: entity.id,
                              flag: 1,
                            })
                          }
                        >
                          Approve
                        </Button>
                        <Button
                          colorScheme="red"
                          leftIcon={<CloseIcon />}
                          onClick={() => {
                            if (remarks[entity.id] && remarks[entity.id].trim() !== "") {
                              setConfirmModal({
                                isOpen: true,
                                action: "reject",
                                entityId: entity.id,
                                flag: 2,
                              })
                            } else {
                              showToast({
                                title: "Please provide remarks for rejection.",
                                status: "warning",
                              });
                              return;
                            }
                          }
                          }
                        >
                          Reject
                        </Button>
                      </Flex>
                    </Flex>
                  )}
                </Card>
              );
            })
          )}
      </Grid>

      {/* --- Updated Confirmation Dialog --- */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, action: null })}
        onConfirm={confirmAndExecute}
        title={
          confirmModal.action === "approve"
            ? "Confirm Approval"
            : "Confirm Rejection"
        }
        message={
          confirmModal.action === "approve"
            ? "Are you sure you want to approve the documents for this entity?"
            : "Are you sure you want to reject the documents for this entity?"
        }
        confirmText="Confirm"
        cancelText="Cancel"
        confirmColorScheme={confirmModal.action === "reject" ? "red" : "green"}
        isLoading={approving}
      />
    </Flex>
  );
};

export default EntityManagement;
