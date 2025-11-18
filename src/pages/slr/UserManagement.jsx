import { useState } from 'react';
import { Heading, Button, Flex, Box, Stack, Text, FormControl, FormLabel, Select, Divider } from '@chakra-ui/react';
import deloitte_theme from '../../theme';
import { useSelector } from 'react-redux';
import { useGetEnergyManagersQuery, useGetListedFirmsQuery, useGetRegisteredFirmsQuery, useRegisterFirmMutation } from '../../redux/apiSlices/entityDashboardApi';
import UserDetailCard from '../../components/UserDetailCard';
import { useFY, useHeaderName } from '../../Hooks/useLookUp';
import AddUserForm from '../dashboards/AddUserForm';
import SkeletonComponent from '../../components/SkeletonComponent';
import TableComponent from '../../components/TableComponent';

function UserManagement() {
    const userDetails = useSelector(state => state.login);
    const { data: energyManagers = [], isLoading: energyManagersLoading } = useGetEnergyManagersQuery(userDetails.entity_id);
    const [showAddUserModal, setShowAddUserModal] = useState(false);

    const { data: registeredFirm = [] } = useGetRegisteredFirmsQuery(userDetails.entity_id);
    const { data: firmData = [] } = useGetListedFirmsQuery();

    const { financialYears } = useSelector((state) => state.commonState);
    const [selectedFY, setSelectedFY] = useState('');

    const [selectedFirm, setSelectedFirm] = useState('');
    const [registerFirm, { isLoading: registering }] = useRegisterFirmMutation();

    const getFYname = useFY()

    return (
        <Flex direction="column" alignItems="center" gap={deloitte_theme.gap}>
            {/* Section for User Details */}
            <Flex w="full" direction="row" justifyContent="space-between" gap={deloitte_theme.gap}>
                <Stack spacing={deloitte_theme.gap}>
                    <Heading as="h2"
                        fontSize="lg"
                        color={deloitte_theme.textPrimary}
                        py={deloitte_theme.paddingY}
                    >
                        User Details
                    </Heading>
                    <Divider borderColor="gray.400" />
                    <UserDetailCard userDetails={energyManagers.filter(user => user.id === userDetails.user_id)[0]} />
                </Stack>
                <Stack spacing={deloitte_theme.gap}>
                    <Flex
                        alignItems="center"
                        justifyContent="space-between"
                        w="100%"
                    >
                        <Heading
                            as="h2"
                            fontSize="lg"
                            color={deloitte_theme.textPrimary}
                            py={deloitte_theme.paddingY}
                        >
                            {useHeaderName(true)}s Details
                        </Heading>

                        {userDetails.role_code === "SLR" && (
                            <Button
                                fontWeight="semibold"
                                bg={deloitte_theme.buttonPrimary}
                                color="white"
                                px={deloitte_theme.paddingX}
                                py={deloitte_theme.paddingY}
                                _hover={{ bg: deloitte_theme.buttonHoverPrimary }}
                                onClick={() => setShowAddUserModal(true)}
                            >
                                Add Energy Manager
                            </Button>
                        )}
                    </Flex>

                    <Divider borderColor="gray.400" />

                    {/* List of existing sub-ordinates */}
                    <Box w="50vw"
                        overflowX="auto"
                        pb={deloitte_theme.paddingY}
                    >
                        <Flex
                            minW="max-content"
                            gap={deloitte_theme.gap}
                        >
                            {
                                energyManagersLoading ?
                                    <SkeletonComponent />
                                    :
                                    energyManagers.filter(user => user.id !== userDetails.user_id).length === 0 ? (
                                        <Text fontSize="md" color={deloitte_theme.textSecondary}>
                                            No {userDetails.role_code == "SLR" ? "Energy Managers" : "Plant Heads"} found.
                                        </Text>
                                    ) : energyManagers.filter(user => user.id != userDetails.user_id).map(user => (
                                        <UserDetailCard key={user.id} userDetails={user} />
                                    ))
                            }
                        </Flex>
                    </Box>
                </Stack>
            </Flex>

            {/* Section for Empanelled Energy Auditing Firm Registration */}
            {
                userDetails.role_code == "SLR" &&
                <Flex
                    direction="column"
                    w="full"
                    gap={deloitte_theme.gap}
                >
                    <Heading
                        as="h2"
                        fontSize="lg"
                        color={deloitte_theme.textPrimary}
                    >
                        Empanelled Energy Auditing Firm Details
                    </Heading>

                    <Divider borderColor="gray.400" />

                    <Flex
                        w="full"
                        alignItems="center"
                        justifyContent="space-between"
                        gap={deloitte_theme.gap}
                    >
                        <TableComponent
                            name="List of Registered Empanelled Auditing Firms"
                            data={registeredFirm.map(x => ({ ...x, fy: getFYname(x.fy || x.fy_id) }))}
                        />
                        <Flex
                            w="40%"
                            direction="column"
                            gap={deloitte_theme.gap}
                            p={deloitte_theme.paddingX}
                            bg="white"
                            border="1px solid"
                            borderColor={deloitte_theme.bordercolor}
                            rounded="md"
                        >
                            <FormControl w="fit-content" isRequired>
                                <FormLabel fontSize="lg" fontWeight="semibold" color={deloitte_theme.textPrimary}>
                                    Financial Year
                                </FormLabel>
                                <Select
                                    w="fit-content"
                                    maxW="200px"
                                    bg="white"
                                    borderColor="gray.300"
                                    _hover={{ borderColor: "gray.400" }}
                                    size="sm"
                                    borderRadius="md"
                                    value={selectedFY}
                                    onChange={(e) => setSelectedFY(e.target.value)}
                                    placeholder="Select FY"
                                >
                                    {
                                        financialYears.map((fy) => (
                                            <option key={fy.id} value={fy.id}>
                                                {fy.fy_code}
                                            </option>
                                        ))
                                    }
                                </Select>
                            </FormControl>
                            <FormControl isRequired>
                                <FormLabel fontSize="lg" fontWeight="medium">Empanelled Energy Auditing Firms</FormLabel>
                                <Select
                                    size="sm"
                                    value={selectedFirm}
                                    onChange={(e) => setSelectedFirm(e.target.value)}
                                    bg="white"
                                    borderColor="gray.300"
                                    _hover={{ borderColor: "gray.400" }}
                                    borderRadius="md"
                                >
                                    <option value="">Select Empanelled Energy Auditing Firm</option>
                                    {firmData.map((firm) => (
                                        <option key={firm.firm_id} value={firm.firm_id}>
                                            {firm.firm_name}
                                        </option>
                                    ))}
                                </Select>
                            </FormControl>
                            <Button
                                width="100%"
                                onClick={() => registerFirm({ entity_id: userDetails.entity_id, firm_id: selectedFirm, fy_id: selectedFY })}
                                backgroundColor={deloitte_theme.buttonPrimary}
                                color="black"
                                _hover={{ backgroundColor: deloitte_theme.buttonHoverPrimary }}
                                isLoading={registering}
                                isDisabled={!selectedFirm || registering}
                            >
                                Submit
                            </Button>
                        </Flex>
                    </Flex>
                </Flex>
            }

            <AddUserForm isOpen={showAddUserModal} onClose={() => setShowAddUserModal(false)} />
        </Flex>
    )
}

export default UserManagement