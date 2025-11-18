import React, { useState, useEffect } from "react";
import {
  Box,
  Heading,
  Divider,
  SimpleGrid,
  FormControl,
  FormLabel,
  Select,
  Input,
  Button,
  useColorModeValue,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
} from "@chakra-ui/react";
import instance from "../../api_instance";
import { showToast } from "../../components/toastService";
// import CommonTable from "../../components/CommonTable";
import TableComponent from "../../components/TableComponent";


const RCOTargetsForm = () => {
  const [formData, setFormData] = useState({
    fy_id: "",
    state_code: "",
    wind: "",
    hydro: "",
    distributed: "",
    other: "",
  });

  const [stateOptions, setStateOptions] = useState([]);
  const [financialYearOptions, setFinancialYearOptions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [allTargets, setAllTargets] = useState([]);

  const fetchAllTargets = async () => {
  try {
    const res = await instance.get("/form-targets/all");  
    setAllTargets(res.data);
  } catch {
    showToast({
      title: "Error",
      description: "Failed to load targets list.",
      status: "error",
    });
  }
};

useEffect(() => {
  fetchAllTargets();
}, []);


  // Fetch state options
  const fetchStateOptions = async () => {
    try {
      const res = await instance.get("/states/");
      setStateOptions(res.data);
    } catch {
      showToast({
        title: "Error",
        description: "Failed to load state options.",
        status: "error",
      });
    }
  };

  // Fetch financial year options
  const fetchFinancialYearOptions = async () => {
    try {
      const res = await instance.get("/financial-year/");
      setFinancialYearOptions(res.data);
    } catch {
      showToast({
        title: "Error",
        description: "Failed to load financial year options.",
        status: "error",
      });
    }
  };

  // Fetch existing targets if FY and state are selected
  const fetchExistingTargets = async (fy_id, state_code) => {
    if (!fy_id || !state_code) return;

    try {
      const res = await instance.get(`/form-targets/state-${state_code}/fy-${fy_id}`);

      const mapped = {
        fy_id,
        state_code,
        wind: res.data.find((t) => t.source === "Wind")?.target_pct?.toString() || "",
        hydro: res.data.find((t) => t.source === "Hydro")?.target_pct?.toString() || "",
        distributed: res.data.find((t) => t.source === "Distributed")?.target_pct?.toString() || "",
        other: res.data.find((t) => t.source === "Others")?.target_pct?.toString() || "",
      };

      setFormData(mapped);
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to load existing targets.",
        status: "error",
      });
    }
  };

  useEffect(() => {
    // fetchStateOptions();
    fetchFinancialYearOptions();
  }, []);

  useEffect(() => {
    fetchExistingTargets(formData.fy_id, formData.state_code);
  }, [formData.fy_id, formData.state_code]);

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

 const handleSubmit = async (e) => {
  e.preventDefault();
  if (isSubmitting) return;

  setIsSubmitting(true);

  const toNumber = (val) => (val === "" || val === null ? 0 : Number(val));

  const payload = {
    Wind: toNumber(formData.wind),
    Hydro: toNumber(formData.hydro),
    Distributed: toNumber(formData.distributed),
    Others: toNumber(formData.other),
  };

  try {
    // Checking if targets exist
    const { data: existingTargets } = await instance.get(
      `/form-targets/state/fy-${formData.fy_id}`
    );

    const method = existingTargets?.length ? "put" : "post";

    await instance[method](`/form-targets/state/fy-${formData.fy_id}`, payload);

    showToast({
      title: "Success",
      description: `Targets ${method === "put" ? "updated" : "saved"} successfully.`,
      status: "success",
    });
    fetchAllTargets();
  } catch (error) {
    showToast({
      title: "Error",
      description: error?.response?.data?.detail || "Failed to save targets.",
      status: "error",
    });
  } finally {
    setIsSubmitting(false);
  }
};


  return (
    <Box maxW="6xl" mx="auto" py={10} px={4}>
      <Box bg="white" p={8} borderRadius="xl" shadow="lg" borderWidth="1px">
        <Heading as="h1" size="xl" mb={2} color="teal.600" textAlign="center">
          RCO Targets Management
        </Heading>
        <Divider mb={8} />

        <form onSubmit={handleSubmit}>
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            {/* Financial Year */}
            <FormControl isRequired>
              <FormLabel>Financial Year</FormLabel>
              <Select
                name="fy_id"
                value={formData.fy_id}
                onChange={handleChange}
                placeholder="Select Financial Year"
                isDisabled={isSubmitting}
                bg={useColorModeValue("gray.50", "gray.600")}
              >
                {financialYearOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.fy_code} ({opt.start_date} to {opt.end_date})
                  </option>
                ))}
              </Select>
            </FormControl>

            {/* State */}
            {/* <FormControl isRequired>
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
            </FormControl> */}
          </SimpleGrid>

          {/* Source & Targets */}
          <Heading as="h3" size="md" mt={10} mb={4}>
            Source — Target Percentage
          </Heading>
          <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
            <FormControl isRequired>
              <FormLabel>Wind (%)</FormLabel>
              <Input
                name="wind"
                type="number"
                value={formData.wind}
                onChange={handleChange}
                placeholder="Enter Wind target %"
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Hydro (%)</FormLabel>
              <Input
                name="hydro"
                type="number"
                value={formData.hydro}
                onChange={handleChange}
                placeholder="Enter Hydro target %"
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Distributed (%)</FormLabel>
              <Input
                name="distributed"
                type="number"
                value={formData.distributed}
                onChange={handleChange}
                placeholder="Enter Distributed target %"
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Other (%)</FormLabel>
              <Input
                name="other"
                type="number"
                value={formData.other}
                onChange={handleChange}
                placeholder="Enter Other target %"
              />
            </FormControl>
          </SimpleGrid>

          <Box mt={8} textAlign="right">
            <Button
              type="submit"
              colorScheme="teal"
              isLoading={isSubmitting}
              minW="150px"
            >
              Save Targets
            </Button>
          </Box>
        </form>
      </Box>

      <Box mt={10}>
        <TableComponent
          name="All Targets Data"
          data={allTargets}
          isFilter
        />
      </Box>


    </Box>
  );
};

export default RCOTargetsForm;
