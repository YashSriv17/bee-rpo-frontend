// src/components/TopInfoBlock.jsx
import React from "react";
import { Grid, GridItem, Text } from "@chakra-ui/react";
import { useSectorName } from "../../../Hooks/useLookUp";

export default function TopInfoBlock({
  org_name,
  entity_registration_number,
  sector_type,
  address,
  state,
  fyLabel,        // human-readable FY (string)
  periodLabel,    // human-readable Period (string)
}) {
  const getSectorName = useSectorName();

  return (
    <Grid
      templateColumns={{ base: "1fr", md: "1fr 1fr" }}
      gap={5}
      fontSize="sm"
      p={5}
      bg="white"
      fontWeight="semibold"
      color="gray.700"
    >
      <GridItem>
        <Grid templateColumns="auto 10px 1fr" rowGap={3} columnGap={2}>
          <GridItem>
            <Text fontWeight="bold">
              Name of Obligated Designated Consumer
            </Text>
          </GridItem>
          <GridItem>:</GridItem>
          <GridItem>{org_name}</GridItem>

          <GridItem>
            <Text fontWeight="bold">
              Registration No. of Obligated Designated Consumer
            </Text>
          </GridItem>
          <GridItem>:</GridItem>
          <GridItem>{entity_registration_number}</GridItem>

          <GridItem>
            <Text fontWeight="bold">Energy Intensive Sector</Text>
          </GridItem>
          <GridItem>:</GridItem>
          <GridItem>{getSectorName(sector_type)}</GridItem>
        </Grid>
      </GridItem>

      <GridItem>
        <Grid templateColumns="auto 10px 1fr" rowGap={3} columnGap={2}>
          <GridItem>
            <Text fontWeight="bold">Target Year FY</Text>
          </GridItem>
          <GridItem>:</GridItem>
          <GridItem>
            <Text>{fyLabel || "—"}</Text>
          </GridItem>

          <GridItem>
            <Text fontWeight="bold">Compliance Period</Text>
          </GridItem>
          <GridItem>:</GridItem>
          <GridItem>
            <Text>{periodLabel || "—"}</Text>
          </GridItem>

          <GridItem>
            <Text fontWeight="bold">Address</Text>
          </GridItem>
          <GridItem>:</GridItem>
          <GridItem>
            {address}, {state}
          </GridItem>
        </Grid>
      </GridItem>
    </Grid>
  );
}
