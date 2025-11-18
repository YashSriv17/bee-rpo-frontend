import { useState } from 'react';
import {
    Stack,
    Flex,
    Button,
    Heading,
    Text,
    Select
} from "@chakra-ui/react";
import deloitte_theme from '../../theme'
import { useSelector } from 'react-redux'
import {
    useGetFirmEntitiesQuery,
    useGetFirmAuditorsQuery,
    useMapEntityAuditorMutation,
    useApproveAuditorMutation,
    useRejectAuditorMutation
} from '../../redux/apiSlices/firmDashboardApi';
import SkeletonComponent from '../../components/SkeletonComponent';

function Management() {
    const userDetails = useSelector((state) => state.login);
    const { data: entities = [], isLoading: isEntitiesLoading } = useGetFirmEntitiesQuery(userDetails.username);
    const { data: auditors = [], isLoading: isAuditorsLoading } = useGetFirmAuditorsQuery(userDetails.username);
    const [mapEntityAuditor, { isLoading: mapping }] = useMapEntityAuditorMutation();
    const [selectedAuditor, setSelectedAuditor] = useState('');

    const [approveAuditor, { isLoading: approving }] = useApproveAuditorMutation();
    const [rejectAuditor, { isLoading: rejecting }] = useRejectAuditorMutation();

    return (
        <Flex
            direction="column"
            gap={deloitte_theme.gap}
            px={deloitte_theme.paddingX}
            py={deloitte_theme.paddingY}
        >
            {/* Entities Mapping Section */}
            <Flex w="full" direction="column" gap={deloitte_theme.gap}>
                <Heading as="h2" fontSize="xl">
                    List of Entities Mapped to You:
                </Heading>
                {isEntitiesLoading && <SkeletonComponent />}
                <Flex w="90%" direction="column" p={deloitte_theme.paddingX} shadow="md">
                    {entities.length > 0 ? (
                        entities.map((entity, index) => (
                            <Flex bg={index % 2 ? "white" : "gray.100"} gap={deloitte_theme.gap} justifyContent="space-between" p={deloitte_theme.paddingX} >
                                <Text key={index} fontSize="lg" fontWeight="bold" color={deloitte_theme.textPrimary}>
                                    {index + 1}. {entity.entity_name}
                                </Text>
                                {
                                    entity.auditor_name ?
                                        (
                                            <Text ml={2} fontSize="md" fontWeight="semibold" color="green.500">
                                                Mapped to: {entity.auditor_name}
                                            </Text>
                                        ) :
                                        // Entity Auditor Mapping section
                                        (
                                            <Flex gap={deloitte_theme.gap}>
                                                <Select
                                                    size="md"
                                                    value={selectedAuditor}
                                                    onChange={(e) => setSelectedAuditor(e.target.value)}
                                                    bg="white"
                                                    borderColor="gray.300"
                                                    _hover={{ borderColor: "gray.400" }}
                                                    borderRadius="md"
                                                >
                                                    <option value="">Select Accredited Energy Auditor</option>
                                                    {auditors
                                                        .filter(auditor => auditor.status === true)
                                                        .map((auditor) => (
                                                            <option key={auditor.id} value={auditor.id}>
                                                                {auditor.aea_id} - {auditor.full_name}
                                                            </option>
                                                        ))}
                                                </Select>
                                                <Button
                                                    onClick={() => mapEntityAuditor({
                                                        firm_name: userDetails.username,
                                                        auditor_id: selectedAuditor,
                                                        entity_id: entity.entity_id
                                                    })}
                                                    backgroundColor={deloitte_theme.buttonPrimary}
                                                    color="black"
                                                    _hover={{ backgroundColor: deloitte_theme.buttonHoverPrimary }}
                                                    isLoading={mapping}
                                                    isDisabled={!selectedAuditor}
                                                >
                                                    Submit
                                                </Button>
                                            </Flex>
                                        )
                                }
                            </Flex>
                        ))
                    ) : (
                        <Text fontSize="md" fontWeight="semibold" color={deloitte_theme.textSecondary}>
                            No Entities Mapped
                        </Text>
                    )}
                </Flex>
            </Flex>

            {/* Auditors List */}
            <Flex w="full" direction="column" gap={deloitte_theme.gap}>
                <Heading as="h2" fontSize="xl">
                    List of Empaneled Energy Auditors You are mapped with:
                </Heading>
                {isAuditorsLoading && <SkeletonComponent />}
                <Flex w="90%" direction="column" p={deloitte_theme.paddingX} shadow="md">
                    {auditors.length > 0 ? (
                        auditors
                            .map((auditor, index) => (
                                <Flex bg={auditor.status ? deloitte_theme.primary : "white"} gap={deloitte_theme.gap} justifyContent="space-between" p={deloitte_theme.paddingX} >
                                    <Flex gap={deloitte_theme.gap} alignItems="center">
                                        <Text key={index} fontSize="md" fontWeight="semibold" color={deloitte_theme.textSecondary}>
                                            {index + 1}.
                                        </Text>
                                        <Text fontSize="lg" fontWeight="bold" color={deloitte_theme.textPrimary}>{auditor.aea_id} - {auditor.full_name}</Text>
                                    </Flex>
                                    {auditor.status ?
                                        <Button bg={deloitte_theme.buttonPrimary}>Approved</Button>
                                        :
                                        <Flex gap={2}>
                                            <Button
                                                onClick={() =>
                                                    approveAuditor({
                                                        auditor_id: auditor.aea_id,
                                                        firm_name: userDetails.username,
                                                        user_id: userDetails.user_id
                                                    })}
                                                border={"1px solid"}
                                                borderColor={deloitte_theme.buttonPrimary}
                                                color="black"
                                                _hover={{ backgroundColor: deloitte_theme.buttonHoverPrimary }}
                                                isLoading={approving}
                                            >
                                                Approve
                                            </Button>
                                            <Button
                                                variant="outline"
                                                border="1px solid"
                                                borderColor={deloitte_theme.buttonWarning}
                                                onClick={() =>
                                                    rejectAuditor({
                                                        auditor_id: auditor.aea_id,
                                                        firm_name: userDetails.username,
                                                        user_id: userDetails.user_id
                                                    })
                                                }
                                            >
                                                Reject
                                            </Button>
                                        </Flex>
                                    }
                                </Flex>
                            ))
                    ) : (
                        <Text fontSize="lg" fontWeight="bold" color={deloitte_theme.textPrimary}>
                            No Auditor Mapped
                        </Text>
                    )}
                </Flex>
            </Flex>

        </Flex>
    )
}

export default Management