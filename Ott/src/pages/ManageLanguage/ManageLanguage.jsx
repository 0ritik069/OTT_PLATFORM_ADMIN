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
    TableCell,
    TableContainer,
    Switch,
    IconButton,
    Button,
    TablePagination,
    CircularProgress,
    Modal,
} from "@mui/material";
import {
    Search as SearchIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    AddCircle as AddCircleIcon
} from "@mui/icons-material";
import axios from "axios";
import Swal from "sweetalert2";
import { baseUrl } from "../../components/features/BaseUrl";
import { useNavigate } from "react-router-dom";
const PRIMARY_TEAL = "#e49319";

const ManageLanguage = () => {
    const navigate = useNavigate();
    const [languages, setLanguages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(7);
    useEffect(() => {
        setPage(0);
    }, [search]);
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [editLanguageId, setEditLanguageId] = useState(null);
    const [addLanguage, setAddLanguage] = useState({
        name: "",
        code: ""
    });

    const token = localStorage.getItem("login_token");

    /* fetch Language*/
    const fetchLanguage = async () => {
        setLoading(true);
        try {
            const response = await axios.post(
                `${baseUrl}language`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            if (response.data.success) {
                setLanguages(response.data.data);
            }
        } catch (error) {
            const errorMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to fetch Language List";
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
            fetchLanguage();
        }
    }, []);

    // Handle User status (active/inactive)

    const handleStatusToggle = async (languageId, currentStatus) => {
        const newStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
        try {
            const response = await axios.post(
                `${baseUrl}language/status`,
                { languageId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            if (response.data.success) {
                setLanguages((prevUsers) =>
                    prevUsers.map((user) =>
                        user._id === languageId
                            ? { ...user, status: newStatus }
                            : user
                    )
                );
                Swal.fire("Success", response.data.message, "success");
            }
        } catch (error) {
            const errorMsg =
                error?.response?.data?.message ||
                "Failed to update status";

            Swal.fire("Error", errorMsg, "error");
        }
    };

    /* OPEN ADD MODAL */
    const openAddModal = () => {
        setEditLanguageId(null);
        setAddLanguage({ name: "", code: "" });
        setAddModalOpen(true);
    };

    // Handle Edit Language 

    const handleEditLanguage = (languageId) => {
        const language = languages.find(item => item._id === languageId);
        if (language) {
            setAddLanguage({ name: language.name, code: language.code, });
            setEditLanguageId(languageId);
            setAddModalOpen(true);
        }

    }

    /* ADD LANGUAGE API */
    const handleAddLanguage = async () => {
        if (!addLanguage.name || !addLanguage.code) {
            return Swal.fire("Warning", "All fields are required", "warning");
        }
        try {
            const response = await axios.post(
                `${baseUrl}language/add`,
                {
                    name: addLanguage.name,
                    code: addLanguage.code,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                Swal.fire("Success", response.data.message, "success");
                setAddModalOpen(false);
                fetchLanguage();
            }
        } catch (error) {
            Swal.fire(
                "Error",
                error?.response?.data?.message || "Failed to add language",
                "error"
            );
        }
    };

    /* UPDATE LANGUAGE API */
    const handleUpdateLanguage = async () => {
        if (!addLanguage.name || !addLanguage.code) {
            return Swal.fire("Warning", "All fields are required", "warning");
        }

        try {
            const response = await axios.post(
                `${baseUrl}language/update`,
                {
                    languageId: editLanguageId,
                    name: addLanguage.name,
                    code: addLanguage.code,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                Swal.fire("Success", response.data.message, "success");
                setAddModalOpen(false);
                fetchLanguage();
            }
        } catch (error) {
            Swal.fire(
                "Error",
                error?.response?.data?.message || "Failed to update language",
                "error"
            );
        }
    };

    // Delete language 

    const handleDelete = (languageId) => {
        Swal.fire({
            title: "Are you sure?",
            text: "This category will be deleted!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e49319",
            confirmButtonText: "Delete",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const response = await axios.post(
                        `${baseUrl}language/delete`,
                        { languageId },
                        {
                            headers: { Authorization: `Bearer ${token}` },
                        }
                    );

                    if (response.data.success) {
                        Swal.fire("Deleted!", "Language deleted.", "success");
                        fetchLanguage();
                    }
                } catch (error) {
                    Swal.fire("Error", "Failed to delete language", "error");
                    console.error(error);
                }
            }
        });
    };

    /*  SEARCH FILTER  */
    const filteredData = languages.filter((item) => {
        const searchText = search.toLowerCase();

        return (
            item?.name?.toLowerCase().includes(searchText) ||
            item?.code?.toLowerCase().includes(searchText)
        );
    });

    /*  PAGINATION  */
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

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
                Manage Language
            </Typography>

            {/*  SEARCH  */}
            <Box sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 3,
            }}>
                <TextField
                    size="small"
                    placeholder="Search "
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <SearchIcon sx={{ color: "gray", mr: 1 }} />
                        ),
                    }}
                    sx={{ backgroundColor: "#fff", width: 320 }}
                />

                <Button
                    variant="contained"
                    sx={{
                        fontSize: "17px",
                        fontWeight: "600",
                        bgcolor: PRIMARY_TEAL,
                        textTransform: "none",
                        "&:hover": { bgcolor: "#d9a843" },
                        display: "flex",
                        alignItems: "center",
                    }}
                    startIcon={<AddCircleIcon />}
                    onClick={openAddModal}
                >
                    Add Language
                </Button>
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
                                Language
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Code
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
                                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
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
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {item.name || "N/A"}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {item.code || "N/A"}
                                        </TableCell>

                                        <TableCell>
                                            <Switch
                                                checked={item.status === "ACTIVE"}
                                                color="primary"
                                                onChange={() => handleStatusToggle(item._id, item.status)}
                                            />

                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                                <IconButton sx={{ color: PRIMARY_TEAL }}>
                                                    <EditIcon
                                                        onClick={() => handleEditLanguage(item._id)}
                                                    />
                                                </IconButton>
                                                <Typography sx={{ mx: 1, color: "#ccc" }}>|</Typography>
                                                <IconButton size="small" sx={{ color: 'red' }}
                                                    onClick={() => handleDelete(item._id)}
                                                >
                                                    <DeleteIcon fontSize="medium" />
                                                </IconButton>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                                    No Language Found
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

            {/* Add or Edit Category Modal */}
            <Modal open={addModalOpen} onClose={() => setAddModalOpen(false)}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 500,
                        height: 330,
                        backgroundColor: "white",
                        padding: 3,
                        borderRadius: 4,
                        boxShadow: 24,
                        display: 'flex',
                        flexDirection: 'column',
                        border: '1px solid',
                        borderColor: '#e49319',
                    }}
                >

                    <Typography variant="h5" gutterBottom sx={{ fontWeight: "bold", mb: 2, color: "#e49319" }}>
                        {editLanguageId ? "Edit Language" : "Add Language"}
                    </Typography>

                    <TextField
                        label="Language Name"
                        fullWidth
                        margin="normal"
                        name="name"
                        value={addLanguage.name}
                        onChange={(e) => setAddLanguage({ ...addLanguage, name: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        label="Language Code"
                        fullWidth
                        margin="normal"
                        name="code"
                        value={addLanguage.code}
                        onChange={(e) =>
                            setAddLanguage({ ...addLanguage, code: e.target.value })
                        }
                        sx={{ mb: 2 }}
                    />

                    <Box sx={{ mt: 2.5, textAlign: "right" }}>
                        <Button
                            variant="contained"
                            onClick={editLanguageId ? handleUpdateLanguage : handleAddLanguage}
                            sx={{
                                backgroundColor: '#e49319',
                                color: "#ffffff",
                                '&:hover': {
                                    backgroundColor: '#d9a843',
                                }
                            }}
                        >
                            {editLanguageId ? "Update Language" : "Add Language"}
                        </Button>
                        <Button onClick={() => setAddModalOpen(false)} color="primary">
                            Cancel
                        </Button>
                    </Box>
                </Box>
            </Modal>
        </Box>
    );
};

export default ManageLanguage;
