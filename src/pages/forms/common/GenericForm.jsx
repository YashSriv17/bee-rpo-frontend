// ✅ Improvements:
// 1. Prefill runs only once using a ref to avoid overwriting user input
// 2. Next/Back navigation simplified, avoids unnecessary section copy
// 3. Optional chaining and default values added for safety
// 4. Minor readability fixes (early returns, destructuring)

import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from "react";
import {
  Box,
  useDisclosure,
  Button,
  Flex,
  Heading,
  Skeleton,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Stack,
  Text,
} from "@chakra-ui/react";
import { InfoIcon } from '@chakra-ui/icons'
import { ArrowBackIcon } from "@chakra-ui/icons";
import { useSelector } from "react-redux";
import TopInfoBlock from "./TopInfoBlock";
import SectionPanel from "./SectionPanel";
import FileUpload from "./FileUpload";
import SummaryTable from "../common/SummaryTable";
import ConfirmModal from "../../../components/ConfirmModal";
import StepIcon from "../../../components/stepIcon";
import {
  fetchSections,
  fetchFields,
  fetchFinancialYears,
  fetchPeriodsForFy,
  fetchFormData,
  uploadFiles,
} from "../utils/formApiHelpers";
import { resolveLogicFields } from "../utils/logicEvaluator";
import { showToast } from "../../../components/toastService";
import { useNavigate } from "react-router-dom";
import { useSubmitFormMutation } from "../../../redux/apiSlices/formApi";
import Annotation from "./Annotation";
import instance from "../../../api_instance";
import Loader  from "../../../components/Loader";  
export default function GenericForm({
  config,
  theme = {},
  summaryConfig = [],
  formContext = {},
  mode = "add",
  type,
}) {
  const { apiBase, title, postEvaluateHook, uploadMode = "single" } = config;
  const navigate = useNavigate();
  const { entity_id, fy_id, period_id } = useSelector((s) => s.formState);
  const { isOpen, onOpen, onClose } = useDisclosure()

  const [sections, setSections] = useState([]);
  const [formData, setFormData] = useState({});
  const [financialYears, setFinancialYears] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [allFiles, setAllFiles] = useState([]);
  const [uploadSections, setUploadSections] = useState([
    { id: Date.now(), files: [] },
  ]);
  const [uploadedPaths, setUploadedPaths] = useState([]);

  const prefilledRef = useRef(false);

  const {
    user_id,
    org_name,
    entity_registration_number,
    address,
    state,
    sector_type,
  } = formContext;

  // ------- Load sections and fields (once) -------
  useEffect(() => {
    let cancelled = false;
    async function loadMeta() {
      setLoading(true);
      try {
        const [titles, fields] = await Promise.all([
          fetchSections(apiBase),
          fetchFields(apiBase),
        ]);
        if (cancelled) return;

        const sectionMap = {};
        (titles || []).forEach((sec) => {
          sectionMap[sec.id] = {
            title: sec.title,
            fields: [],
            isCompleted: false,
          };
        });
        (fields || []).forEach((f) => {
          sectionMap[f.section_id]?.fields.push(f);
        });
        setSections(
          Object.values(sectionMap).map((section) => ({
            ...section,
            fields: (section.fields || []).sort(
              (a, b) => (a.serial || 0) - (b.serial || 0)
            ),
          }))
        );
      } catch (e) {
        console.error("Failed to load meta:", e);
      } finally {
        setLoading(false);
      }
    }
    loadMeta();
    return () => {
      cancelled = true;
    };
  }, [apiBase]);

  // ------- Financial years / periods -------
  useEffect(() => {
    fetchFinancialYears()
      .then((res) => setFinancialYears(res || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!fy_id) return;
    fetchPeriodsForFy(fy_id)
      .then((res) => setPeriods(res || []))
      .catch(() => {});
  }, [fy_id]);

  const fyLabel = useMemo(
    () => financialYears.find((f) => f.id === fy_id)?.fy_code || "",
    [financialYears, fy_id]
  );
  const periodLabel = useMemo(
    () => periods.find((p) => p.id === period_id)?.period_code || "",
    [periods, period_id]
  );

  // ------- Prefill saved data only once -------
  useEffect(() => {
    if (
      !entity_id ||
      !fy_id ||
      !period_id ||
      prefilledRef.current ||
      sections.length === 0
    )
      return;
    let cancelled = false;
    async function prefill() {
      setLoading(true);
      try {
        const res = await fetchFormData(entity_id, fy_id, period_id);
        if (cancelled) return;
        if (res?.length) {
          const prefilled = {};
          res.forEach((item) => {
            prefilled[item.acronym] = item.value;
          });
          setFormData(prefilled);
        } else {
          const blank = {};
          sections
            .flatMap((s) => s.fields)
            .forEach((f) => {
              if (f.type === "INPUT") blank[f.acronym] = "";
            });
          setFormData(blank);
        }
        prefilledRef.current = true;
      } catch (e) {
        console.warn("Could not fetch prefilled data:", e);
      } finally {
        setLoading(false);
      }
    }
    prefill();
    return () => {
      cancelled = true;
    };
  }, [entity_id, fy_id, period_id, sections]);

  const targetPrefillRef = useRef(false);

  useEffect(() => {
    if (!fy_id || !type || !state) return;
    if (!prefilledRef.current) return;
    if (targetPrefillRef.current) return;

    async function fetchTargets() {
      try {
        const res = await instance.get(`form-targets/state/fy-${fy_id}`);
        const data = res.data || [];

        setFormData((prev) => {
          const updated = { ...prev };

          if (type === "DISCOM") {
            updated["ZT1"] = data[0]?.target_pct ?? 0;
            updated["ZT2"] = data[1]?.target_pct ?? 0;
            updated["ZT3"] = data[2]?.target_pct ?? 0;
            updated["ZT4"] = data[3]?.target_pct ?? 0;

            updated["ZTT"] =
              (data[0]?.target_pct ?? 0) +
              (data[1]?.target_pct ?? 0) +
              (data[2]?.target_pct ?? 0) +
              (data[3]?.target_pct ?? 0);
          }

          if (type === "INDUSTRY") {
            
            updated["Z1"] = (data[0]?.target_pct ?? 0) +
              (data[1]?.target_pct ?? 0) +
              (data[2]?.target_pct ?? 0) +
              (data[3]?.target_pct ?? 0);
          }

          return updated;
        });

        targetPrefillRef.current = true;
      } catch (err) {
        showToast({
          title: "Error fetching Target percentage",
          status: "error",
        });
      }
    }

    fetchTargets();
  }, [fy_id, type, state, prefilledRef.current]);

  const allFields = useMemo(
    () => sections.flatMap((s) => s.fields || []),
    [sections]
  );
  const evaluatedData = useMemo(() => {
    try {
      return resolveLogicFields(allFields, { ...formData });
    } catch {
      return {};
    }
  }, [allFields, formData]);

  const inputFieldSet = useMemo(() => {
    const set = new Set();
    sections.forEach((sec) => {
      sec.fields.forEach((f) => {
        if (f.type === "INPUT") set.add(f.acronym);
      });
    });
    return set;
  }, [sections]);

  const postEvaluateResult = useMemo(() => {
    if (typeof postEvaluateHook === "function") {
      try {
        const res = postEvaluateHook(evaluatedData, formData);
        if (res?.finalEvaluatedData) return res;
      } catch {}
    }
    return { finalEvaluatedData: evaluatedData, logs: [] };
  }, [evaluatedData, formData, postEvaluateHook]);
  const finalEvaluatedDataForSubmit =
    postEvaluateResult.finalEvaluatedData || evaluatedData;

  // const handleInputChange = useCallback(
  //   (acronym, value) => {
  //     if (mode === "view") return;
  //     if (value === "") {
  //       setFormData((prev) => ({ ...prev, [acronym]: "" }));
  //       return;
  //     }
  //     const numericValue = Number(value);
  //     if (!isNaN(numericValue) && numericValue < 0) {
  //       console.warn("Negative values not allowed");
  //       return;
  //     }
  //     setFormData((prev) => ({ ...prev, [acronym]: numericValue }));
  //   },
  //   [mode]
  // );
  const handleInputChange = useCallback(
    (acronym, value) => {
      if (mode === "view") return;

      // Identify if field is INPUT type
      const field = allFields.find((f) => f.acronym === acronym);
      const isInputField = field?.type === "INPUT";

      // Empty value allowed
      if (value === "" || value === null) {
        setFormData((prev) => ({ ...prev, [acronym]: "" }));
        return;
      }

      const numericValue = Number(value);

      // Only INPUT fields cannot be negative
      if (isInputField && !isNaN(numericValue) && numericValue < 0) {
        showToast({
          title: "Negative values are not allowed",
          status: "warning",
        });
        return;
      }

      // Store safe numeric data
      setFormData((prev) => ({
        ...prev,
        [acronym]: isNaN(numericValue) ? 0 : numericValue,
      }));
    },
    [mode, allFields]
  );

  const handleSectionFilesChange = (idx, files) => {
    if (mode === "view") return;
    setUploadSections((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, files } : s))
    );
  };
  const gatherAllFilesToUpload = useCallback(
    () =>
      uploadMode === "multipleUploadSections"
        ? uploadSections.flatMap((s) => s.files || [])
        : allFiles || [],
    [uploadSections, allFiles, uploadMode]
  );
  const handleUploadAll = useCallback(async () => {
    if (mode === "view") return [];
    try {
      const uploaded = await uploadFiles(gatherAllFilesToUpload());
      setUploadedPaths(uploaded || []);
      return uploaded || [];
    } catch {
      return [];
    }
  }, [gatherAllFilesToUpload, mode]);

  const [submitForm, { isLoading: isSubmitting }] = useSubmitFormMutation();

  const validateForm = () =>
    sections
      .flatMap((s) => s.fields || [])
      .filter(
        (f) =>
          f.required &&
          (formData[f.acronym] === "" || formData[f.acronym] == null)
      )
      .map((f) => f.field_name || f.acronym);

  const handleSubmit = async () => {
    // Prevent submission in view-only mode
    if (mode === "view") return;

    // Validate required fields
    const missing = validateForm();
    if (missing.length) {
      showToast({
        title: "Missing Required Fields",
        description: missing.join(", "),
        status: "warning",
      });
      return;
    }

    try {
      // Handle uploads (if any)
      const uploaded = await handleUploadAll();

      // Prepare final payload
      const payload = allFields.map((f) => ({
        acronym: f.acronym,
        value: finalEvaluatedDataForSubmit[f.acronym] || 0,
        entity_id,
        fy_id,
        period_id,
        user_id,
        uploads: uploaded || [],
      }));

      // 🔥 Use RTK Query mutation (handles success/error internally)
      await submitForm({ payload, type }).unwrap();
      navigate(-1);
      // ✅ No need for manual success toast — handled by RTK Query already
    } catch (error) {
      console.error("Form submission failed:", error);
      // ❌ Error toast already handled by RTK Query
    } finally {
      setIsModalOpen(false);
    }
  };

  const handleNext = useCallback(() => {
    setSections((prev) => {
      const updated = [...prev];
      if (updated[activeTab]) updated[activeTab].isCompleted = true;
      return updated;
    });
    setActiveTab((prev) => Math.min(prev + 1, sections.length - 1));
  }, [activeTab, sections.length]);

  const getGroupedFields = (fields) =>
    (fields || []).reduce((acc, f) => {
      const group = f.sub_section || "Fill These Information";
      if (!acc[group]) acc[group] = [];
      acc[group].push(f);
      return acc;
    }, {});

  return (
    <>
    {(!sections.length || !prefilledRef.current) && <Loader/>}

      <Box maxW="94vw" mx="auto" my={6} px={{ base: 2, md: 4 }} pb={6}>
        <Flex
          align="center"
          justify="space-between"
          p={theme.paddingY}
          bg="white"
        >
          <Button
            leftIcon={<ArrowBackIcon />}
            aria-label="Back"
            variant="ghost"
            onClick={() => window.history.back()}
          >
            Back
          </Button>
          
          <Button leftIcon={<InfoIcon />} onClick={onOpen}>
            Annotations
          </Button>
        </Flex>
        <Flex
          align="center"
          justify="space-between"
          p={theme.paddingY}
          bg="white"
          >
         <Heading
            size="md"
            textAlign="center"
            flex={1}
            sx={{ fontSize : "30px" }}
            color={theme.textPrimary || "gray.700"}
          >
            {title || "Generic Form"}{" "}
            {mode === "view" && (
              <Text as="span" fontSize="sm" color="gray.500">
                (View Mode)
              </Text>
            )}
          </Heading>
        </Flex>

        <TopInfoBlock
          org_name={org_name}
          entity_registration_number={entity_registration_number}
          sector_type={sector_type}
          address={address}
          state={state}
          fyLabel={fyLabel}
          periodLabel={periodLabel}
        />

        {loading ? (
          <Skeleton height="300px" borderRadius="xl" />
        ) : (
          <Tabs
            index={activeTab}
            onChange={setActiveTab}
            isLazy
            variant="enclosed-colored"
            width="100%"
          >
            <TabList>
              {sections.map((sec, i) => (
                <Tab
                  key={sec.title}
                  fontSize="md"
                  py={3}
                  px={6}
                  fontWeight="bold"
                  borderTopRadius="lg"
                  bg="gray.100"
                  _selected={{
                    color: "white",
                    bg: "green.600",
                    boxShadow: "md",
                  }}
                >
                  <StepIcon
                    isCompleted={activeTab > i || sec.isCompleted}
                    height="1.5rem"
                    width="2rem"
                  />{" "}
                  {sec.title}
                </Tab>
              ))}
            </TabList>
            <Box
              bg="white"
              borderBottomRadius="lg"
              borderWidth="1px"
              borderColor="gray.200"
              shadow="md"
            >
              <TabPanels>
                {sections.map((section, index) => (
                  <TabPanel key={section.title} p={0}>
                    <Box
                      maxH={index !== 2 ? "60vh" : "none"}
                      overflowY={index !== 2 ? "auto" : "visible"}
                    >
                      <Stack spacing={6} p={1}>
                        {index === 2 ? (
                          <Box p={{ base: 2, md: 4 }}>
                            <SummaryTable
                              summaryConfig={summaryConfig}
                              formData={formData}
                              evaluatedData={evaluatedData}
                              handleInputChange={handleInputChange}
                              State={state}
                              type={sector_type}
                              targetFy={fy_id}
                              readOnly={mode === "view"}
                            />
                          </Box>
                        ) : (
                          <>
                            <SectionPanel
                              groupedFields={getGroupedFields(section.fields)}
                              formData={formData}
                              evaluatedData={evaluatedData}
                              handleInputChange={handleInputChange}
                              deloitte_theme={theme}
                              readOnly={mode === "view"}
                            />
                            <Box
                              bg="white"
                              p={{ base: 4, md: 5 }}
                              borderRadius="xl"
                            >
                              <Heading
                                fontSize="lg"
                                mb={4}
                                color="gray.700"
                                borderBottomWidth="1px"
                                pb={2}
                              >
                                Attachments
                              </Heading>
                              {uploadMode === "multipleUploadSections" ? (
                                uploadSections.map((s, idx) => (
                                  <Box key={s.id} mb={4}>
                                    <FileUpload
                                      files={s.files || []}
                                      setFiles={(files) =>
                                        handleSectionFilesChange(idx, files)
                                      }
                                      disabled={mode === "view"}
                                    />
                                  </Box>
                                ))
                              ) : (
                                <FileUpload
                                  files={allFiles}
                                  setFiles={setAllFiles}
                                  disabled={mode === "view"}
                                />
                              )}{" "}
                              {uploadedPaths.length > 0 && (
                                <Box mt={3}>
                                  <Flex gap={3} wrap="wrap">
                                    {uploadedPaths.map((p, i) => (
                                      <Box
                                        key={i}
                                        w="200px"
                                        h="150px"
                                        border="1px solid"
                                        borderColor="gray.200"
                                        borderRadius="md"
                                        overflow="hidden"
                                        bg="gray.50"
                                        p={2}
                                      >
                                        <a
                                          href={p}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                          }}
                                        >
                                          <Text
                                            fontSize="sm"
                                            mb={1}
                                            isTruncated
                                          >
                                            {p.split("/").pop()}
                                          </Text>
                                        </a>
                                      </Box>
                                    ))}
                                  </Flex>
                                </Box>
                              )}
                            </Box>
                          </>
                        )}
                      </Stack>
                    </Box>
                  </TabPanel>
                ))}
              </TabPanels>
              {mode === "add" && (
                <Flex
                  justify="space-between"
                  p={4}
                  borderTopWidth="1px"
                  borderColor="gray.200"
                >
                  <Button
                    onClick={() =>
                      setActiveTab((prev) => Math.max(0, prev - 1))
                    }
                    isDisabled={activeTab === 0}
                  >
                    Back
                  </Button>
                  {activeTab === sections.length - 1 ? (
                    <Button
                      colorScheme="green"
                      onClick={() => setIsModalOpen(true)}
                    >
                      Submit
                    </Button>
                  ) : (
                    <Button colorScheme="green" onClick={handleNext}>
                      Next
                    </Button>
                  )}
                </Flex>
              )}
            </Box>
          </Tabs>
        )}
      </Box>
      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleSubmit}
        title="Are you sure you want to submit?"
        isLoading={isSubmitting}
      />
      <Annotation type={type} isOpen={isOpen} onClose={onClose} />
    </>
  );
}
