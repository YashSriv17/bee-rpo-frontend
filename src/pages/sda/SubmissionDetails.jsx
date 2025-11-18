import { useState } from "react";
import {
    Flex,
    Wrap,
    WrapItem,
    Button,
    Text,
} from "@chakra-ui/react";
import deloitte_theme from "../../theme";
import { useSelector } from "react-redux";
import SubmittedFormsComponent from "../dashboards/SubmittedFormsComponent";

function SubmissionDetails({mappedSubmittedForms}) {
    const { financialYears } = useSelector((state) => state.commonState)
    const [selectedFY, setSelectedFY] = useState(1);

    return (
        <Flex
            direction="column"
            gap={5}
            px={deloitte_theme.paddingX}
            py={deloitte_theme.paddingY}
        >
            {/* Forms ection */}
            <Flex direction="column" gap={4}>
                {/* Section Header : Contains - FY selector and "Open Form" button */}
                <Flex gap={deloitte_theme.gap}>
                    <Text fontSize="md" fontWeight="bold" color={deloitte_theme.textPrimary} mb={2}>
                        Financial Year :
                    </Text>

                    <Wrap spacing={3}>
                        {financialYears.map((fy) => (
                            <WrapItem key={fy.id}>
                                <Button
                                    size="sm"
                                    variant={selectedFY === fy.id ? "solid" : "outline"}
                                    backgroundColor={selectedFY === fy.id ? deloitte_theme.buttonPrimary : "white"}
                                    color={selectedFY === fy.id ? "black" : "gray.700"}
                                    borderColor="gray.300"
                                    _hover={{ backgroundColor: deloitte_theme.buttonHoverPrimary }}
                                    onClick={() => setSelectedFY(fy.id)}
                                >
                                    {fy.fy_code}
                                </Button>
                            </WrapItem>
                        ))}
                    </Wrap>
                </Flex>

                {/* List of Submitted forms */}
                <SubmittedFormsComponent submittedForms={mappedSubmittedForms} />
            </Flex>
        </Flex >
    )
}

export default SubmissionDetails