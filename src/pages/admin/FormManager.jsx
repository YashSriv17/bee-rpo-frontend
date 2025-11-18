import React, { useEffect, useMemo, useState } from 'react'
import SubmittedFormsComponent from '../dashboards/SubmittedFormsComponent';
import { useFormActionMutation, useSubmittedFormsQuery } from '../../redux/apiSlices/formApi';
import {
    Box,
    Button,
    Flex,
    Heading,
    Menu,
    MenuButton,
    MenuItem,
    MenuList,
    Select,
} from '@chakra-ui/react';
import { FaFilter } from "react-icons/fa"
import deloitte_theme from '../../theme';
import { useDispatch, useSelector } from 'react-redux';
import DashboardCharts from './DashboardCharts';
import { setSubmittedFormDetails } from '../../redux/FormSlice';

function FormManager() {
    const dispatch = useDispatch();
    const { data: submittedForms = [] } = useSubmittedFormsQuery();
    const [formAction] = useFormActionMutation();

    const userDetails = useSelector(state => state.login);
    const { states, financialYears } = useSelector(state => state.commonState);
    const [stateFilter, setStateFilter] = useState("all");
    const [entityTypeFilter, setEntityTypeFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [fyFilter, setFyFilter] = useState("all");

    const availableStates = useMemo(() => {
        const stateSet = new Set(submittedForms.map(form => form.state_code));
        const filteredStates = states.filter(state => stateSet.has(state.state_code));
        return filteredStates;
    }, [states]);

    const filteredList = submittedForms.filter(form => {
        if (entityTypeFilter !== "all" && form.entity_type !== entityTypeFilter)
            return false;
        if (stateFilter !== "all" && form.state_code !== stateFilter)
            return false;
        if (statusFilter !== "all" && form.is_closed != statusFilter)
            return false;
        if (fyFilter !== "all" && form.fy_id != fyFilter)
            return false;
        return true;
    })

    useEffect(() => {
        if (submittedForms.length > 0) {
            const forms = submittedForms.filter(form => form.is_closed == "0" && form.stage == userDetails?.role_code)
            dispatch(setSubmittedFormDetails(forms));
        }
    }, [userDetails?.role_code, submittedForms])

    return (
        <Flex direction="column" gap={deloitte_theme.gap}>
            {/* Heading section */}
            <Flex justifyContent="space-between" alignItems="center">
                <Heading size="md" color={deloitte_theme.textPrimary}>
                    Dashboard
                </Heading>

                <Menu>
                    <MenuButton
                        as={Button}
                        leftIcon={<FaFilter />}
                        border="1px"
                        borderColor={deloitte_theme.secondary}
                        color={deloitte_theme.black}
                        bg="transparent"
                        _hover={{ bg: deloitte_theme.secondary }}
                        _active={{ bg: deloitte_theme.secondary }}
                        borderRadius="md"
                        boxShadow="md"
                        fontSize="sm"
                    >
                        Filters
                    </MenuButton>
                    <MenuList bg={deloitte_theme.primary}>
                        {/* Entity Type Filter */}
                        <MenuItem bg="transparent" _hover={{ bg: "transparent" }}>
                            <Box w="full">
                                <Heading size="sm" mb={2} color={deloitte_theme.textSecondary}>
                                    Entity Type
                                </Heading>
                                <Flex gap={2} wrap="wrap">
                                    {[
                                        { label: "DISCOM", value: "DISCOM" },
                                        { label: "OA/CPP", value: "INDUSTRY" },
                                        { label: "Non Obligated", value: "NOBE" },
                                    ].map((opt) => (
                                        <Button
                                            key={opt.value}
                                            size="sm"
                                            border="1px"
                                            borderColor={deloitte_theme.secondary}
                                            bg={
                                                entityTypeFilter === opt.value
                                                    ? deloitte_theme.secondary // active
                                                    : "transparent" // inactive
                                            }
                                            color={deloitte_theme.black}
                                            _hover={{ bg: deloitte_theme.secondary }}
                                            onClick={() =>
                                                setEntityTypeFilter(
                                                    entityTypeFilter === opt.value ? "all" : opt.value
                                                )
                                            }
                                        >
                                            {opt.label}
                                        </Button>
                                    ))}
                                </Flex>
                            </Box>
                        </MenuItem>
                        {/* State Filter */}
                        <Box w="full" px={deloitte_theme.paddingX}>
                            <Heading size="sm" mb={2} color={deloitte_theme.textSecondary}>
                                State
                            </Heading>
                            <Flex gap={2} wrap="wrap">
                                <Select
                                    name="state_code"
                                    value={stateFilter}
                                    onMouseDown={(e) => e.stopPropagation()} // prevent Menu from closing
                                    onChange={(e) =>
                                        setStateFilter(e.target.value || "all")
                                    }
                                    placeholder="Select State"
                                    borderColor={deloitte_theme.secondary}
                                    color={deloitte_theme.black}
                                >
                                    <option value="all">All</option>
                                    {availableStates.map((opt) => (
                                        <option key={opt.state_code} value={opt.state_code}>
                                            {opt.state_name} ({opt.state_code})
                                        </option>
                                    ))}
                                </Select>
                            </Flex>
                        </Box>
                        {/* Status Filter */}
                        <MenuItem bg="transparent" _hover={{ bg: "transparent" }}>
                            <Box w="full">
                                <Heading size="sm" mb={2} color={deloitte_theme.textSecondary}>
                                    Status
                                </Heading>
                                <Flex gap={2} wrap="wrap">
                                    {[
                                        { label: "Pending", value: "0" },
                                        { label: "Closed", value: "1" },
                                    ].map((opt) => (
                                        <Button
                                            key={opt.value}
                                            size="sm"
                                            border="1px"
                                            borderColor={deloitte_theme.secondary}
                                            bg={
                                                statusFilter === opt.value
                                                    ? deloitte_theme.secondary // active
                                                    : "transparent" // inactive
                                            }
                                            color={deloitte_theme.black}
                                            _hover={{ bg: deloitte_theme.secondary }}
                                            onClick={() =>
                                                setStatusFilter(
                                                    statusFilter === opt.value ? "all" : opt.value
                                                )
                                            }
                                        >
                                            {opt.label}
                                        </Button>
                                    ))}
                                </Flex>
                            </Box>
                        </MenuItem>
                        {/* FY Filter */}
                        <MenuItem bg="transparent" _hover={{ bg: "transparent" }}>
                            <Box w="full">
                                <Heading size="sm" mb={2} color={deloitte_theme.textSecondary}>
                                    Financial Year
                                </Heading>
                                <Flex gap={2} wrap="wrap">
                                    {financialYears.map((opt) => (
                                        <Button
                                            key={opt.id}
                                            size="sm"
                                            border="1px"
                                            borderColor={deloitte_theme.secondary}
                                            bg={
                                                fyFilter === opt.id
                                                    ? deloitte_theme.secondary // active
                                                    : "transparent" // inactive
                                            }
                                            color={deloitte_theme.black}
                                            _hover={{ bg: deloitte_theme.secondary }}
                                            onClick={() =>
                                                setFyFilter(
                                                    fyFilter === opt.id ? "all" : opt.id
                                                )
                                            }
                                        >
                                            {opt.fy_code}
                                        </Button>
                                    ))}
                                </Flex>
                            </Box>
                        </MenuItem>
                    </MenuList>
                </Menu>
            </Flex>

            <Flex direction='column' h='63vh' gap={deloitte_theme.gap} overflowY="auto" >
                {/* Charts Section */}
                <DashboardCharts data={submittedForms} states={states} />
                {/* Body section */}
                <SubmittedFormsComponent submittedForms={filteredList} formAction={formAction} />
            </Flex>
        </Flex>
    )
}

export default FormManager