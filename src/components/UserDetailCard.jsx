import React from 'react'
import { Flex, Stack, Text, Divider } from '@chakra-ui/react'
import deloitte_theme from '../theme'

function UserDetailCard({ userDetails }) {
    return (
        <Stack
            p={deloitte_theme.paddingX}
            spacing={4}
            w="20vw"
            bg="white"
            shadow="md"
            borderRadius="md"
        >
            <Text fontSize="sm" color="gray.600">
                <strong>Full Name:</strong> {userDetails?.full_name || 'N/A'}
            </Text>

            <Text fontSize="sm" color="gray.600">
                <strong>Username:</strong> {userDetails?.username || 'N/A'}
            </Text>

            <Text fontSize="sm" color="gray.600">
                <strong>Mobile:</strong> {userDetails?.mobile || 'N/A'}
            </Text>

            <Text fontSize="sm" color="gray.600">
                <strong>Primary Email:</strong> {userDetails?.primary_email || 'N/A'}
            </Text>

            <Text fontSize="sm" color="gray.600">
                <strong>Secondary Email:</strong> {userDetails?.secondary_email || 'N/A'}
            </Text>
        </Stack>
    )
}

export default UserDetailCard
