// src/components/FileUpload.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Flex,
  Text,
  IconButton,
  Tag,
  Grid,
} from "@chakra-ui/react";
import { SmallCloseIcon } from "@chakra-ui/icons";

export default function FileUpload({ files = [], setFiles, label = "Upload Required Documents" }) {
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    // revoke any previous object URLs
    setPreviews((prev) => {
      prev.forEach((p) => p?.url && URL.revokeObjectURL(p.url));
      return [];
    });

    if (!files || files.length === 0) return;

    const next = files.map((f) => ({ name: f.name, url: URL.createObjectURL(f), type: f.type }));
    setPreviews(next);

    return () => {
      next.forEach((p) => p?.url && URL.revokeObjectURL(p.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files]);

  const handleRemoveFile = (idx) => {
    setFiles(files.filter((_, i) => i !== idx));
  };

  const handleChange = (e) => {
    const newFiles = Array.from(e.target.files || []);
    // Avoid duplicates by name
    const merged = [
      ...files,
      ...newFiles.filter((f) => !files.some((existing) => existing.name === f.name)),
    ];
    setFiles(merged);
  };

  return (
    <FormControl>
      <FormLabel fontSize="sm" fontWeight="semibold" mb={2}>
        {label}
      </FormLabel>

      <Input
        type="file"
        multiple
        onChange={handleChange}
        sx={{
          "::file-selector-button": {
            border: "none",
            outline: "none",
            mr: 4,
            p: 2,
            borderRadius: "md",
            bg: "gray.100",
            cursor: "pointer",
            "&:hover": { bg: "gray.200" },
          },
        }}
      />

      {files && files.length > 0 && (
        <VStack align="start" spacing={2} mt={2}>
          {files.map((f, idx) => (
            <Flex key={idx} gap={3} align="center">
              <Text fontSize="sm">{f.name}</Text>
              <Tag size="sm" variant="subtle" colorScheme="gray">
                {Math.round((f.size || 0) / 1024)} KB
              </Tag>
              <IconButton
                aria-label="Remove file"
                icon={<SmallCloseIcon />}
                size="xs"
                onClick={() => handleRemoveFile(idx)}
                ml={2}
              />
            </Flex>
          ))}
        </VStack>
      )}

      {previews && previews.length > 0 && (
        <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={3} mt={3}>
          {previews.map((p, i) => (
            <Box
              key={i}
              border="1px solid"
              borderColor="gray.200"
              borderRadius="md"
              overflow="hidden"
              w="200px"
              h="150px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              bg="gray.50"
              position="relative"
            >
              <IconButton
                aria-label="Remove file"
                icon={<SmallCloseIcon />}
                size="xs"
                position="absolute"
                top={1}
                right={1}
                onClick={() => handleRemoveFile(i)}
                zIndex={2}
              />
              {p.type && p.type.startsWith("image/") ? (
                // image preview
                <img src={p.url} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : p.type === "application/pdf" ? (
                // pdf preview
                <embed src={p.url} type="application/pdf" width="100%" height="100%" />
              ) : (
                <Text fontSize="sm" p={2} textAlign="center">
                  {p.name}
                </Text>
              )}
            </Box>
          ))}
        </Grid>
      )}
    </FormControl>
  );
}
