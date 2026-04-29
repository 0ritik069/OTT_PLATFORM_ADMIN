import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    TextField,
    Table,
    TableBody,
    TableHead,
    TableRow,
    Paper,
    Avatar,
    TableCell,
    TableContainer,
    TablePagination,
    CircularProgress,
    Chip
} from "@mui/material";

import { Search as SearchIcon } from "@mui/icons-material";

import axios from "axios";
import Swal from "sweetalert2";
import { useParams, useNavigate } from "react-router-dom";
import { baseUrl } from "../../components/features/BaseUrl";

const PRIMARY_TEAL = "#e49319";

const ManagerUsersProfile = () => {
    const navigate = useNavigate();
    const { userId } = useParams();
    const [usersProfile, setUsersProfile] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(6);
    const token = localStorage.getItem("login_token");

    /*  FETCH USERS PROFILES  */
    const fetchUsersProfile = async () => {
        setLoading(true);
        try {
            const response = await axios.post(
                `${baseUrl}users/profiles`,
                { userId },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (response.data.success) {
                setUsersProfile(response.data.data);
            }
        } catch (error) {
            const errorMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to fetch users profiles";

            Swal.fire("Error", errorMsg, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            Swal.fire("Unauthorized", "Please login again", "warning");
            navigate("/");
        } else {
            fetchUsersProfile();
        }

    }, []);

    /*  SEARCH FILTER  */
    const filteredData = usersProfile.filter((item) => {
        const searchText = search.toLowerCase();
        return (
            item?.name?.toLowerCase().includes(searchText) ||
            item?.profile_type?.toLowerCase().includes(searchText)
        );
    });

    /*  PAGINATION  */
    const handleChangePage = (event, newPage) => setPage(newPage);
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    return (
        <Box sx={{ p: 3, backgroundColor: "#f8f9fa" }}>
            <Typography
                variant="h4"
                sx={{ fontWeight: 700, color: "#2c3e50", mb: 3 }}
            >
                Users Profiles
            </Typography>

            {/*  SEARCH  */}
            <Box sx={{ mb: 3 }}>
                <TextField
                    size="small"
                    placeholder="Search "
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: <SearchIcon sx={{ color: "gray", mr: 1 }} />,
                    }}
                    sx={{ backgroundColor: "#fff", width: 320 }}
                />
            </Box>

            {/*  TABLE  */}
            <TableContainer
                component={Paper}
                sx={{
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                }}
            >
                <Table>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: PRIMARY_TEAL }}>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>SR No.</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Photo</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Name</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Profile Type</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Age</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Primary User</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Created Date</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                                    <CircularProgress sx={{ color: PRIMARY_TEAL }} />
                                </TableCell>
                            </TableRow>
                        ) : filteredData.length > 0 ? (
                            filteredData
                                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                .map((item, index) => (
                                    <TableRow key={item._id} hover>
                                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>

                                        <TableCell>
                                            <Avatar
                                                src={item.avatar}
                                                variant="circular"
                                                sx={{ width: 60, height: 60, bgcolor: PRIMARY_TEAL }}
                                            >
                                                {item.name?.charAt(0)}
                                            </Avatar>
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.name || "N/A"}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.profile_type || "N/A"}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.age || "N/A"}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            <Chip
                                                label={item.is_primary ? "Primary" : "Secondary"}
                                                color={item.is_primary ? "success" : "default"}
                                                size="medium"
                                            />
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {item.createdAt
                                                ? new Date(item.createdAt).toLocaleDateString("en-IN", {
                                                    day: "2-digit",
                                                    month: "2-digit",
                                                    year: "numeric",
                                                })
                                                : "N/A"}
                                        </TableCell>
                                    </TableRow>
                                ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                                    No Profiles Found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {/*  PAGINATION  */}
                <TablePagination
                    rowsPerPageOptions={[4, 6, 8, 10, 15, 25]}
                    component="div"
                    count={filteredData.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </TableContainer>
        </Box>
    );
};

export default ManagerUsersProfile;
