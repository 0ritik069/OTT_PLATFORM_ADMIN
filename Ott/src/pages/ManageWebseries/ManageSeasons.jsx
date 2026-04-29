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
    Visibility as VisibilityIcon,
    Search as SearchIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    AddCircle as AddCircleIcon
} from "@mui/icons-material";
import { useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { baseUrl } from "../../components/features/BaseUrl";

const PRIMARY_TEAL = "#e49319";

const ManageSeasons = () => {
    const navigate = useNavigate();
    const { content_id } = useParams();
    const token = localStorage.getItem("login_token");
    const [seasons, setSeasons] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [search, setSearch] = useState("");
    const [rowsPerPage, setRowsPerPage] = useState(6);
    useEffect(() => {
            setPage(0);
        }, [search]);

    // Fetch Seasons list 

    const fetchSeasons = async () => {
        setLoading(true);
        try {
            const response = await axios.post(`${baseUrl}web-series/seasons/list`,
                { content_id },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (response.data.success) {
                setSeasons(Array.isArray(response.data.seasons) ? response.data.seasons : []);
            }
        } catch (error) {
            const errorMsg =
                error?.response?.data?.message || "Failed to fetch season";
            Swal.fire("Error", errorMsg, "error");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        if (!token) {
            Swal.fire("Unauthorized", "Please Login Again", "warning");
            navigate("/")
        } else {
            fetchSeasons();
        }
    }, [content_id]);

    // View Episode List

    const handleViewEpisode = (season_id) => {
        navigate(`/admin/manage-episode/${season_id}`);
    }

    const handleChangePage = (event, newPage) => setPage(newPage);
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // search filter 

    const filteredData = (seasons || []).filter((item) => {
        const searchText = search.toLowerCase();

        const title = item?.title ? item.title.toLowerCase() : "";
        const status = item?.status ? item.status.toLowerCase() : "";
        const seasonNumber = item?.seasonNumber
            ? item.seasonNumber.toString().toLowerCase()
            : "";

        return (
            title.includes(searchText) ||
            status.includes(searchText) ||
            seasonNumber.includes(searchText)
        );
    });
    return (
        <Box sx={{ p: 3, backgroundColor: "#f8f9fa" }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: "#2c3e50", mb: 3 }}>
                Manage Seasons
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
                    placeholder="Search"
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
                // onClick={() => setAddModalOpen(true)}
                >
                    Add Season
                </Button>
            </Box>

            {/*  TABLE  */}
            <TableContainer component={Paper} sx={{ borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: PRIMARY_TEAL }}>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>SR No.</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Title</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Season No.</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Status</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Total Episode</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>View Episode</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Actions</TableCell>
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
                                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                .map((item, index) => (
                                    <TableRow key={item._id} hover>
                                        <TableCell >{page * rowsPerPage + index + 1}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.title || "NA"}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.seasonNumber || "NA"}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.status || "NA"}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.episodeCount || "NA"}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}><IconButton sx={{ color: PRIMARY_TEAL }}>
                                            <VisibilityIcon
                                            onClick={() => handleViewEpisode(item._id)}
                                            />
                                        </IconButton>
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                                <IconButton sx={{ color: PRIMARY_TEAL }}>
                                                    <EditIcon
                                                    // onClick={() => handleEditLanguage(item._id)}
                                                    />
                                                </IconButton>
                                                <Typography sx={{ mx: 1, color: "#ccc" }}>|</Typography>
                                                <IconButton size="small" sx={{ color: 'red' }}
                                                // onClick={() => handleDelete(item._id)}
                                                >
                                                    <DeleteIcon fontSize="medium" />
                                                </IconButton>
                                            </Box>
                                        </TableCell>

                                    </TableRow>
                                ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
                                    No Season Found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {/*  PAGINATION  */}
                <TablePagination
                    rowsPerPageOptions={[4, 6, 8, 10, 15, 25]}
                    component="div"
                    count={seasons.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </TableContainer>

        </Box>
    )
}

export default ManageSeasons