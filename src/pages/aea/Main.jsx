import { useState, useEffect, lazy, Suspense } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Sidebar from '../../components/Sidebar';
import { Box, Flex } from '@chakra-ui/react';
import deloitte_theme from '../../theme';
import SkeletonComponent from '../../components/SkeletonComponent';
import ChangePasswordModal from '../../components/ChangePasswordModal';

import { useSubmittedFormsQuery } from '../../redux/apiSlices/formApi';
import { useGetAeaEntitiesQuery } from '../../redux/apiSlices/aeaDashboardApi';
import { setSubmittedFormDetails } from '../../redux/FormSlice';

import { MdDashboardCustomize } from "react-icons/md";
import { IoDocumentTextOutline } from "react-icons/io5";

const Dashboard = lazy(() => import('./Dashboard'));
const SubmissionDetails = lazy(() => import('./SubmissionDetails'));
const Management = lazy(() => import('./Management'));


function Main() {
  const userDetails = useSelector((state) => state.login);
  const dispatch = useDispatch();

  const [openChangePasswordModal, setOpenChangePasswordModal] = useState(false);
  useEffect(() => {
    if (!userDetails.is_password_reset)
      setOpenChangePasswordModal(true);
  }, [userDetails]);

  const { data: entities = [] } = useGetAeaEntitiesQuery(userDetails.username);
  const { data: submittedForms = [] } = useSubmittedFormsQuery();
  const [mappedSubmittedForms, setMappedSubmittedForms] = useState([]);

  useEffect(() => {
    if (entities.length > 0 && submittedForms.length > 0 && userDetails.role_code) {
      const entityIds = entities.map(entity => entity.id);

      const forms = submittedForms.filter(form =>
        entityIds.includes(form.entity_id) &&
        form.stage === userDetails.role_code
      )
      setMappedSubmittedForms(forms);
      dispatch(setSubmittedFormDetails(forms));
    }
  }, [entities, submittedForms, userDetails?.role_code]);


  const sections = [
    { id: 'dashboard', label: 'Dashboard', component: < SubmissionDetails mappedSubmittedForms={mappedSubmittedForms}/>, icon: MdDashboardCustomize },
    // { id: 'submission-details', label: 'Submission Details', component: < SubmissionDetails mappedSubmittedForms={mappedSubmittedForms}/>, icon: IoDocumentTextOutline },
    { id: 'management', label: 'Management', component: < Management />, icon: IoDocumentTextOutline },
  ];

  const [activeSection, setActiveSection] = useState('dashboard');
  const currentSection = sections.find(sec => sec.id === activeSection);

  return (
    <Flex bg="gray.50" w="full" h="75vh" overflow="hidden">
      <Sidebar
        sections={sections}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
      <Box
        as="main"
        p={deloitte_theme.paddingX}
        w="85%"
        overflowY={"auto"}
      >
        <Suspense fallback={<SkeletonComponent />}>
          {currentSection?.component}
        </Suspense>
      </Box>
      <ChangePasswordModal isOpen={openChangePasswordModal} onClose={() => setOpenChangePasswordModal(false)} />
    </Flex>
  )
}

export default Main