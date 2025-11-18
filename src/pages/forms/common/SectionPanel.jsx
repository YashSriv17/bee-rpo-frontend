
import React from "react";
import {
  Box,
  Grid,
  GridItem,
  Input,
  InputGroup,
  InputRightAddon,
  Text,
  FormControl,
  FormLabel,
  Flex,
  Heading,
} from "@chakra-ui/react";

export default function SectionPanel({
  groupedFields = {},
  formData = {},
  evaluatedData = {},
  handleInputChange,
  theme = {},
  mode = "add", // default mode
}) {
  return (
    <>
      {Object.entries(groupedFields).map(([groupName, fieldsInGroup]) => (
        <Box
          key={groupName}
          bg="white"
          p={{ base: 4, md: 5 }}
          borderRadius="xl"
          mb={4}
        >
          <Heading fontSize="lg" mb={5} borderBottomWidth="1px" pb={2}>
            {groupName}
          </Heading>

          <Grid
            templateColumns={{
              base: "1fr",
              md: "repeat(2, 1fr)",
              lg: "repeat(4, 1fr)",
            }}
            gap={5}
          >
            {fieldsInGroup.map((field) => (
              <GridItem
                key={field.acronym}
                colSpan={field.type === "LOGIC" ? { base: 2, lg: 4 } : 1}
                colStart={{ lg: field.column_id || "auto" }}
              >
                {field.type === "LOGIC" ? (
                  <Flex
                    justify="space-between"
                    align="center"
                    bg={theme?.formbackground || "gray.50"}
                    p={3}
                    borderRadius="md"
                    borderLeft="4px solid"
                    borderColor={theme?.logicFormLeftBorder || "green.500"}
                  >
                    <Text fontSize="sm" fontWeight="bold" color="gray.800">
                      {field.field_name}
                    </Text>
                    <InputGroup size="sm" maxW="200px">
                      <Input
                        bg="transparent"
                        isReadOnly
                        border={0}
                        value={evaluatedData[field.acronym] ?? "0.000"}
                        textAlign="right"
                        fontWeight="bold"
                      />
                      <InputRightAddon border={0} bg="transparent">
                        {field.unit}
                      </InputRightAddon>
                    </InputGroup>
                  </Flex>
                ) : (
                  <FormControl>
                    <FormLabel
                      fontSize="sm"
                      fontWeight="semibold"
                      color={theme?.textSecondary || "gray.600"}
                    >
                      {field.field_name}
                    </FormLabel>
                    <InputGroup size="sm">
                      <Input
                        type="number"
                        value={formData[field.acronym] ?? ""}
                        onChange={(e) =>
                          handleInputChange(field.acronym, e.target.value)
                        }
                        isReadOnly={mode === "view"}
                        bgColor={mode === "view" ? "gray.100" : "white"}
                        placeholder="0.000"
                        borderRadius="0.5rem"
                      />
                      <InputRightAddon>{field.unit}</InputRightAddon>
                    </InputGroup>
                  </FormControl>
                )}
              </GridItem>
            ))}
          </Grid>
        </Box>
      ))}
    </>
  );
}
