import React from 'react'
import { Flex } from "@chakra-ui/react"
import UserDetailCard from '../../components/UserDetailCard';
import { useSelector } from "react-redux";

function Dashboard() {
  const userDetails = useSelector(state => state.login);
  return (
    <Flex>
      <UserDetailCard userDetails={userDetails} />
    </Flex>
  )
}

export default Dashboard