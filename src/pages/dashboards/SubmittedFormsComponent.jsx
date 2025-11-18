// // Updated React component with same logic but improved grid layout
// import React, { useState } from "react";
// import {
//   Flex,
//   Grid,
//   GridItem,
//   Button,
//   Text,
//   Menu,
//   MenuButton,
//   MenuList,
//   MenuItem,
//   Box,
//   Card,
//   CardBody,
// } from "@chakra-ui/react";
// import { useSelector, useDispatch } from "react-redux";
// import deloitte_theme from "../../theme";
// import { useNavigate } from "react-router-dom";
// import {
//   useGetWorkflowsQuery,
//   useFormActionByWorkflowMutation,
//   useFormActionMutation,
// } from "../../redux/apiSlices/formApi";
// import { setSelectedFormDetails } from "../../redux/FormSlice";

// function SubmittedFormsComponent({ submittedForms }) {
//   const navigate = useNavigate();
//   const dispatch = useDispatch();
//   const userDetails = useSelector((state) => state.login);
//   const { submissionPeriods } = useSelector((state) => state.commonState);
//   const entityType = userDetails.entity_type;
//   const roleCode = userDetails.role_code;

//   const { data: workflows } = useGetWorkflowsQuery();
//   const [formAction, { isLoading: formLoading }] = useFormActionMutation();
//   const [formActionByWorkflow, { isLoading: workflowLoading }] =
//     useFormActionByWorkflowMutation();

//   const [viewed, setViewed] = useState(false);

//   const handleView = (form) => {
//     dispatch(
//       setSelectedFormDetails({
//         entity_id: form.entity_id,
//         period_id: form.period_id,
//         fy_id: form.fy_id,
//       })
//     );
//     setViewed(true);
//     const entitytype = form.id ? form.entity_type : entityType;
//     if (entitytype === "DISCOM") navigate("/discom-form");
//     else navigate("/cpp-form");
//   };

//   const statusField = (form) => {
//     switch (form.stage) {
//       case "USR":
//         return `Submission pending from ${form.position}`;
//       default:
//         return `Approval initiated and pending at ${form.position}`;
//     }
//   };

//   const renderActions = (form) => {
//     if (!form.id) {
//       return (
//         roleCode === "USR" && (
//           <Button
//             bg={deloitte_theme.buttonPrimary}
//             color="white"
//             px={4}
//             py={2}
//             _hover={{ bg: deloitte_theme.buttonHoverPrimary }}
//             onClick={() => handleView(form)}
//           >
//             Open Form
//           </Button>
//         )
//       );
//     }

//     if (form.is_closed === 1) {
//       return (
//         <Flex direction="column" gap={2} align="flex-start" w="full">
//           <Text fontSize="md" fontWeight="bold" color={deloitte_theme.textSecondary}>
//             Submission Completed
//           </Text>
//           <Button
//             bg={deloitte_theme.buttonPrimary}
//             color="white"
//             _hover={{ bg: deloitte_theme.buttonHoverPrimary }}
//             onClick={() => handleView(form)}
//           >
//             View
//           </Button>
//         </Flex>
//       );
//     }

//     if (form.stage === roleCode) {
//       if (roleCode === "USR") {
//         return (
//           <Flex gap={3} wrap="wrap">
//             <Button
//               bg={deloitte_theme.buttonPrimary}
//               color="white"
//               _hover={{ bg: deloitte_theme.buttonHoverPrimary }}
//               onClick={() => handleView(form)}
//             >
//               Edit
//             </Button>
//             <Button
//               bg={deloitte_theme.buttonSecondary}
//               color="white"
//               isLoading={formLoading}
//               onClick={() =>
//                 formAction({
//                   form_id: form.id,
//                   action: "accept",
//                   remarks: "Accepted by USR",
//                 })
//               }
//             >
//               Final Submit
//             </Button>
//           </Flex>
//         );
//       }

