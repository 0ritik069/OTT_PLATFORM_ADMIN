import React, { useState, useEffect, ChangeEvent, MouseEvent } from "react";
import {
    Box,
    Typography,
    TextField,
    Table,
    TableBody,
    TableHead,
    TableRow,
    Paper,
    TableCell,
    TableContainer,
    Switch,
    IconButton,
    TablePagination,
    CircularProgress,
} from "@mui/material";

import {
    Search as SearchIcon,
    Visibility as VisibilityIcon,
    Delete as DeleteIcon
} from "@mui/icons-material";
import axios from "axios";
import Swal from "sweetalert2";
import { baseUrl } from "../../components/features/BaseUrl";
import { useNavigate } from "react-router-dom";

const PRIMARY_TEAL = "#e49319";

interface User {
    _id: string;
    name: string;
    phone: string;
    status: "Active" | "Inactive";
    avatar?: string;
    planCode?: string;
    startDate?: string | number | Date;
    endDate?: string;
}

const ManageUsers: React.FC = () => {
    const navigate = useNavigate();

    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [search, setSearch] = useState<string>("");
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(7);

    useEffect(() => {
        setPage(0);
    }, [search]);

    const token = localStorage.getItem("login_token");

    /*  FETCH USERS  */
    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await axios.post(
                `${baseUrl}users`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setUsers(response.data.data);
            }
        } catch (error: any) {
            const errorMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to fetch users";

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
            fetchUsers();
        }
    }, []);

    // Handle User status (active/inactive)
    const handleStatusToggle = async (userId: string, currentStatus: string) => {
        const newStatus = currentStatus === "Active" ? "Inactive" : "Active";

        try {
            const response = await axios.post(
                `${baseUrl}users/status`,
                { userId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                // Update UI without refetch
                setUsers((prevUsers) =>
                    prevUsers.map((user) =>
                        user._id === userId
                            ? { ...user, status: newStatus as "Active" | "Inactive" }
                            : user
                    )
                );

                Swal.fire("Success", response.data.message, "success");
            }
        } catch (error: any) {
            const errorMsg =
                error?.response?.data?.message ||
                "Failed to update status";

            Swal.fire("Error", errorMsg, "error");
        }
    };

    // Navigate to User Profile page 
    const handleViewClick = (userId: string) => {
        navigate(`/admin/manage-users-profile/${userId}`);
    };

    /*  SEARCH FILTER  */
    const filteredData = users.filter((item) => {
        const searchText = search.toLowerCase();

        return (
            item?.phone?.toLowerCase().includes(searchText) ||
            item?.status?.toLowerCase().includes(searchText) ||
            item?.startDate?.toString().includes(searchText)
        );
    });

    /*  PAGINATION  */
    const handleChangePage = (event: MouseEvent<HTMLButtonElement> | null, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    return (
        <Box sx={{ p: 3, backgroundColor: "#f8f9fa" }}>
            <Typography
                variant="h4"
                sx={{ fontWeight: 700, color: "#2c3e50", mb: 3 }}
            >
                Manage Users
            </Typography>

            {/*  SEARCH  */}
            <Box sx={{ mb: 3 }}>
                <TextField
                    size="small"
                    placeholder="Search "
                    value={search}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <SearchIcon sx={{ color: "gray", mr: 1 }} />
                        ),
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
                    <TableHead >
                        <TableRow sx={{ backgroundColor: PRIMARY_TEAL }}>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                SR No.
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Name
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Phone No.
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Plan Code
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Start Date
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                End Date
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Status
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                                    <CircularProgress sx={{ color: PRIMARY_TEAL }} />
                                </TableCell>
                            </TableRow>
                        ) : filteredData.length > 0 ? (
                            filteredData
                                .slice(
                                    page * rowsPerPage,
                                    page * rowsPerPage + rowsPerPage
                                )
                                .map((item, index) => (
                                    <TableRow key={item._id} hover>
                                        <TableCell>
                                            {page * rowsPerPage + index + 1}
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <img
                                                    src={item.avatar || "https://via.placeholder.com/40"}
                                                    alt="avatar"
                                                    style={{
                                                        width: 35,
                                                        height: 35,
                                                        borderRadius: "50%",
                                                        objectFit: "cover",
                                                    }}
                                                />

                                                <Typography sx={{ fontWeight: 600 }}>
                                                    {item.name || "-"}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {item.phone || "N/A"}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {item.planCode || "N/A"}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {item.startDate
                                                ? new Date(item.startDate).toLocaleDateString("en-IN", {
                                                    day: "2-digit",
                                                    month: "2-digit",
                                                    year: "numeric",
                                                })
                                                : "N/A"}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {item.endDate || "N/A"}
                                        </TableCell>
                                        <TableCell>
                                            <Switch
                                                checked={item.status === "Active"}
                                                color="primary"
                                                onChange={() => handleStatusToggle(item._id, item.status)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                                <IconButton 
                                                    sx={{ color: PRIMARY_TEAL }}
                                                    onClick={() => handleViewClick(item._id)}
                                                >
                                                    <VisibilityIcon />
                                                </IconButton>
                                                <Typography sx={{ mx: 1, color: "#ccc" }}>|</Typography>
                                                <IconButton size="small" sx={{ color: 'red' }}>
                                                    <DeleteIcon fontSize="medium" />
                                                </IconButton>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                                    No Users Found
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

export default ManageUsers;
