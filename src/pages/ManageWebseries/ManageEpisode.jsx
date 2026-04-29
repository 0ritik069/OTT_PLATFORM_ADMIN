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
    AddCircle as AddCircleIcon,
    Upload as UploadIcon,
    Publish as PublishIcon
} from "@mui/icons-material";
import {
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from "@mui/material";
import { useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { baseUrl } from "../../components/features/BaseUrl";

const PRIMARY_TEAL = "#e49319";
const ManageEpisode = () => {
    const navigate = useNavigate();
    const { season_id } = useParams();
    const token = localStorage.getItem("login_token");
    const [episodes, setEpisodes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [search, setSearch] = useState("");
    const [rowsPerPage, setRowsPerPage] = useState(6);
    const [languages, setLanguages] = useState([]);
    const [uploadModalOpen, setUploadModalOpen] = useState(false);
    const [selectedEpisodeForUpload, setSelectedEpisodeForUpload] = useState(null);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [videoPreview, setVideoPreview] = useState(null);
    const [videoUploadData, setVideoUploadData] = useState({
        episode_id: "",
        language_id: "",
        videoEpisode: null
    });
    useEffect(() => {
        setPage(0);
    }, [search]);


    // fetch Episode List
    const fetchEpisode = async () => {
        setLoading(true);
        try {
            const response = await axios.post(`${baseUrl}web-series/seasons/episodes/list`, { season_id },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (response.data.success) {
                setEpisodes(Array.isArray(response.data.episodes) ? response.data.episodes : []);
            }
        } catch (error) {
            const errorMsg =
                error?.response?.data?.message || "Failed to fetch sub categories";
            Swal.fire("Error", errorMsg, "error");
        } finally {
            setLoading(false);
        }
    };

    /* Fetch Languages */
    const fetchLanguages = async () => {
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
            console.error("Failed to fetch languages", error);
        }
    };

    /* Open Upload Modal */
    const openUploadModal = (episode) => {
        setSelectedEpisodeForUpload(episode);
        setVideoUploadData({
            episode_id: episode.id,
            language_id: "",
            videoEpisode: null
        });
        setVideoPreview(null);
        setUploadModalOpen(true);
        fetchLanguages();
    };

    /* Handle Video Upload Form Changes */
    const handleVideoUploadChange = (e) => {
        const { name, value, files } = e.target;

        if (name === "videoEpisode" && files && files[0]) {
            const file = files[0];

            // Validate file type
            if (!file.type.startsWith('video/')) {
                Swal.fire("Error", "Please select a valid video file", "error");
                return;
            }

            setVideoUploadData(prev => ({
                ...prev,
                videoEpisode: file
            }));
            setVideoPreview(URL.createObjectURL(file));
        } else {
            setVideoUploadData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    /* Handle Video Upload Submit */
    const handleVideoUpload = async () => {
        // Validation
        if (!videoUploadData.language_id) {
            Swal.fire("Error", "Please select a language", "error");
            return;
        }
        if (!videoUploadData.videoEpisode) {
            Swal.fire("Error", "Please select a video file", "error");
            return;
        }

        try {
            setUploadLoading(true);

            const formData = new FormData();
            formData.append("episode_id", videoUploadData.episode_id);
            formData.append("language_id", videoUploadData.language_id);
            formData.append("videoEpisode", videoUploadData.videoEpisode);

            const response = await axios.post(
                `${baseUrl}web-series/seasons/episode/video/upload`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            if (response.data.success) {
                Swal.fire("Success", "Video uploaded successfully", "success");
                setUploadModalOpen(false);
                fetchEpisode();
            }
        } catch (error) {
            const errMsg = error?.response?.data?.message || "Failed to upload video";
            Swal.fire("Error", errMsg, "error");
        } finally {
            setUploadLoading(false);
        }
    };

    const handlePublishEpisode = async (episode) => {
        const result = await Swal.fire({
            title: "Publish Episode?",
            text: `Are you sure you want to publish "${episode.title}"?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#4caf50",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, publish it!",
            cancelButtonText: "Cancel"
        });

        if (result.isConfirmed) {
            try {
                Swal.fire({
                    title: "Publishing...",
                    text: "Please wait",
                    allowOutsideClick: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                const response = await axios.post(
                    `${baseUrl}web-series/seasons/episode/publish`,
                    {
                        episode_id: episode.id
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json"
                        }
                    }
                );
                if (response.data.success) {
                    Swal.fire({
                        title: "Published!",
                        text: `"${episode.title}" has been published successfully.`,
                        icon: "success",
                        timer: 2000,
                        showConfirmButton: false
                    });
                    fetchEpisode();
                } else {
                    Swal.fire("Error", response.data.message || "Failed to publish episode", "error");
                }
            } catch (error) {
                const errMsg = error?.response?.data?.message || "Failed to publish episode";
                Swal.fire("Error", errMsg, "error");
            }
        }
    };
    useEffect(() => {
        if (!token) {
            Swal.fire("Unauthorized", "Please Login Again", "warning");
            navigate("/")
        } else {
            fetchEpisode();
        }
    }, [season_id]);


    // Play video ( episode video api )

    const handleViewEpisode = async (episodeId) => {
        try {
            console.log("Sending Episode ID:", episodeId);
            const response = await axios.post(
                `${baseUrl}web-series/seasons/episodes/videos/list`,
                { episodeId: episodeId },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (response.data.success && response.data.data && response.data.data.length > 0) {
                const videoUrl = response.data.data[0]?.video_url;

                if (videoUrl) {
                    console.log("Final Video URL:", videoUrl);
                    window.open(videoUrl, "_blank");
                } else {
                    Swal.fire("Error", "Video URL is empty in the database", "error");
                }
            } else {
                Swal.fire("Not Found", "No video linked to this episode yet.", "info");
            }
        } catch (error) {
            const errorMsg = error?.response?.data?.message || "Failed to load video";
            Swal.fire("Error", errorMsg, "error");
        }
    };

    const handleChangePage = (event, newPage) => setPage(newPage);
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // search filter 

    const filteredData = (episodes || []).filter((item) => {
        const searchText = search.toLowerCase();

        const title = item?.title ? item.title.toLowerCase() : "";
        const description = item?.description ? item.description.toLowerCase() : "";
        const episodeNumber = item?.episodeNumber
            ? item.episodeNumber.toString().toLowerCase()
            : "";

        return (
            title.includes(searchText) ||
            description.includes(searchText) ||
            episodeNumber.includes(searchText)
        );
    });

    return (
        <Box sx={{ p: 3, backgroundColor: "#f8f9fa" }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: "#2c3e50", mb: 3 }}>
                Manage Episode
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
                    Add Episode
                </Button>
            </Box>

            {/*  TABLE  */}
            <TableContainer component={Paper} sx={{ borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: PRIMARY_TEAL }}>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>SR No.</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Title</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Episode No.</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Description</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Play Video</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                                    <CircularProgress sx={{ color: PRIMARY_TEAL }} />
                                </TableCell>
                            </TableRow>
                        ) : filteredData.length > 0 ? (
                            filteredData
                                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                .map((item, index) => (
                                    <TableRow key={item.id} hover>
                                        <TableCell >{page * rowsPerPage + index + 1}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.title || "NA"}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.episodeNumber || "NA"}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.description || "NA"}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}><IconButton sx={{ color: PRIMARY_TEAL }}>
                                            <VisibilityIcon
                                                onClick={() => handleViewEpisode(item.id)}
                                            />
                                        </IconButton>
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                                <IconButton 
                                                    sx={{ color: PRIMARY_TEAL }}
                                                    onClick={() => openUploadModal(item)}
                                                    title="Upload Video"
                                                >
                                                    <UploadIcon />
                                                </IconButton>
                                                <Typography sx={{ mx: 1, color: "#ccc" }}>|</Typography>
                                                <IconButton 
                                                    sx={{ color: "green" }}
                                                    onClick={() => handlePublishEpisode(item)}
                                                    title="Publish Episode"
                                                >
                                                    <PublishIcon />
                                                </IconButton>
                                                <Typography sx={{ mx: 1, color: "#ccc" }}>|</Typography>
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
                                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                                    No Episode Found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {/*  PAGINATION  */}
                <TablePagination
                    rowsPerPageOptions={[4, 6, 8, 10, 15, 25]}
                    component="div"
                    count={episodes.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </TableContainer>

            {/* VIDEO UPLOAD MODAL */}
            <Modal
                open={uploadModalOpen}
                onClose={() => !uploadLoading && setUploadModalOpen(false)}
            >
                <Box sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 500,
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    boxShadow: 24,
                    p: 4,
                }}>
                    <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
                        Upload Video for: {selectedEpisodeForUpload?.title}
                    </Typography>

                    <FormControl fullWidth sx={{ mb: 3 }}>
                        <InputLabel>Language</InputLabel>
                        <Select
                            name="language_id"
                            value={videoUploadData.language_id}
                            label="Language"
                            onChange={handleVideoUploadChange}
                        >
                            {languages.map((lang) => (
                                <MenuItem key={lang._id} value={lang._id}>
                                    {lang.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Box sx={{ mb: 3 }}>
                        <Button
                            variant="outlined"
                            component="label"
                            fullWidth
                            startIcon={<UploadIcon />}
                            sx={{
                                py: 1.5,
                                borderStyle: 'dashed',
                                color: PRIMARY_TEAL,
                                borderColor: PRIMARY_TEAL,
                                '&:hover': {
                                    borderColor: '#d9a843',
                                    bgcolor: 'rgba(228, 147, 25, 0.04)'
                                }
                            }}
                        >
                            Select Video File
                            <input
                                type="file"
                                hidden
                                name="videoEpisode"
                                accept="video/*"
                                onChange={handleVideoUploadChange}
                            />
                        </Button>
                        {videoUploadData.videoEpisode && (
                            <Typography variant="caption" sx={{ mt: 1, display: 'block', color: 'green' }}>
                                File selected: {videoUploadData.videoEpisode.name}
                            </Typography>
                        )}
                    </Box>

                    {videoPreview && (
                        <Box sx={{ mb: 3, width: '100%', borderRadius: 1, overflow: 'hidden', bgcolor: '#000' }}>
                            <video
                                src={videoPreview}
                                controls
                                style={{ width: '100%', display: 'block' }}
                            />
                        </Box>
                    )}

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button
                            onClick={() => setUploadModalOpen(false)}
                            disabled={uploadLoading}
                            sx={{ color: '#666' }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleVideoUpload}
                            disabled={uploadLoading}
                            sx={{
                                bgcolor: PRIMARY_TEAL,
                                '&:hover': { bgcolor: '#d9a843' }
                            }}
                        >
                            {uploadLoading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : "Upload Video"}
                        </Button>
                    </Box>
                </Box>
            </Modal>

        </Box>
    )
}

export default ManageEpisode