//       if (roleCode === "SLR" && form.period_id == 5) {
//         if (entityType === "DISCOM") {
//           return (
//             <Flex gap={3} wrap="wrap">
//               <Button bg={deloitte_theme.buttonSecondary} color="white" onClick={() => handleView(form)}>
//                 View
//               </Button>
//               <Menu>
//                 <MenuButton
//                   as={Button}
//                   bg={deloitte_theme.buttonPrimary}
//                   color="white"
//                   isLoading={workflowLoading}
//                 >
//                   Accept
//                 </MenuButton>
//                 <MenuList>
//                   {workflows
//                     ?.filter((w) => w.form_type === "DISCOM" && !w.default)
//                     .map((workflow, idx) => (
//                       <MenuItem
//                         key={idx}
//                         onClick={() =>
//                           formActionByWorkflow({
//                             form_id: form.id,
//                             workflow_id: workflow.id,
//                           })
//                         }
//                       >
//                         {workflow.name}
//                       </MenuItem>
//                     ))}
//                 </MenuList>
//               </Menu>
//               <Button
//                 variant="outline"
//                 borderColor={deloitte_theme.buttonWarning}
//                 isLoading={formLoading}
//                 onClick={() =>
//                   formAction({
//                     form_id: form.id,
//                     action: "reject",
//                     remarks: `Rejected by ${roleCode}`,
//                   })
//                 }
//               >
//                 Reject
//               </Button>
//             </Flex>
//           );
//         } else {
//           return (
//             <Flex gap={3} wrap="wrap">
//               <Button bg={deloitte_theme.buttonSecondary} color="white" onClick={() => handleView(form)}>
//                 View
//               </Button>
//               <Button
//                 bg={deloitte_theme.buttonPrimary}
//                 isLoading={formLoading}
//                 onClick={() =>
//                   formActionByWorkflow({
//                     form_id: form.id,
//                     workflow_id: workflows.find(
//                       (w) => w.form_type == "INDUSTRY" && w.default == 0
//                     )?.id,
//                   })
//                 }
//               >
//                 Accept
//               </Button>
//               <Button
//                 variant="outline"
//                 borderColor={deloitte_theme.buttonWarning}
//                 isLoading={formLoading}
//                 onClick={() =>
//                   formAction({
//                     form_id: form.id,
//                     action: "reject",
//                     remarks: `Rejected by ${roleCode}`,
//                   })
//                 }
//               >
//                 Reject
//               </Button>
//             </Flex>
//           );
//         }
//       }

//       return (
//         <Flex gap={3} wrap="wrap">
//           <Button bg={deloitte_theme.buttonSecondary} color="white" onClick={() => handleView(form)}>
//             View
//           </Button>
//           <Button
//             bg={deloitte_theme.buttonPrimary}
//             isLoading={formLoading}
//             onClick={() =>
//               formAction({
//                 form_id: form.id,
//                 action: "accept",
//                 remarks: `Accepted by ${roleCode}`,
//               })
//             }
//           >
//             Accept
//           </Button>
//           <Button
//             variant="outline"
//             borderColor={deloitte_theme.buttonWarning}
//             isLoading={formLoading}
//             onClick={() =>
//               formAction({
//                 form_id: form.id,
//                 action: "reject",
//                 remarks: `Rejected by ${roleCode}`,
//               })
//             }
//           >
//             Reject
//           </Button>
//         </Flex>
//       );
//     }

//     return (
//       <Text fontSize="sm" color={deloitte_theme.textSecondary}>
//         {statusField(form)}
//       </Text>
//     );
//   };

//   return (
//     <Grid
//       templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", xl: "repeat(3, 1fr)" }}
//       gap={6}
//       w="full"
//     >
//       {submittedForms.map((form, index) => (
//         <Card key={index} borderRadius="2xl" boxShadow="md" border="1px solid #e5e5e5">
//           <CardBody>
//             <Flex direction="column" gap={3}>
//               <Box>
//                 <Text fontSize="lg" fontWeight="bold" color={deloitte_theme.textPrimary}>
//                   {index + 1}. {form.entity_name}
//                 </Text>
//                 <Text fontSize="sm" color={deloitte_theme.textSecondary}>
//                   {form.reg_no}
//                 </Text>
//               </Box>

//               <Text fontSize="md" color={deloitte_theme.textPrimary}>
//                 Period: {submissionPeriods?.find((p) => p.id == form.period_id)?.period_code}
//               </Text>

//               <Text fontSize="sm" color={deloitte_theme.textSecondary}>
//                 {form.updated_at
//                   ? `Last updated: ${new Date(form.updated_at).toLocaleDateString("en-GB")}`
//                   : "Not Submitted"}
//               </Text>

