import { useState, Suspense, lazy } from 'react';
import { Box, Flex } from '@chakra-ui/react';
import { FiGrid, FiBriefcase, FiMap, FiGlobe, FiUserCheck, FiFileText, FiClock, FiTarget } from 'react-icons/fi';

import { FaWpforms } from "react-icons/fa";
import { GrOrganization } from "react-icons/gr";
import { FaUserTie } from "react-icons/fa";
import Sidebar from '../../components/Sidebar';
import deloitte_theme from '../../theme';
import SkeletonComponent from '../../components/SkeletonComponent';

const EntityManagement = lazy(() => import('./EntityManagement'));
const SectorTypeManager = lazy(() => import('./SectorTypeManager'));
const StateForm = lazy(() => import('./StateForm'));
const OrgOptions = lazy(() => import('./OrganizationOptionForm'));
const PatRegForm = lazy(() => import('./PatRegForm'));
const FormFieldsManager = lazy(() => import('./FormFieldsManager'));
const FinancialYearManager = lazy(() => import('./FinancialYearManager'));
const AEAForm = lazy(() => import('./AEAForm'));
const AuditFirmForm = lazy(() => import('./AuditFirmForm'));
const RCOTargetsForm = lazy(() => import('./RCOTargetsForm'));
const FormManager = lazy(() => import('./FormManager'));


const adminSections = [
  { id: 'forms', label: 'Dashboard', component: <FormManager />, icon: FaWpforms},
  { id: 'entities', label: 'Entities', component: <EntityManagement />, icon: FiGrid },
  { id: 'sectorType', label: 'Sector Type', component: <SectorTypeManager />, icon: FiBriefcase },
  { id: 'state', label: 'State', component: <StateForm />, icon: FiMap },
  { id: 'orgOptions', label: 'Organization', component: <OrgOptions />, icon: FiGlobe },
  { id: 'patReg', label: 'PAT Registration', component: <PatRegForm />, icon: FiUserCheck },
  { id: 'formFields', label: 'Form Fields', component: <FormFieldsManager />, icon: FiFileText },
  { id: 'timeline', label: 'Timeline', component: <FinancialYearManager />, icon: FiClock },
  { id: 'rcoTargets', label: 'RCO Targets', component: <RCOTargetsForm />, icon: FiTarget },
  { id: 'aea', label: 'Energy Auditor', component: <AEAForm />, icon: FaUserTie },
  { id: 'auditFirm', label: 'Auditing Firm', component: <AuditFirmForm />, icon: GrOrganization },
];

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState('forms');
  const currentSection = adminSections.find(sec => sec.id === activeSection);

  return (
    <Flex bg="gray.100" w="full" h="75vh" overflow="hidden">
      <Sidebar
        sections={adminSections}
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
    </Flex>
  );
};

export default AdminDashboard;