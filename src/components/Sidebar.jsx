import { Button, Flex, Icon } from '@chakra-ui/react';
import deloitte_theme from '../theme';

const Sidebar = ({
  sections,
  activeSection,
  onSectionChange,
}) => {
  return (
    <Flex
      direction="column"
      as="nav"
      w="20%"
      p={deloitte_theme.paddingY}            
      gap={deloitte_theme.gap}
      bg="white"
      boxShadow="lg"
      borderRight="1px"
      borderColor="gray.200"
      overflowY="auto"     
      minH="0"             
    >
      {sections.map((section) => (
        <Button
          key={section.id}
          py={deloitte_theme.paddingY}          
          onClick={() => onSectionChange(section.id)}
          isActive={activeSection === section.id}
          variant="ghost"
          justifyContent="flex-start"
          fontWeight="medium"
          leftIcon={<Icon as={section.icon} />}
          _active={{
            bg: deloitte_theme.secondary,
            color: deloitte_theme.white,
          }}
          _hover={{
            bg: 'gray.200',
          }}
        >
          {section.label}
        </Button>
      ))}
    </Flex>
  );
};

export default Sidebar;
