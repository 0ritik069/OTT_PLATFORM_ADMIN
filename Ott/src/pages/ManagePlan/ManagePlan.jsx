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
    MenuItem
} from "@mui/material";

import {
    Search as SearchIcon,
    Visibility as VisibilityIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    AddCircle as AddCircleIcon
} from "@mui/icons-material";
import axios from "axios";
import Swal from "sweetalert2";
import { baseUrl } from "../../components/features/BaseUrl";
import { useNavigate } from "react-router-dom";

const PRIMARY_TEAL = "#e49319";

const ManagePlan = () => {
    const navigate = useNavigate();
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(8);
    useEffect(() => {
        setPage(0);
    }, [search]);

    // View Modal States
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);

    // Add/Update Modal States
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [editPlanId, setEditPlanId] = useState(null);
    const [addPlan, setAddPlan] = useState({
        code: "",
        price: "",
        duration_days: "",
        ads: "",
        ads_frequency: "",
        max_profile: "",
        video_quality: "",
        downloads_allowed: "",
        is_active: ""
    });

    const token = localStorage.getItem("login_token");

    //  FETCH PLANS 
    const fetchPlans = async () => {
        setLoading(true);
        try {
            const response = await axios.post(`${baseUrl}plan`, {}, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.data.success) {
                setPlans(response.data.data);
            }
        } catch (error) {
            const errMsg = error?.response?.data?.message || error?.response?.data?.error ||
                "failed to fetch plan";

            Swal.fire("Error", errMsg, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            Swal.fire("Unauthorized", "Please login again", "warning");
            navigate("/");
        } else {
            fetchPlans();
        }
    }, []);

    //  VIEW DETAILS 
    const planDetails = async (planCode) => {
        try {
            setViewLoading(true);
            const response = await axios.post(`${baseUrl}plan/detail`, { code: planCode }, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.data.success) {
                setSelectedPlan(response.data.data);
                setViewModalOpen(true);
            }
        } catch (error) {
            const errMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to fetch plan details";

            Swal.fire("Error", errMsg, "error");
        } finally {
            setViewLoading(false);
        }
    };

    //  OPEN ADD/EDIT MODAL 
    const handleAddNewClick = () => {
        setIsEdit(false);
        setEditPlanId(null);
        setAddPlan({
            code: "", price: "", duration_days: "", ads: "",
            ads_frequency: "", max_profile: "", video_quality: "",
            downloads_allowed: "", is_active: ""
        });
        setAddModalOpen(true);
    };

    const handleEditClick = async (planCode) => {
        setIsEdit(true);
        try {
            setLoading(true);
            const response = await axios.post(`${baseUrl}plan/detail`, { code: planCode }, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.data.success) {
                const data = response.data.data;
                setEditPlanId(data._id);
                setAddPlan({
                    code: data.code,
                    price: data.price,
                    duration_days: data.duration_days,
                    ads: data.ads,
                    ads_frequency: data.ads_frequency,
                    max_profile: data.max_profile,
                    video_quality: data.video_quality,
                    downloads_allowed: data.downloads_allowed,
                    is_active: data.is_active
                });
                setAddModalOpen(true);
            }
        } catch (error) {
            const errMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to Update plan ";

            Swal.fire("Error", errMsg, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleAddChange = (e) => {
        const { name, value, type, checked } = e.target;
        setAddPlan((prev) => ({
            ...prev,
            [name]: type === "number"
                ? Number(value)
                : type === "checkbox"
                    ? checked
                    : value
        }));
    };

    // --- SAVE PLAN (ADD OR UPDATE) ---
    const handleSavePlan = async () => {
        try {
            setLoading(true);
            const url = isEdit ? `${baseUrl}plan/update` : `${baseUrl}plan/create`;

            // Payload based on your Postman screenshot
            const payload = isEdit ? { ...addPlan, planId: editPlanId } : addPlan;

            const response = await axios.post(url, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                Swal.fire("Success", `Plan ${isEdit ? 'Updated' : 'Added'} successfully`, "success");
                setAddModalOpen(false);
                fetchPlans();
            }
        } catch (error) {
            const errMsg = error?.response?.data?.message || error?.response?.data?.error || "failed to add plan"
            Swal.fire("Error", errMsg, "error");
        } finally {
            setLoading(false);
        }
    };

    // --- STATUS TOGGLE ---
    const handleStatusToggle = async (planCode, currentStatus) => {
        try {
            const updatedStatus = !currentStatus;
            const response = await axios.post(`${baseUrl}plan/status`, {
                code: planCode,
                is_active: updatedStatus,
            }, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.data.success) {
                setPlans(prev => prev.map(p => p.code === planCode ? { ...p, is_active: updatedStatus } : p));
                Swal.fire("Success", "Status updated", "success");
            }
        } catch (error) {
            const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to update status";
            Swal.fire("Error", errMsg, "error");
        }
    };

    // --- DELETE PLAN ---
    const handleDeletePlan = (planCode) => {
        Swal.fire({
            title: "Are you sure?",
            text: "This plan will be deleted!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: PRIMARY_TEAL,
            confirmButtonText: "Delete",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const response = await axios.post(`${baseUrl}plan/delete`, { code: planCode }, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    if (response.data.success) {
                        Swal.fire("Deleted!", "Plan Deleted", "success");
                        fetchPlans();
                    }
                } catch (error) {
                    const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to Delete Plan";
                    Swal.fire("Error", errMsg, "error");
                }
            }
        });
    };

    // --- FILTERING ---
    const filteredData = (plans || []).filter((item) => {
        const searchText = search.toLowerCase();
        return (
            (item?.code?.toLowerCase().includes(searchText)) ||
            (item?.price?.toString().includes(searchText))
        );
    });

    return (
        <Box sx={{ p: 3, backgroundColor: "#f8f9fa" }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: "#2c3e50", mb: 3 }}>
                Manage Plans
            </Typography>

            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
                <TextField
                    size="small"
                    placeholder="Search Code or Price..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{ startAdornment: <SearchIcon sx={{ color: "gray", mr: 1 }} /> }}
                    sx={{ backgroundColor: "#fff", width: 320 }}
                />
                <Button
                    variant="contained"
                    startIcon={<AddCircleIcon />}
                    onClick={handleAddNewClick}
                    sx={{
                        fontSize: "17px",
                        fontWeight: "600",
                        bgcolor: PRIMARY_TEAL,
                        textTransform: "none",
                        "&:hover": { bgcolor: "#d9a843" },
                        display: "flex",
                        alignItems: "center",
                    }}
                >
                    Add Plan
                </Button>
            </Box>

            <TableContainer component={Paper} sx={{ borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: PRIMARY_TEAL }}>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>SR No.</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Code</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Price</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Duration Days</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Status</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={7} align="center"><CircularProgress sx={{ color: PRIMARY_TEAL }} /></TableCell></TableRow>
                        ) : filteredData.length > 0 ? (
                            filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item, index) => (
                                <TableRow key={item._id} hover>
                                    <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>{item.code}</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>₹{item.price}</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>{item.duration_days} Days</TableCell>
                                    <TableCell>
                                        <Switch checked={item.is_active} onChange={() => handleStatusToggle(item.code, item.is_active)} color="primary" />
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: "flex", alignItems: "center" }}>
                                            <IconButton onClick={() => planDetails(item.code)} sx={{ color: PRIMARY_TEAL }}>
                                            <VisibilityIcon />
                                            </IconButton>
                                            <Typography sx={{ mx: 0.5, color: "#ccc" }}>|</Typography>
                                            <IconButton onClick={() => handleEditClick(item.code)} sx={{ color: PRIMARY_TEAL }}>
                                                <EditIcon />
                                            </IconButton>
                                            <Typography sx={{ mx: 0.5, color: "#ccc" }}>|</Typography>
                                            <IconButton onClick={() => handleDeletePlan(item.code)} sx={{ color: 'red' }}>
                                                <DeleteIcon />
                                            </IconButton>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow><TableCell colSpan={6} align="center">No Plan Found</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
                <TablePagination
                    rowsPerPageOptions={[8, 15, 25]}
                    component="div"
                    count={filteredData.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={(e, n) => setPage(n)}
                    onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                />
            </TableContainer>

            {/* --- VIEW MODAL --- */}
            <Modal open={viewModalOpen} onClose={() => setViewModalOpen(false)}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 600,
                        maxHeight: "100vh",
                        overflowY: "auto",
                        backgroundColor: "white",
                        padding: 0,
                        borderRadius: 4,
                        boxShadow: 24,
                        border: "2px solid #e49319",
                        outline: "none",
                    }}
                >
                    {viewLoading ? (
                        <Box sx={{ textAlign: "center", p: 4 }}>
                            <CircularProgress sx={{ color: PRIMARY_TEAL }} />
                        </Box>
                    ) : selectedPlan ? (
                        <>
                            {/* HEADER */}
                            <Box
                                sx={{
                                    width: "100%",
                                    background: `linear-gradient(135deg, ${PRIMARY_TEAL}, #f6b657)`,
                                    color: "white",
                                    p: 3,
                                    borderTopLeftRadius: 16,
                                    borderTopRightRadius: 16,
                                }}
                            >
                                <Typography variant="h4" sx={{ fontWeight: 800 }}>
                                    {selectedPlan?.code}
                                </Typography>

                                {/* <Typography sx={{ opacity: 0.9 }}>
                                    Subscription Plan Details
                                </Typography> */}
                            </Box>

                            {/* CONTENT */}
                            <Box sx={{ p: 4 }}>
                                {/* PRICE BADGE */}
                                <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
                                    <Box
                                        sx={{
                                            px: 2,
                                            py: 0.5,
                                            bgcolor: "#f0f0f0",
                                            borderRadius: "6px",
                                            fontSize: "1.2rem",
                                            fontWeight: 700,
                                            color: PRIMARY_TEAL,
                                            border: `1px solid ${PRIMARY_TEAL}`,
                                        }}
                                    >
                                        ₹ {selectedPlan?.price}
                                    </Box>
                                    <Box
                                        sx={{
                                            px: 2,
                                            py: 0.5,
                                            bgcolor: "#f0f0f0",
                                            borderRadius: "6px",
                                            fontSize: "1.2rem",
                                            fontWeight: 700,
                                            color: "#555",
                                        }}
                                    >
                                        {selectedPlan?.duration_days} Days
                                    </Box>
                                </Box>

                                {/* DETAILS GRID */}
                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: "1fr 1fr",
                                        gap: 3,
                                    }}
                                >
                                    {/* Video Quality */}
                                    <Box>
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                color: PRIMARY_TEAL,
                                                fontSize: "0.8rem",
                                                textTransform: "uppercase",
                                            }}
                                        >
                                            Video Quality
                                        </Typography>

                                        <Typography sx={{ fontWeight: 500 }}>
                                            {selectedPlan?.video_quality}
                                        </Typography>
                                    </Box>

                                    {/* Max Profiles */}
                                    <Box>
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                color: PRIMARY_TEAL,
                                                fontSize: "0.8rem",
                                                textTransform: "uppercase",
                                            }}
                                        >
                                            Max Profiles
                                        </Typography>

                                        <Typography sx={{ fontWeight: 500 }}>
                                            {selectedPlan?.max_profiles}
                                        </Typography>
                                    </Box>

                                    {/* Ads */}
                                    <Box>
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                color: PRIMARY_TEAL,
                                                fontSize: "0.8rem",
                                                textTransform: "uppercase",
                                            }}
                                        >
                                            Ads
                                        </Typography>

                                        <Typography sx={{ fontWeight: 500 }}>
                                            {selectedPlan?.ads ? "Yes" : "No"}
                                        </Typography>
                                    </Box>

                                    {/* Ads Frequency */}
                                    <Box>
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                color: PRIMARY_TEAL,
                                                fontSize: "0.8rem",
                                                textTransform: "uppercase",
                                            }}
                                        >
                                            Ads Frequency
                                        </Typography>

                                        <Typography sx={{ fontWeight: 500 }}>
                                            {selectedPlan?.ads_frequency}
                                        </Typography>
                                    </Box>
                                    
                                    {/* Downloads */}
                                    <Box>
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                color: PRIMARY_TEAL,
                                                fontSize: "0.8rem",
                                                textTransform: "uppercase",
                                            }}
                                        >
                                            Downloads Allowed
                                        </Typography>

                                        <Typography sx={{ fontWeight: 500 }}>
                                            {selectedPlan?.downloads_allowed ? "Yes" : "No"}
                                        </Typography>
                                    </Box>

                                    {/* Status */}
                                    <Box>
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                color: PRIMARY_TEAL,
                                                fontSize: "0.8rem",
                                                textTransform: "uppercase",
                                            }}
                                        >
                                            Status
                                        </Typography>
                                        <Typography sx={{ fontWeight: 500 }}>
                                            {selectedPlan?.is_active ? "Active" : "Inactive"}
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* CLOSE BUTTON */}
                                <Box sx={{ textAlign: "right", mt: 4 }}>
                                    <Button
                                        variant="contained"
                                        onClick={() => setViewModalOpen(false)}
                                        sx={{
                                            backgroundColor: PRIMARY_TEAL,
                                            px: 4,
                                            py: 1,
                                            borderRadius: "8px",
                                            fontWeight: "bold",
                                            textTransform: "none",
                                            "&:hover": { backgroundColor: "#d9a843" },
                                        }}
                                    >
                                        Close
                                    </Button>
                                </Box>
                            </Box>
                        </>
                    ) : null}
                </Box>
            </Modal>

            {/*  ADD / UPDATE MODAL  */}
            <Modal open={addModalOpen} onClose={() => setAddModalOpen(false)}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 700,
                        bgcolor: "#fff",
                        borderRadius: 3,
                        boxShadow: 24,
                        overflow: "hidden"
                    }}
                >
                    <Box
                        sx={{
                            background: `linear-gradient(135deg,
                     ${PRIMARY_TEAL}, #f6b657)`,
                            color: "#fff",
                            px: 4, py: 2
                        }}
                    >
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {isEdit ? "Update Plan" : "Add New Plan"}

                        </Typography>
                    </Box>
                    <Box sx={{ p: 4, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3 }}>
                        <TextField
                            label="Plan Code"
                            name="code"
                            value={addPlan.code}
                            onChange={handleAddChange}
                            fullWidth

                        />
                        <TextField
                            label="Price"
                            name="price"
                            type="number"
                            value={addPlan.price}
                            onChange={handleAddChange}
                            fullWidth
                            inputProps={{ min: 1 }}
                        />
                        <TextField
                            label="Duration (Days)"
                            name="duration_days"
                            type="number"
                            value={addPlan.duration_days}
                            onChange={handleAddChange}
                            fullWidth
                            inputProps={{ min: 0 }}
                        />
                        <TextField
                            label="Max Profiles"
                            name="max_profile"
                            type="number"
                            value={addPlan.max_profile}
                            onChange={handleAddChange}
                            fullWidth
                            inputProps={{ min: 0 }}
                        />
                        <TextField
                            label="Ads Frequency"
                            name="ads_frequency"
                            type="number"
                            value={addPlan.ads_frequency}
                            onChange={handleAddChange}
                            fullWidth
                            inputProps={{ min: 0 }}
                        />
                        <TextField
                            select
                            label="Video Quality"
                            name="video_quality"
                            value={addPlan.video_quality}
                            onChange={handleAddChange}
                            fullWidth
                        >
                            {["SD", "HD", "FHD", "4K"].map(q =>
                                <MenuItem key={q} value={q}>
                                    {q}
                                </MenuItem>)}
                        </TextField>

                        <TextField
                            select
                            label="Ads"
                            name="ads"
                            value={addPlan.ads}
                            onChange={handleAddChange}
                            fullWidth
                        >
                            <MenuItem value={true}>Yes</MenuItem>
                            <MenuItem value={false}>No</MenuItem>
                        </TextField>

                        <TextField
                            select
                            label="Downloads"
                            name="downloads_allowed"
                            value={addPlan.downloads_allowed}
                            onChange={handleAddChange}
                            fullWidth
                        >
                            <MenuItem value={true}>Yes</MenuItem>
                            <MenuItem value={false}>No</MenuItem>
                        </TextField>

                        <TextField
                            select
                            label="Status"
                            name="is_active"
                            value={addPlan.is_active}
                            onChange={handleAddChange}
                            fullWidth
                        >
                            <MenuItem value={true}>Active</MenuItem>
                            <MenuItem value={false}>Inactive</MenuItem>
                        </TextField>

                    </Box>
                    <Box
                        sx={{
                            p: 3,
                            borderTop: "1px solid #eee",
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 2
                        }}
                    >

                        <Button
                            variant="outlined"
                            onClick={() => setAddModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleSavePlan}
                            sx={{
                                bgcolor: PRIMARY_TEAL,
                                px: 4
                            }}>

                            {isEdit ? "Update Plan" : "Save Plan"}
                        </Button>
                    </Box>
                </Box>
            </Modal>
        </Box>
    );
};

export default ManagePlan;