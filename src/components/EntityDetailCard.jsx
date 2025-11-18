// ...existing code...
import React from 'react'
import {
    Box,
    Stack,
    SimpleGrid,
    Text,
    Divider,
    Avatar,
    HStack,
    VStack,
    Badge,
    Tag,
    useColorModeValue,
} from "@chakra-ui/react"
import deloitte_theme from '../theme';
import { useSelector } from "react-redux";
import { useHeaderName, useStateName, useSectorName } from "../Hooks/useLookUp";

function EntityDetailCard() {
    const userDetails = useSelector(state => state.login);
    const getStateName = useStateName();
    const getSectorName = useSectorName();

    const cardBg = useColorModeValue("white", "gray.800");
    const labelColor = useColorModeValue("gray.600", "gray.300");
    const valueColor = useColorModeValue("gray.800", "gray.100");

    return (
        <Box
            bg={cardBg}
            borderRadius="12px"
            boxShadow="sm"
            borderWidth="1px"
            borderColor={useColorModeValue("gray.100", "gray.700")}
            p={{ base: 4, md: 6 }}
        >
            {/* Header */}
            <HStack spacing={6} align="top" mb={deloitte_theme.paddingX}>
                <Avatar
                    name={userDetails.full_name || userDetails.org_name || "User"}
                    bg="teal.500"
                    color="white"
                    size="lg"
                />
                <VStack align="start" spacing={0}>
                    <Text fontSize="lg" fontWeight="bold" color={deloitte_theme.textPrimary}>
                        👋 Welcome, {userDetails.full_name || 'User'}
                    </Text>
                    <Text fontSize="md" color="gray.500">
                        {useHeaderName() || 'Entity Dashboard'}
                    </Text>
                </VStack>

                {userDetails.sector_type && (
                    <Tag size="lg" colorScheme="none" textColor={deloitte_theme.textPrimary}>
                        {getSectorName(userDetails.sector_type)}
                    </Tag>
                )}
            </HStack>

            <Divider borderColor="gray.200" mb={4} />

            {/* Details Section */}
            <SimpleGrid columns={{ base: 1, md: 2 }} spacingY={3} spacingX={8}>
                <VStack align="start" spacing={0}>
                    <Text fontSize="sm" color={labelColor}>Username</Text>
                    <Text fontSize="md" fontWeight="600" color={valueColor}>
                        {userDetails.username || 'N/A'}
                    </Text>
                </VStack>

                <VStack align="start" spacing={0}>
                    <Text fontSize="sm" color={labelColor}>Entity Registration No</Text>
                    <Text fontSize="md" fontWeight="600" color={valueColor}>
                        {userDetails.entity_registration_number || 'N/A'}
                    </Text>
                </VStack>

                <VStack align="start" spacing={0}>
                    <Text fontSize="sm" color={labelColor}>Organisation</Text>
                    <Text fontSize="md" fontWeight="600" color={valueColor}>
                        {userDetails.org_name || 'N/A'}
                    </Text>
                </VStack>

                <VStack align="start" spacing={0}>
                    <Text fontSize="sm" color={labelColor}>State</Text>
                    <Text fontSize="md" fontWeight="600" color={valueColor}>
                        {getStateName(userDetails.state) || 'N/A'}
                    </Text>
                </VStack>

                <VStack align="start" spacing={0}>
                    <Text fontSize="sm" color={labelColor}>Address</Text>
                    <Text fontSize="md" fontWeight="600" color={valueColor}>
                        {userDetails.address || 'N/A'}
                    </Text>
                </VStack>

                <VStack align="start" spacing={0}>
                    <Text fontSize="sm" color={labelColor}>Entity Type</Text>
                    <Text fontSize="md" fontWeight="600" color={valueColor}>
                        {userDetails.entity_type || 'N/A'}
                    </Text>
                </VStack>
            </SimpleGrid>
        </Box>
    )
}

export default EntityDetailCard
// ...existing code...