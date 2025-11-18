import React from 'react'
import { Skeleton, Flex } from '@chakra-ui/react'
import deloitte_theme from '../theme'

function SkeletonComponent() {
    return (
        <Flex direction="column" gap={deloitte_theme.gap}>
            {Array(3)
                .fill(0)
                .map((_, idx) => (
                    <Skeleton key={idx} height="100px" width="400px" borderRadius="lg" />
                ))}
        </Flex>
    )
}

export default SkeletonComponent