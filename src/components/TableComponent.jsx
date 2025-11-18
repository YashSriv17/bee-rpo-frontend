import { useEffect, useState, useMemo } from "react";
import {
  Box,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Select,
  IconButton,
  Flex,
  Text,
} from "@chakra-ui/react";
import { GrPrevious, GrNext } from "react-icons/gr";

function TableComponent({ name, config, data, isFilter, isDownload, handleRowSelect }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [filters, setFilters] = useState({});
  const [tableData, setTableData] = useState([]);

  const formatHeader = (key) =>
    key
      .split("_")
      .map((word, i) =>
        i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1)
      )
      .join(" ");

  const configuration = useMemo(() => {
    if (config) return config;
    if (!data?.length) return [];
    return Object.keys(data[0]).map((key) => ({
      name: key,
      header: formatHeader(key),
      numeric: !isNaN(data[0][key]),
      render: (row) => row[key],
      sortable: true,
      width: "150px",
    }));
  }, [config, data]);

  const uniqueValues = useMemo(() => {
    const values = {};
    data.forEach((row) => {
      Object.keys(row).forEach((key) => {
        if (!values[key]) values[key] = new Set();
        values[key].add(row[key]);
      });
    });
    return Object.fromEntries(
      Object.entries(values).map(([key, set]) => [key, Array.from(set)])
    );
  }, [data]);

  useEffect(() => {
    let updated = [...data];

    // Sorting
    if (sortColumn && sortOrder) {
      updated.sort((a, b) => {
        const aVal = a[sortColumn];
        const bVal = b[sortColumn];
        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
        }
        return sortOrder === "asc"
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal));
      });
    }

    // Filtering
    updated = updated.filter((row) =>
      Object.entries(filters).every(([key, value]) =>
        value ? row[key] === value : true
      )
    );

    setTableData(updated);
    setCurrentPage(1); // Reset to first page when filters/sort change
  }, [data, sortColumn, sortOrder, filters]);

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortOrder((prev) =>
        prev === "asc" ? "desc" : prev === "desc" ? "" : "asc"
      );
      if (sortOrder === "desc") setSortColumn("");
    } else {
      setSortColumn(column);
      setSortOrder("asc");
    }
  };

  const handleFilterChange = (column, value) =>
    setFilters((prev) => ({ ...prev, [column]: value || "" }));

  const handlePrevPage = () =>
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () =>
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));

  const handleRowsChange = (e) => {
    setRowsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = tableData.slice(indexOfFirstRow, indexOfLastRow);
  const totalPages = Math.ceil(tableData.length / rowsPerPage);

  return (
    <Box
      bg="white"
      border="1px solid"
      borderColor="gray.200"
      rounded="md"
      p={5}
      w="full"
      mx="auto"
    >
      <Flex justify="space-between" align="center" mb={4}>
        <Text fontSize="lg" fontWeight="bold">
          {name}
        </Text>
        {/* {isDownload && <ConvertToExcel title={name} data={data} />} */}
      </Flex>

      <Box overflowX="auto">
        <Table variant="striped">
          <Thead position="sticky" top={0} bg="green.800" zIndex={1}>
            <Tr>
              {configuration.map((col, idx) => (
                <Th
                  key={idx}
                  color="white"
                  textAlign="center"
                  cursor={col.sortable ? "pointer" : "default"}
                  onClick={() => col.sortable && handleSort(col.name)}
                  w={col.width}
                  fontSize="sm"
                  border={"1px solid"}
                >
                  {col.header}
                  {col.sortable && sortColumn === col.name && (
                    <Text as="span" ml={1}>
                      {sortOrder === "asc" ? "▲" : "▼"}
                    </Text>
                  )}
                </Th>
              ))}
            </Tr>
            {isFilter && (
              <Tr bg="gray.100">
                {configuration.map((col, idx) => (
                  <Th key={idx} p={1}>
                    {!col.numeric && (
                      <Select
                        placeholder={`Filter ${col.header}`}
                        size="sm"
                        value={filters[col.name] || ""}
                        onChange={(e) =>
                          handleFilterChange(col.name, e.target.value)
                        }
                      >
                        {uniqueValues[col.name]?.map((val, i) => (
                          <option key={i} value={val}>
                            {val}
                          </option>
                        ))}
                      </Select>
                    )}
                  </Th>
                ))}
              </Tr>
            )}
          </Thead>
          <Tbody>
            {currentRows.map((row, rowIdx) => (
              <Tr key={rowIdx} bg="white" _hover={{ bg: "gray.50" }} cursor="pointer">
                {configuration.map((col, colIdx) => (
                  <Td
                    key={colIdx}
                    textAlign="center"
                    fontSize="sm"
                    onClick={()=>handleRowSelect(row)}
                  >
                    {col.render(row)}
                  </Td>
                ))}
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>

      <Flex justify="space-between" align="center" mt={3} flexWrap="wrap">
        {tableData.length > 10 && (
          <Flex align="center" gap={2} fontSize="sm">
            <Text>Rows per page:</Text>
            <Select
              w="70px"
              size="sm"
              value={rowsPerPage}
              onChange={handleRowsChange}
            >
              {[10, 25, 50, 100].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </Select>
          </Flex>
        )}

        {totalPages > 1 && (
          <Flex align="center" gap={2}>
            <IconButton
              icon={<GrPrevious />}
              size="sm"
              onClick={handlePrevPage}
              isDisabled={currentPage === 1}
            />
            <Text fontSize="sm">
              Page {currentPage} of {totalPages}
            </Text>
            <IconButton
              icon={<GrNext />}
              size="sm"
              onClick={handleNextPage}
              isDisabled={currentPage === totalPages}
            />
          </Flex>
        )}
      </Flex>
    </Box>
  );
}

export default TableComponent;
