import React, { useEffect, useState } from "react";
import {
  Box,
  Text,
  HStack,
  Tooltip,
  IconButton,
  Img,
  Spinner,
} from "@chakra-ui/react";
import { AiFillFilePdf } from "react-icons/ai";
import { FiFileText } from "react-icons/fi";
import instance, {host} from "../api_instance";
import axios from "axios";

const UploadsViewer = ({ entityId, fyId, periodId }) => {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);

  // Detect file type
  const getFileType = (file) => {
    if (!file) return null;
    const ext = file.split(".").pop().toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return "image";
    if (ext === "pdf") return "pdf";
    return "other";
  };

  // Build absolute URL for backend files
  const getDocUrl = (file) => {
    if (!file) return "";
    const baseHost = host.replace(/\/v1\/?$/, "");
    return `${baseHost}${file}`;
  };

  useEffect(() => {
    const fetchUploads = async () => {
      try {
        const res = await instance.get(`/form/uploads/entity-${entityId}-fy-${fyId}-period-${periodId}`);
        // Handle both list or object responses
        const files = Array.isArray(res.data)
          ? res.data
          : res.data?.uploads || [];

        setUploads(files);
      } catch (err) {
        console.error("Error fetching uploads:", err);
      } finally {
        setLoading(false);
      }
    };

    if (entityId && fyId && periodId) fetchUploads();
  }, [entityId, fyId, periodId]);

  if (loading)
    return (
      <Box display="flex" justifyContent="center" alignItems="center" p={4}>
        <Spinner size="lg" />
      </Box>
    );

  return (
    <Box mt={4}>
      <Text fontWeight="semibold" mb={2}>
        Documents
      </Text>

      <HStack spacing={4} wrap="wrap">
        {uploads.length === 0 ? (
          <Text fontSize="sm" color="gray.400">
            No documents uploaded
          </Text>
        ) : (
          uploads.map((doc, idx) => {
            const fileType = getFileType(doc);
            const docUrl = getDocUrl(doc);

            if (fileType === "pdf") {
              return (
                <Tooltip label="View PDF" key={idx}>
                  <IconButton
                    as="a"
                    href={docUrl}
                    target="_blank"
                    icon={<AiFillFilePdf size="32px" color="#E53E3E" />}
                    boxSize="80px"
                    variant="outline"
                    borderRadius="md"
                    aria-label="View PDF"
                  />
                </Tooltip>
              );
            }

            if (fileType === "image") {
              return (
                <Tooltip label="View Image" key={idx}>
                  <a href={docUrl} target="_blank" rel="noopener noreferrer">
                    <Img
                      src={docUrl}
                      boxSize="80px"
                      objectFit="cover"
                      borderRadius="md"
                      border="1px solid"
                      borderColor="gray.200"
                      alt={`upload-${idx}`}
                    />
                  </a>
                </Tooltip>
              );
            }

            // Handle other file types (CSV, DOCX, etc.)
            return (
              <Tooltip label="Download File" key={idx}>
                <a href={docUrl} target="_blank" rel="noopener noreferrer">
                  <Box
                    w="80px"
                    h="80px"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    bg="gray.100"
                    borderRadius="md"
                    border="1px solid"
                    borderColor="gray.300"
                    _hover={{ bg: "gray.200" }}
                  >
                    <FiFileText size="28px" color="#2D3748" />
                  </Box>
                </a>
              </Tooltip>
            );
          })
        )}
      </HStack>
    </Box>
  );
};

export default UploadsViewer;