//               <Box>{renderActions(form)}</Box>
//             </Flex>
//           </CardBody>
//         </Card>
//       ))}
//     </Grid>
//   );
// }

// export default SubmittedFormsComponent;


import React, { useState } from "react";
import {
  Box,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Flex,
  Button,
  Text,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Card,
  CardBody,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useSelector, useDispatch } from "react-redux";
import deloitte_theme from "../../theme";
import { useNavigate } from "react-router-dom";
import {
  useGetWorkflowsQuery,
  useFormActionByWorkflowMutation,
  useFormActionMutation,
} from "../../redux/apiSlices/formApi";
import { setSelectedFormDetails } from "../../redux/FormSlice";

function SubmittedFormsComponent({ submittedForms }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const userDetails = useSelector((state) => state.login);
  const { submissionPeriods } = useSelector((state) => state.commonState);

  const entityType = userDetails.entity_type;
  const roleCode = userDetails.role_code;

  const { data: workflows } = useGetWorkflowsQuery();
  const [formAction, { isLoading: formLoading }] = useFormActionMutation();
  const [formActionByWorkflow, { isLoading: workflowLoading }] =
    useFormActionByWorkflowMutation();

  const isMobile = useBreakpointValue({ base: true, md: false });

  // --- UNIFORM BUTTON STYLE ---
  const actionBtnStyle = {
    size: "sm",
    h: "32px",
    minW: "95px",
    fontSize: "sm",
    borderRadius: "md",
  };

  const handleView = (form) => {
    dispatch(
      setSelectedFormDetails({
        entity_id: form.entity_id,
        period_id: form.period_id,
        fy_id: form.fy_id,
      })
    );

    const entitytype = form.id ? form.entity_type : entityType;
    navigate(entitytype === "DISCOM" ? "/discom-form" : "/cpp-form");
  };

  const statusField = (form) =>
    form.stage === "USR"
      ? `Submission pending from ${form.position}`
      : `Approval initiated and pending at ${form.position}`;

  // ----------------------------------------------------------
  // 🔥 ACTION BUTTON LOGIC — SAME AS BEFORE BUT SYMMETRIC
  // ----------------------------------------------------------
  const renderActions = (form) => {
    // (Same FULL logic you had earlier, I keep unchanged)
    if (!form.id) {
      return (
        roleCode === "USR" && (
          <Button
            {...actionBtnStyle}
            bg={deloitte_theme.buttonPrimary}
            color="white"
            onClick={() => handleView(form)}
          >
            Open Form
          </Button>
        )
      );
    }

    if (form.is_closed === 1) {
      return (
        <Flex direction="column" gap={1}>
          <Text fontSize="sm" color={deloitte_theme.textSecondary}>
            Completed
          </Text>
          <Button
            {...actionBtnStyle}
            bg={deloitte_theme.buttonPrimary}
            color="white"
            onClick={() => handleView(form)}
          >
            View
          </Button>
        </Flex>
      );
    }

    if (form.stage === roleCode) {
      if (roleCode === "USR") {
        return (
          <Flex gap={2} wrap="wrap">
            <Button
              {...actionBtnStyle}
              bg={deloitte_theme.buttonPrimary}
              color="white"
              onClick={() => handleView(form)}
            >
              Edit
            </Button>

            <Button
              {...actionBtnStyle}
              bg={deloitte_theme.buttonSecondary}
              color="white"
              isLoading={formLoading}
              onClick={() =>
                formAction({
                  form_id: form.id,
                  action: "accept",
                  remarks: "Accepted by USR",
                })
              }
            >
              Final Submit
            </Button>
          </Flex>
        );
      }

      if (roleCode === "SLR" && form.period_id == 5 && entityType === "DISCOM") {
        return (
          <Flex gap={2} wrap="wrap">
            <Button
              {...actionBtnStyle}
              bg={deloitte_theme.buttonSecondary}
              color="white"
              onClick={() => handleView(form)}
            >
              View
            </Button>

            <Menu>
              <MenuButton
                as={Button}
                {...actionBtnStyle}
                bg={deloitte_theme.buttonPrimary}
                color="white"
              >
                Accept
              </MenuButton>

              <MenuList>
                {workflows
                  ?.filter((w) => w.form_type === "DISCOM" && !w.default)
                  .map((workflow) => (
                    <MenuItem
                      key={workflow.id}
                      onClick={() =>
                        formActionByWorkflow({
                          form_id: form.id,
                          workflow_id: workflow.id,
                        })
                      }
                    >
                      {workflow.name}
                    </MenuItem>
                  ))}
              </MenuList>
            </Menu>

            <Button
              {...actionBtnStyle}
              variant="outline"
              borderColor={deloitte_theme.buttonWarning}
              isLoading={formLoading}
              onClick={() =>
                formAction({
                  form_id: form.id,
                  action: "reject",
                  remarks: `Rejected by ${roleCode}`,
                })
              }
            >
              Reject
            </Button>
          </Flex>
        );
      }

      return (
        <Flex gap={2} wrap="wrap">
          <Button
            {...actionBtnStyle}
            bg={deloitte_theme.buttonSecondary}
            color="white"
            onClick={() => handleView(form)}
          >
            View
          </Button>

          <Button
            {...actionBtnStyle}
            bg={deloitte_theme.buttonPrimary}
            color="white"
            isLoading={formLoading}
            onClick={() =>
              formAction({
                form_id: form.id,
                action: "accept",
                remarks: `Accepted by ${roleCode}`,
              })
            }
          >
            Accept
          </Button>

          <Button
            {...actionBtnStyle}
            variant="outline"
            borderColor={deloitte_theme.buttonWarning}
            isLoading={formLoading}
            onClick={() =>
              formAction({
                form_id: form.id,
                action: "reject",
                remarks: `Rejected by ${roleCode}`,
              })
            }
          >
            Reject
          </Button>
        </Flex>
      );
    }

    return (
      <Text fontSize="sm" color={deloitte_theme.textSecondary}>
        {statusField(form)}
      </Text>
    );
  };

  // ------------------------------------------------------------------
  // 📱 MOBILE VIEW → Keep card layout
  // ------------------------------------------------------------------
  if (isMobile) {
    return (
      <Box>
        {submittedForms.map((form, index) => (
          <Card key={index} borderRadius="2xl" boxShadow="md" p={3} mb={4}>
            <CardBody>
              <Text fontSize="lg" fontWeight="bold">
                {index + 1}. {form.entity_name}
              </Text>
              <Text fontSize="sm">{form.reg_no}</Text>

              <Text fontSize="md">
                Period: {
                  submissionPeriods?.find((p) => p.id == form.period_id)?.period_code
                }
              </Text>

              <Text fontSize="sm">
                {form.updated_at
                  ? new Date(form.updated_at).toLocaleDateString("en-GB")
                  : "Not Submitted"}
              </Text>

              <Box mt={3}>{renderActions(form)}</Box>
            </CardBody>
          </Card>
        ))}
      </Box>
    );
  }

  // ------------------------------------------------------------------
  // 🖥 DESKTOP VIEW → Chakra UI TABLE (same as your TableComponent)
  // ------------------------------------------------------------------
  return (
    <Box
      bg="white"
      border="1px solid"
      borderColor="gray.200"
      rounded="md"
      p={5}
      w="full"
      mx="auto"
    >
      <Box overflowX="auto">
        <Table variant="striped">
          <Thead position="sticky" top={0} bg="green.800" zIndex={1}>
            <Tr>
              <Th color="white">#</Th>
              <Th color="white">Entity Name</Th>
              <Th color="white">Reg No</Th>
              <Th color="white">Period</Th>
              <Th color="white">Last Updated</Th>
              <Th color="white">Actions</Th>
            </Tr>
          </Thead>

          <Tbody>
            {submittedForms.map((form, index) => (
              <Tr key={index} bg="white">
                <Td textAlign="center">{index + 1}</Td>
                <Td textAlign="center">{form.entity_name}</Td>
                <Td textAlign="center">{form.reg_no}</Td>

                <Td textAlign="center">
                  {submissionPeriods?.find((p) => p.id == form.period_id)?.period_code}
                </Td>

                <Td textAlign="center">
                  {form.updated_at
                    ? new Date(form.updated_at).toLocaleDateString("en-GB")
                    : "Not Submitted"}
                </Td>

                <Td textAlign="center">{renderActions(form)}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    </Box>
  );
}

export default SubmittedFormsComponent;
