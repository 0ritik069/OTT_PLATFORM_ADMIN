import React, { useEffect, useState } from "react";
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    TablePagination,
    TextField,
    Button,
    CircularProgress,
    Modal,
} from "@mui/material";

import {
    Search as SearchIcon,
    Visibility as VisibilityIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    AddCircle as AddCircleIcon
} from "@mui/icons-material";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { baseUrl } from "../../components/features/BaseUrl";

const PRIMARY_TEAL = "#e49319";

const ManageMainCategory = () => {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [search, setSearch] = useState("");
    const [rowsPerPage, setRowsPerPage] = useState(7);
    useEffect(() => {
        setPage(0);
    }, [search]);
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [editCategoryId, setEditCategoryId] = useState(null);
    const [addCategory, setAddCategory] = useState({ name: "" });

    const token = localStorage.getItem("login_token");

    /*  FETCH MAIN CATEGORY  */
    const fetchMainCategory = async () => {
        setLoading(true);
        try {
            const response = await axios.post(
                `${baseUrl}category/main`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setCategories(response.data.data);
            }
        } catch (error) {
            const errorMsg =
                error?.response?.data?.message ||
                "Failed to fetch main categories";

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
            fetchMainCategory();
        }
    }, []);



    // Handle view 

    const handleView = (categoryId) => {
        navigate(`/admin/manage-subcategory/${categoryId}`);
    };

    // handle Update 

    const handleEdit = (categoryId) => {
        const category = categories.find(item => item._id === categoryId);
        if (category) {
            setAddCategory({ name: category.name });
            setEditCategoryId(categoryId);
            setAddModalOpen(true);
        }
    };

    const handleDelete = () => {
        Swal.fire({
            title: "Are you sure?",
            text: "This category will be deleted!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e49319",
            confirmButtonText: "Delete",
        }).then((result) => {
            if (result.isConfirmed) {
                // Swal.fire("Deleted!", "Category deleted.", "success");
                // delete API later
            }
        });
    };

    // ADD category

    const handleAddCategory = async () => {
        if (!addCategory.name.trim()) {
            Swal.fire("Error", "Category name is required!", "error");
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(
                `${baseUrl}category/create`,
                { name: addCategory.name },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                Swal.fire("Success", "Category added successfully", "success");
                fetchMainCategory();
                setAddModalOpen(false);
                setAddCategory({ name: "" });
            }
        } catch (error) {
            Swal.fire(
                "Error",
                error?.response?.data?.message || "Failed to add category",
                "error"
            );
            setAddModalOpen(false);
        } finally {
            setLoading(false);
        }
    };

    // Update Category API 
    const handleUpdateCategory = async () => {
        if (!addCategory.name.trim()) {
            Swal.fire("Error", "Category name is required!", "error");
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(
                `${baseUrl}category/update`,
                {
                    name: addCategory.name,
                    categoryId: editCategoryId,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                Swal.fire("Success", "Category updated successfully", "success");
                fetchMainCategory();
                setAddModalOpen(false);
                setAddCategory({ name: "" });
                setEditCategoryId(null);
            }
        } catch (error) {
            Swal.fire(
                "Error",
                error?.response?.data?.message || "Failed to update category",
                "error"
            );
            setAddModalOpen(false);
        } finally {
            setLoading(false);
        }
    };

    /*  PAGINATION  */
    const handleChangePage = (event, newPage) => setPage(newPage);

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // search filter 

    const filteredData = categories.filter((item) => {
        const searchText = search.toLowerCase();
        const category = item?.name ? item.name.toLowerCase() : "";


        return category.includes(searchText)

    })

    return (
        <Box sx={{ p: 3, backgroundColor: "#f8f9fa" }}>
            <Typography
                variant="h4"
                sx={{ fontWeight: 700, color: "#2c3e50", mb: 3 }}
            >
                Manage Main Category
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
                    onClick={() => {
                        setEditCategoryId(null);
                        setAddCategory({ name: "" });
                        setAddModalOpen(true);
                    }}
                >
                    Add Category
                </Button>
            </Box>

            {/*  TABLE  */}
            <TableContainer
                component={Paper}
                sx={{
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
            >
                <Table>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: PRIMARY_TEAL }}>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                SR No.
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Category Name
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                View Sub Category
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Update Category
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Delete Category
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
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
                                            {item.name}
                                        </TableCell>
                                        <TableCell>
                                            <IconButton
                                                sx={{ color: PRIMARY_TEAL }}
                                                onClick={() => handleView(item._id)}
                                            >
                                                <VisibilityIcon />
                                            </IconButton>
                                        </TableCell>
                                        <TableCell>
                                            <IconButton
                                                sx={{ color: PRIMARY_TEAL }}
                                                onClick={() => handleEdit(item._id)}
                                            >
                                                <EditIcon />
                                            </IconButton>
                                        </TableCell>
                                        <TableCell>
                                            <IconButton
                                                sx={{ color: "red" }}
                                                onClick={() => handleDelete(item._id)}
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
                                    No Category Found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {/*  PAGINATION  */}
                <TablePagination
                    rowsPerPageOptions={[5, 10, 15, 25]}
                    component="div"
                    count={categories.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </TableContainer>

            {/* Add or Edit Category Modal */}
            <Modal
                open={addModalOpen}
                onClose={() => {
                    setAddModalOpen(false);
                    setEditCategoryId(null);
                    setAddCategory({ name: "" });
                }}
            >
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 500,
                        height: 250,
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
                        {editCategoryId ? "Edit Category" : "Add Category"}
                    </Typography>

                    <TextField
                        label="Category Name"
                        fullWidth
                        margin="normal"
                        name="name"
                        value={addCategory.name}
                        onChange={(e) => setAddCategory({ ...addCategory, name: e.target.value })}
                        sx={{ mb: 2 }}
                    />

                    <Box sx={{ mt: 2.5, textAlign: "right" }}>
                        <Button
                            variant="contained"
                            onClick={editCategoryId ? handleUpdateCategory : handleAddCategory}
                            sx={{
                                backgroundColor: '#e49319',
                                color: "#ffffff",
                                '&:hover': {
                                    backgroundColor: '#d9a843',
                                }
                            }}
                        >
                            {editCategoryId ? "Update Category" : "Add Category"}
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

export default ManageMainCategory;



























