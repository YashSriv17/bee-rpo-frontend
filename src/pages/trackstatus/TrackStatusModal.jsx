import { useState } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Button,
  Input,
  FormControl,
  FormLabel,
  useToast,
  VStack,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { showToast } from '../../components/toastService';
import instance from '../../api_instance';
import { trackStatus } from '../../redux/LoginSlice';
import { useLazyTrackStatusQuery } from '../../redux/apiSlices/trackStatusApi';

const TrackStatusModal = ({ isOpen, onClose }) => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const resetForm = () => {
    setPhone('');
    setOtp('');
    setOtpSent(false);
  };

  const isValidPhone = (phone) => /^[0-9]{10}$/.test(phone);

  const handleSendOtp = async () => {
    if (!isValidPhone(phone)) {
      toast({
        title: 'Invalid phone number',
        description: 'Please enter a valid 10-digit phone number.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      const response = await instance.post("/auth/send-otp", {
        number: phone,
      });

      setOtpSent(true);
      toast({
        title: 'OTP Sent',
        description: response.data?.message || 'OTP has been sent to your number.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Failed to send OTP.';
      toast({
        title: 'Error Sending OTP',
        description: errorMsg,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const [triggerTrackStatus] = useLazyTrackStatusQuery();

  const handleSubmit = async () => {

    if (!otp) {
      toast({
        title: 'OTP Required',
        description: 'Please enter the OTP before proceeding.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      // Verify OTP before proceeding
      const verifyResponse = await instance.post("/auth/verify-otp", {
        number: phone,
        otp: otp,
      });

      toast({
        title: 'OTP Verified',
        description: verifyResponse.data?.message || 'OTP verified successfully.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      const data = await triggerTrackStatus(phone).unwrap();
      if (data) {
        if (data.document_flag == 1 && data.payment_flag) {
          showToast({
            title: 'Your Entity Registration is Completed',
            description: `Please login with your username - ${data.username}`,
            status: 'info',
            duration: 5000
          });
          navigate('/formpage?type=login')
        } else {
          dispatch(trackStatus(data));
          navigate('/status-pending');
        }
        handleClose();
      }
    } catch (error) {
      showToast({
        title: 'Please check your number',
        description: error?.error?.data?.detail || 'This Mobile number is not registered.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  }

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} isCentered>
      <ModalOverlay />
      <ModalContent maxW="400px" mx="auto">
        <ModalHeader>Track Status</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <VStack spacing={4} align="stretch">
            <FormControl isInvalid={phone && !isValidPhone(phone)}>
              <FormLabel>Phone Number</FormLabel>
              <Input
                placeholder="Enter phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
            </FormControl>

            <Button colorScheme="blue" onClick={handleSendOtp}>
              Send OTP
            </Button>

            {otpSent && (
              <FormControl>
                <FormLabel>OTP</FormLabel>
                <Input
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
              </FormControl>
            )}
            <Button colorScheme="green" onClick={handleSubmit} isDisabled={!otp}>
              Proceed
            </Button>
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default TrackStatusModal;
