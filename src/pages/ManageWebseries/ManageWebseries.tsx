import React, { useState, useEffect } from 'react'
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
    Avatar,
    IconButton,
    Button,
    TablePagination,
    CircularProgress,
    Modal,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    List,
    ListItem,
    ListItemText,
    Divider,
    Tooltip,
} from "@mui/material";
import {
    Search as SearchIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    AddCircle as AddCircleIcon,
    Visibility as VisibilityIcon,
    ExpandMore as ExpandMoreIcon,
    Folder as FolderIcon,
    PlayCircle as PlayCircleIcon,
    Upload as UploadIcon,
    Movie as MovieIcon,
    Add as AddIcon,
    Publish as PublishIcon
} from "@mui/icons-material";
import axios from "axios";
import Swal from "sweetalert2";
import { baseUrl } from "../../components/features/BaseUrl";
import { useNavigate } from "react-router-dom";

const PRIMARY_TEAL = "#e49319";

// ==================== INTERFACES ====================

interface WebSeries {
    _id: string;
    title: string;
    description?: string;
    release_date?: string;
    age_rating?: string;
    status?: string;
    poster_url?: string;
    poster?: string;
    is_premium?: boolean;
    type?: string;
    categories?: string[] | string;
    main_category?: string;
    Trailers?: Trailer[];
}

interface Season {
    _id: string;
    content_id: string;
    season_number: string;
    title: string;
    episodes?: Episode[];
    episodeCount?: number;
    status?: string;
    createdAt?: string;
}

interface Episode {
    _id: string;
    season_id: string;
    episode_number: string;
    title: string;
    description?: string;
}

interface Trailer {
    _id: string;
    video: string;
    language?: string;
    languageCode?: string;
    duration?: string;
}

interface Category {
    _id: string;
    name: string;
    status?: string;
}

interface Language {
    _id: string;
    name: string;
    code?: string;
}

interface WebSeriesFormData {
    title: string;
    description: string;
    release_date: string;
    age_rating: string;
    is_premium: boolean;
    categories: string[];
    main_category: string;
    type: string;
    poster: File | null;
    status: string;
}

interface SeasonFormData {
    content_id: string;
    season_number: string;
    title: string;
}

interface EpisodeFormData {
    content_id: string;
    season_id: string;
    episode_number: string;
    title: string;
    description: string;
}

interface TrailerUploadData {
    content_id: string;
    language_id: string;
    duration: string;
    videoTrailer: File | null;
}

// ==================== COMPONENT ====================

const ManageWebSeries = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem("login_token");

    // ==================== STATE: List & Pagination ====================
    const [webSeries, setWebSeries] = useState<WebSeries[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [search, setSearch] = useState<string>("");
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(6);
    const [totalCount, setTotalCount] = useState<number>(0);

    // ==================== STATE: Add/Edit Modal ====================
    const [modalOpen, setModalOpen] = useState<boolean>(false);
    const [isEdit, setIsEdit] = useState<boolean>(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [formData, setFormData] = useState<WebSeriesFormData>({
        title: "",
        description: "",
        release_date: "",
        age_rating: "",
        is_premium: false,
        categories: [],
        main_category: "",
        type: "695f374aded78361b7a79eb0",
        poster: null,
        status: "active",
    });
    const [posterPreview, setPosterPreview] = useState<string | null>(null);
    const [saveLoading, setSaveLoading] = useState<boolean>(false);

    // ==================== STATE: Categories ====================
    const [mainCategories, setMainCategories] = useState<Category[]>([]);
    const [subCategories, setSubCategories] = useState<Category[]>([]);
    const [selectedMainCategory, setSelectedMainCategory] = useState<string>("");

    // ==================== STATE: View Modal ====================
    const [viewModalOpen, setViewModalOpen] = useState<boolean>(false);
    const [selectedWebSeries, setSelectedWebSeries] = useState<WebSeries | null>(null);
    const [viewLoading, setViewLoading] = useState<boolean>(false);

    // ==================== STATE: Season Management Modal ====================
    const [seasonModalOpen, setSeasonModalOpen] = useState<boolean>(false);
    const [selectedSeriesForSeason, setSelectedSeriesForSeason] = useState<WebSeries | null>(null);
    const [seasons, setSeasons] = useState<Season[]>([]);
    const [seasonLoading, setSeasonLoading] = useState<boolean>(false);
    const [seasonForm, setSeasonForm] = useState<SeasonFormData>({
        content_id: "",
        season_number: "",
        title: "",
    });
    const [isEditSeason, setIsEditSeason] = useState<boolean>(false);
    const [editSeasonId, setEditSeasonId] = useState<string | null>(null);
    const [seasonFormOpen, setSeasonFormOpen] = useState<boolean>(false);

    // ==================== STATE: Episode Management ====================
    const [showEpisodeForm, setShowEpisodeForm] = useState<boolean>(false);
    const [episodes, setEpisodes] = useState<Episode[]>([]);
    const [episodeModalOpen, setEpisodeModalOpen] = useState<boolean>(false);
    const [episodeForm, setEpisodeForm] = useState<EpisodeFormData>({
        content_id: "",
        season_id: "",
        episode_number: "",
        title: "",
        description: "",
    });
    const [selectedSeasonForEpisode, setSelectedSeasonForEpisode] = useState<Season | null>(null);
    const [isEditEpisode, setIsEditEpisode] = useState<boolean>(false);
    const [editEpisodeId, setEditEpisodeId] = useState<string | null>(null);
    const [expandedSeason, setExpandedSeason] = useState<string | null>(null);

    // ==================== STATE: Trailer Upload Modal ====================
    const [trailerModalOpen, setTrailerModalOpen] = useState<boolean>(false);
    const [selectedSeriesForTrailer, setSelectedSeriesForTrailer] = useState<WebSeries | null>(null);
    const [languages, setLanguages] = useState<Language[]>([]);
    const [trailerData, setTrailerData] = useState<TrailerUploadData>({
        content_id: "",
        language_id: "",
        duration: "",
        videoTrailer: null,
    });
    const [trailerLoading, setTrailerLoading] = useState<boolean>(false);

    // ==================== STATE: Episode Video Upload ====================
    const [episodeVideoUploadModalOpen, setEpisodeVideoUploadModalOpen] = useState<boolean>(false);
    const [selectedEpisodeForVideo, setSelectedEpisodeForVideo] = useState<Episode | null>(null);
    const [episodeVideoData, setEpisodeVideoData] = useState({
        episode_id: "",
        language_id: "",
        videoEpisode: null as File | null
    });
    const [episodeVideoLoading, setEpisodeVideoLoading] = useState<boolean>(false);
    const [episodeVideoPreview, setEpisodeVideoPreview] = useState<string | null>(null);

    // ==================== EFFECTS ====================

    useEffect(() => {
        setPage(0);
    }, [search]);

    useEffect(() => {
        if (!token) {
            Swal.fire("Unauthorized", "Please Login again", "warning");
            navigate("/");
        } else {
            fetchWebSeries();
            fetchMainCategories();
            fetchLanguages();
        }
    }, [page, rowsPerPage, search]);

    // ==================== API FUNCTIONS: Web Series ====================

    const fetchWebSeries = async () => {
        setLoading(true);
        try {
            const response = await axios.post(
                `${baseUrl}web-series/list`,
                {
                    search: search,
                    page: page + 1,
                    limit: rowsPerPage,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            if (response.data.success) {
                setWebSeries(response.data.data);
                setTotalCount(response.data.totalCount || response.data.data.length);
            }
        } catch (error: any) {
            const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to fetch Web Series List";
            Swal.fire("Error", errMsg, "error");
        } finally {
            setLoading(false);
        }
    };

    const fetchWebSeriesById = async (webSeriesId: string) => {
        try {
            setViewLoading(true);
            const response = await axios.post(
                `${baseUrl}web-series/details`,
                { webSeriesId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setSelectedWebSeries({
                    ...response.data.series,
                    Trailers: response.data.Trailers || [],
                });
                setViewModalOpen(true);
            }
        } catch (error: any) {
            const errorMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to fetch Web Series Details";
            Swal.fire("Error", errorMsg, "error");
        } finally {
            setViewLoading(false);
        }
    };

 const handleSave = async () => {
    // Validation
    if (!formData.title.trim()) {
        Swal.fire("Error", "Title is required", "error");
        return;
    }
    if (!formData.release_date) {
        Swal.fire("Error", "Release Date is required", "error");
        return;
    }
    if (!formData.age_rating) {
        Swal.fire("Error", "Age Rating is required", "error");
        return;
    }
    if (formData.categories.length === 0) {
        Swal.fire("Error", "At least one Sub Category is required", "error");
        return;
    }
    if (!isEdit && !formData.poster) {
        Swal.fire("Error", "Poster is required for new Web Series", "error");
        return;
    }

    setSaveLoading(true);
    try {
        const formDataToSend = new FormData();
        
        // 👈 FIXED: Use contentId for update (as per API spec)
        if (isEdit && editId) {
            formDataToSend.append("contentId", editId);
        }
        
        formDataToSend.append("title", formData.title);
        formDataToSend.append("description", formData.description);
        formDataToSend.append("release_date", formData.release_date);
        formDataToSend.append("age_rating", formData.age_rating);
        formDataToSend.append("Is_premium", String(formData.is_premium)); // 👈 FIXED: Capital I
        formDataToSend.append("categories", JSON.stringify(formData.categories));
        formDataToSend.append("main_category", formData.main_category);

        if (formData.poster) {
            formDataToSend.append("posterSeries", formData.poster);
        }

        const url = isEdit ? `${baseUrl}web-series/update` : `${baseUrl}web-series/create`;

        const response = await axios.post(url, formDataToSend, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
            },
        });

        if (response.data.success) {
            Swal.fire("Success", isEdit ? "Web Series updated successfully" : "Web Series created successfully", "success");
            closeModal();
            fetchWebSeries();
        }
    } catch (error: any) {
        const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to save Web Series";
        Swal.fire("Error", errMsg, "error");
    } finally {
        setSaveLoading(false);
    }
};


const handleUpdateSeason = async () => {
    if (!seasonForm.season_number.trim()) {
        Swal.fire("Error", "Season Number is required", "error");
        return;
    }
    if (!seasonForm.title.trim()) {
        Swal.fire("Error", "Season Title is required", "error");
        return;
    }

    try {
        const response = await axios.post(
            `${baseUrl}web-series/seasons/update`,
            {
                season_id: editSeasonId,
                season_number: seasonForm.season_number,
                title: seasonForm.title,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        if (response.data.success) {
            Swal.fire("Success", "Season updated successfully", "success");
            resetSeasonForm();
            if (selectedSeriesForSeason) {
                fetchSeasons(selectedSeriesForSeason._id);
            }
        }
    } catch (error: any) {
        const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to update season";
        Swal.fire("Error", errMsg, "error");
    }
};



const handleUpdateEpisode = async () => {
    if (!episodeForm.episode_number.trim()) {
        Swal.fire("Error", "Episode Number is required", "error");
        return;
    }
    if (!episodeForm.title.trim()) {
        Swal.fire("Error", "Episode Title is required", "error");
        return;
    }

    try {
        const response = await axios.post(
            `${baseUrl}web-series/seasons/episode/update`,
            {
                episode_id: editEpisodeId,
                episode_number: episodeForm.episode_number,
                title: episodeForm.title,
                description: episodeForm.description || "",
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        if (response.data.success) {
            Swal.fire("Success", "Episode updated successfully", "success");
            resetEpisodeForm();
            // Refresh episodes list
            if (selectedSeasonForEpisode) {
                fetchEpisodes(selectedSeasonForEpisode._id);
            }
        }
    } catch (error: any) {
        const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to update episode";
        Swal.fire("Error", errMsg, "error");
    }
};


    const handleDelete = async (id: string) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e49319",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        });

        if (result.isConfirmed) {
            try {
                const response = await axios.post(`${baseUrl}web-series/delete`, {
                    content_id: id,
                },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        }
                    },
                );

                if (response.data.success) {
                    Swal.fire("Deleted!", "Web Series has been deleted.", "success");
                    fetchWebSeries();
                }
            } catch (error: any) {
                const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to delete Web Series";
                Swal.fire("Error", errMsg, "error");
            }
        }
    };


    /* Handle Status Update for Web Series */
    const handleStatus = async (series: WebSeries, newStatus: string) => {
        const validStatuses = ["DRAFT", "TRAILER_ONLY", "UPCOMING", "READY", "PUBLISHED"];

        if (!validStatuses.includes(newStatus)) {
            Swal.fire("Error", "Invalid status value", "error");
            return;
        }

        const statusLabels: Record<string, string> = {
            "DRAFT": "Draft",
            "TRAILER_ONLY": "Trailer Only",
            "UPCOMING": "Upcoming",
            "READY": "Ready",
            "PUBLISHED": "Published"
        };

        const statusColors: Record<string, string> = {
            "DRAFT": "#9e9e9e",
            "TRAILER_ONLY": "#ff9800",
            "UPCOMING": "#2196f3",
            "READY": "#4caf50",
            "PUBLISHED": "#4caf50"
        };

        const result = await Swal.fire({
            title: `Update Status to ${statusLabels[newStatus]}?`,
            text: `Are you sure you want to change "${series.title}" status to ${statusLabels[newStatus]}?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: statusColors[newStatus],
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, update it!",
            cancelButtonText: "Cancel"
        });

        if (result.isConfirmed) {
            try {
                Swal.fire({
                    title: "Updating...",
                    text: "Please wait",
                    allowOutsideClick: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                const response = await axios.post(
                    `${baseUrl}updateContentStatus`,
                    {
                        content_id: series._id,
                        status: newStatus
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
                        title: "Updated!",
                        text: `"${series.title}" status changed to ${statusLabels[newStatus]}`,
                        icon: "success",
                        timer: 2000,
                        showConfirmButton: false
                    });
                    fetchWebSeries(); // Refresh the list
                } else {
                    Swal.fire("Error", response.data.message || "Failed to update status", "error");
                }
            } catch (error: any) {
                const errMsg = error?.response?.data?.message ||
                    error?.response?.data?.error ||
                    "Failed to update status";
                Swal.fire("Error", errMsg, "error");
            }
        }
    };

    // ==================== API FUNCTIONS: Categories ====================

    const fetchMainCategories = async () => {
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
                setMainCategories(response.data.data);
            }
        } catch (error: any) {
            console.error("Failed to fetch main categories", error);
        }
    };

    // Update fetchSubCategories to accept single ID:
    const fetchSubCategories = async (categoryId: string) => {
        try {
            const response = await axios.post(
                `${baseUrl}category/main/sub`,
                { categoryId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            if (response.data.success) {
                setSubCategories(response.data.data);
            }
        } catch (error: any) {
            console.error("Failed to fetch sub categories", error);
        }
    };

    // ==================== API FUNCTIONS: Seasons ====================

    // ==================== API FUNCTIONS: Seasons ====================

    const fetchSeasons = async (contentId: string) => {
        setSeasonLoading(true);
        try {
            const response = await axios.post(
                `${baseUrl}web-series/seasons/list`,
                { content_id: contentId },  // Yeh format sahi hai
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log("Seasons API Response:", response.data); // Debug ke liye

            if (response.data.success) {
                // Backend response mein 'seasons' array hai na ki 'data'
                const seasonsData = response.data.seasons || response.data.data || [];

                // Season data ko interface ke hisaab se map karein
                const mappedSeasons: Season[] = seasonsData.map((season: any) => ({
                    _id: season.id || season._id,  // Backend 'id' bhej raha hai, '_id' nahi
                    content_id: contentId,
                    season_number: String(season.seasonNumber || season.season_number || ""),
                    title: season.title || "",
                    episodeCount: season.episodeCount || 0,
                    status: season.status || "",
                    createdAt: season.createdAt
                }));

                setSeasons(mappedSeasons);
            } else {
                setSeasons([]);
            }
        } catch (error: any) {
            console.error("Fetch Seasons Error:", error);
            const errMsg = error?.response?.data?.message || "Failed to fetch seasons";
            Swal.fire("Error", errMsg, "error");
            setSeasons([]);
        } finally {
            setSeasonLoading(false);
        }
    };

    const handleSaveSeason = async () => {
        if (!seasonForm.season_number.trim()) {
            Swal.fire("Error", "Season Number is required", "error");
            return;
        }
        if (!seasonForm.title.trim()) {
            Swal.fire("Error", "Season Title is required", "error");
            return;
        }

        try {
            const response = await axios.post(
                `${baseUrl}web-series/seasons/create`,
                {
                    content_id: selectedSeriesForSeason?._id,
                    season_number: seasonForm.season_number,
                    title: seasonForm.title,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response.data.success) {
                Swal.fire("Success", "Season created successfully", "success");
                resetSeasonForm();
                if (selectedSeriesForSeason) {
                    fetchSeasons(selectedSeriesForSeason._id);
                }
            }
        } catch (error: any) {
            const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to save season";
            Swal.fire("Error", errMsg, "error");
        }
    };

    const handleDeleteSeason = async (seasonId: string) => {
        const result = await Swal.fire({
            title: "Delete Season?",
            text: "All episodes in this season will also be affected!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e49319",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        });

        if (result.isConfirmed) {
            try {
                const response = await axios.post(`${baseUrl}web-series/seasons/delete`,
                    {
                        season_id: seasonId,
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },

                    });

                if (response.data.success) {
                    Swal.fire("Deleted!", "Season has been deleted.", "success");
                    if (selectedSeriesForSeason) {
                        fetchSeasons(selectedSeriesForSeason._id);
                    }
                }
            } catch (error: any) {
                const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to delete season";
                Swal.fire("Error", errMsg, "error");
            }
        }
    };

    // ==================== API FUNCTIONS: Episodes ====================

    const fetchEpisodes = async (seasonId: string) => {
        try {
            const response = await axios.post(
                `${baseUrl}web-series/seasons/episodes/list`,
                { season_id: seasonId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            if (response.data.success) {
                // Backend may return data in 'episodes' property
                const episodesData = response.data.episodes || response.data.data || [];

                // Map the data to ensure episodes have a consistent _id field
                const mappedEpisodes: Episode[] = episodesData.map((ep: any) => ({
                    ...ep,
                    _id: ep._id || ep.id // Ensure we have _id from either source
                }));

                setEpisodes(mappedEpisodes);
            }
        } catch (error: any) {
            setEpisodes([]);
        }
    };

    const handleSaveEpisode = async () => {
        if (!episodeForm.episode_number.trim()) {
            Swal.fire("Error", "Episode Number is required", "error");
            return;
        }
        if (!episodeForm.title.trim()) {
            Swal.fire("Error", "Episode Title is required", "error");
            return;
        }

        try {
            console.log("Creating episode with:", {
                content_id: selectedSeriesForSeason?._id,
                season_id: selectedSeasonForEpisode?._id,
                episode_number: episodeForm.episode_number,
                title: episodeForm.title,
                description: episodeForm.description
            });

            // YE SAHI API CALL HAI - Episode Create API
            const response = await axios.post(
                `${baseUrl}web-series/seasons/episode/create`,
                {
                    content_id: selectedSeriesForSeason?._id,
                    season_id: selectedSeasonForEpisode?._id,
                    episode_number: episodeForm.episode_number,
                    title: episodeForm.title,
                    description: episodeForm.description || "",
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response.data.success) {
                Swal.fire("Success", "Episode created successfully", "success");
                resetEpisodeForm();
                // Refresh episodes list
                if (selectedSeasonForEpisode) {
                    fetchEpisodes(selectedSeasonForEpisode._id);
                }
            }
        } catch (error: any) {
            console.error("Episode creation error:", error);
            const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to create episode";
            Swal.fire("Error", errMsg, "error");
        }
    };


    const handleDeleteEpisode = async (episodeId: string) => {
        const result = await Swal.fire({
            title: "Delete Episode?",
            text: "This action cannot be undone!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e49319",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        });

        if (result.isConfirmed) {
            try {
                const response = await axios.post(`${baseUrl}web-series/seasons/episodes/delete`, {

                    episode_id: episodeId,
                },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                    }

                );

                if (response.data.success) {
                    Swal.fire("Deleted!", "Episode has been deleted.", "success");
                    if (selectedSeasonForEpisode) {
                        fetchEpisodes(selectedSeasonForEpisode._id);
                    }
                }
            } catch (error: any) {
                const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to delete episode";
                Swal.fire("Error", errMsg, "error");
            }
        }
    };

    // ==================== HANDLER FUNCTIONS: Episode Video Upload ====================

    const openEpisodeVideoUploadModal = (episode: Episode) => {
        setSelectedEpisodeForVideo(episode);
        setEpisodeVideoData({
            episode_id: episode._id,
            language_id: "",
            videoEpisode: null
        });
        setEpisodeVideoPreview(null);
        setEpisodeVideoUploadModalOpen(true);
        // Languages are already fetched globally in useEffect
    };

    const handleEpisodeVideoUploadChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
        const { name, value } = e.target;

        if (name === "videoEpisode") {
            const files = (e.target as HTMLInputElement).files;
            if (files && files[0]) {
                const file = files[0];
                if (!file.type.startsWith('video/')) {
                    Swal.fire("Error", "Please select a valid video file", "error");
                    return;
                }
                setEpisodeVideoData(prev => ({ ...prev, videoEpisode: file }));
                setEpisodeVideoPreview(URL.createObjectURL(file));
            }
        } else {
            setEpisodeVideoData(prev => ({ ...prev, [name as string]: value }));
        }
    };

    const handleEpisodeVideoUpload = async () => {
        if (!episodeVideoData.language_id) {
            Swal.fire("Error", "Language is required", "error");
            return;
        }
        if (!episodeVideoData.videoEpisode) {
            Swal.fire("Error", "Video file is required", "error");
            return;
        }

        setEpisodeVideoLoading(true);
        try {
            const formDataToSend = new FormData();
            formDataToSend.append("episode_id", episodeVideoData.episode_id);
            formDataToSend.append("language_id", episodeVideoData.language_id);
            formDataToSend.append("videoEpisode", episodeVideoData.videoEpisode);

            const response = await axios.post(
                `${baseUrl}web-series/seasons/episode/video/upload`,
                formDataToSend,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            if (response.data.success) {
                Swal.fire("Success", "Episode video uploaded successfully", "success");
                setEpisodeVideoUploadModalOpen(false);
                if (selectedSeasonForEpisode) {
                    fetchEpisodes(selectedSeasonForEpisode._id);
                }
            }
        } catch (error: any) {
            const errMsg = error?.response?.data?.message || "Failed to upload video";
            Swal.fire("Error", errMsg, "error");
        } finally {
            setEpisodeVideoLoading(false);
        }
    };

    const handlePublishEpisodeDirectly = async (episode: Episode) => {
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
                        episode_id: episode._id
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
                    if (selectedSeasonForEpisode) {
                        fetchEpisodes(selectedSeasonForEpisode._id);
                    }
                } else {
                    Swal.fire("Error", response.data.message || "Failed to publish episode", "error");
                }
            } catch (error: any) {
                const errMsg = error?.response?.data?.message || "Failed to publish episode";
                Swal.fire("Error", errMsg, "error");
            }
        }
    };

    const handleViewEpisodeVideo = async (episodeId: string) => {
        try {
            console.log("Fetching Video for Episode ID:", episodeId);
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
                    window.open(videoUrl, "_blank");
                } else {
                    Swal.fire("Error", "Video URL is empty in the database", "error");
                }
            } else {
                Swal.fire("Not Found", "No video linked to this episode yet.", "info");
            }
        } catch (error: any) {
            const errorMsg = error?.response?.data?.message || "Failed to load video";
            Swal.fire("Error", errorMsg, "error");
        }
    };

    // ==================== API FUNCTIONS: Trailer ====================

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
        } catch (error: any) {
            console.error("Failed to fetch languages", error);
        }
    };

    const handleTrailerUpload = async () => {
        if (!trailerData.language_id) {
            Swal.fire("Error", "Language is required", "error");
            return;
        }
        if (!trailerData.duration.trim()) {
            Swal.fire("Error", "Duration is required", "error");
            return;
        }
        if (!trailerData.videoTrailer) {
            Swal.fire("Error", "Video file is required", "error");
            return;
        }

        setTrailerLoading(true);
        try {
            const formDataToSend = new FormData();
            formDataToSend.append("content_id", trailerData.content_id);
            formDataToSend.append("language_id", trailerData.language_id);
            formDataToSend.append("duration", trailerData.duration);
            formDataToSend.append("videoTrailer", trailerData.videoTrailer);

            const response = await axios.post(
                `${baseUrl}web-series/trailer/upload`,
                formDataToSend,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            if (response.data.success) {
                Swal.fire("Success", "Trailer uploaded successfully", "success");
                closeTrailerModal();
            }
        } catch (error: any) {
            const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to upload trailer";
            Swal.fire("Error", errMsg, "error");
        } finally {
            setTrailerLoading(false);
        }
    };

    // ==================== HANDLER FUNCTIONS ====================

    const openAddModal = () => {
        setIsEdit(false);
        setEditId(null);
        setFormData({
            title: "",
            description: "",
            release_date: "",
            age_rating: "",
            is_premium: false,
            categories: [],
            main_category: "",
            type: "695f374aded78361b7a79eb0",
            poster: null,
            status: "active",
        });
        setPosterPreview(null);
        setSelectedMainCategory("");
        setSubCategories([]);
        setModalOpen(true);
    };

    const openEditModal = (series: WebSeries) => {
        setIsEdit(true);
        setEditId(series._id);

        const mainCat = series.main_category || "";

        setFormData({
            title: series.title || "",
            description: series.description || "",
            release_date: series.release_date || "",
            age_rating: series.age_rating || "",
            is_premium: series.is_premium || false,
            categories: Array.isArray(series.categories) ? series.categories : [],
            main_category: mainCat,
            type: series.type || "695f374aded78361b7a79eb0",
            poster: null,
            status: series.status || "active",
        });

        setSelectedMainCategory(mainCat); // Set single main category

        // Fetch sub categories if main category exists
        if (mainCat) {
            fetchSubCategories(mainCat);
        }

        setPosterPreview(series.poster_url || null);
        setModalOpen(true);
    };
    const closeModal = () => {
        setModalOpen(false);
        setPosterPreview(null);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handlePosterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFormData((prev) => ({ ...prev, poster: file }));
            const reader = new FileReader();
            reader.onloadend = () => {
                setPosterPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleMainCategoryChange = (e: any) => {
        const mainCatId = e.target.value as string;
        setSelectedMainCategory(mainCatId);

        // Reset sub categories when main category changes
        setFormData((prev) => ({
            ...prev,
            main_category: mainCatId,
            categories: [] // Clear sub categories
        }));

        // Fetch sub categories
        if (mainCatId) {
            fetchSubCategories(mainCatId);
        } else {
            setSubCategories([]);
        }
    };

    const handleSubCategoryChange = (e: any) => {
        const value = e.target.value as string[];
        setFormData((prev) => ({ ...prev, categories: value }));
    };

    const openSeasonModal = (series: WebSeries) => {
        setSelectedSeriesForSeason(series);
        setSeasonModalOpen(true);
        fetchSeasons(series._id);
    };

    const closeSeasonModal = () => {
        setSeasonModalOpen(false);
        setSelectedSeriesForSeason(null);
        setSeasons([]);
        resetSeasonForm();
    };

    const resetSeasonForm = () => {
        setSeasonForm({
            content_id: "",
            season_number: "",
            title: "",
        });
        setIsEditSeason(false);
        setEditSeasonId(null);
        setSeasonFormOpen(false);
    };

    const openAddSeason = () => {
        setIsEditSeason(false);
        setEditSeasonId(null);
        setSeasonForm({
            content_id: selectedSeriesForSeason?._id || "",
            season_number: String(seasons.length + 1),
            title: "",
        });
        setSeasonFormOpen(true);
    };

    const openEditSeason = (season: Season) => {
        setIsEditSeason(true);
        setEditSeasonId(season._id);
        setSeasonForm({
            content_id: season.content_id,
            season_number: season.season_number,
            title: season.title,
        });
        setSeasonFormOpen(true);
    };

    const handleSeasonInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSeasonForm((prev) => ({ ...prev, [name]: value }));
    };

    const openEpisodeModal = (season: Season) => {
        setSelectedSeasonForEpisode(season);
        setEpisodeModalOpen(true);
        fetchEpisodes(season._id);
    };

    const closeEpisodeModal = () => {
        setEpisodeModalOpen(false);
        setSelectedSeasonForEpisode(null);
        setEpisodes([]);
        resetEpisodeForm();
    };

    const resetEpisodeForm = () => {
        setEpisodeForm({
            content_id: selectedSeriesForSeason?._id || "",
            season_id: selectedSeasonForEpisode?._id || "",
            episode_number: "",
            title: "",
            description: "",
        });
        setIsEditEpisode(false);
        setEditEpisodeId(null);
        setShowEpisodeForm(false); // Form hide karo
    };

    const openAddEpisode = () => {
        setIsEditEpisode(false);
        setEditEpisodeId(null);
        setShowEpisodeForm(true); // Form show karo
        setEpisodeForm({
            content_id: selectedSeriesForSeason?._id || "",
            season_id: selectedSeasonForEpisode?._id || "",
            episode_number: String(episodes.length + 1),
            title: "",
            description: "",
        });
    };

    const openEditEpisode = (episode: Episode) => {
        setIsEditEpisode(true);
        setEditEpisodeId(episode._id);
        setShowEpisodeForm(true); // Form show karo
        setEpisodeForm({
            content_id: selectedSeriesForSeason?._id || "",
            season_id: selectedSeasonForEpisode?._id || "",
            episode_number: episode.episode_number,
            title: episode.title,
            description: episode.description || "",
        });
    };

    const handleEpisodeInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setEpisodeForm((prev) => ({ ...prev, [name]: value }));
    };

    const openTrailerModal = (series: WebSeries) => {
        setSelectedSeriesForTrailer(series);
        setTrailerData({
            content_id: series._id,
            language_id: "",
            duration: "",
            videoTrailer: null,
        });
        setTrailerModalOpen(true);
    };

    const closeTrailerModal = () => {
        setTrailerModalOpen(false);
        setSelectedSeriesForTrailer(null);
        setTrailerData({
            content_id: "",
            language_id: "",
            duration: "",
            videoTrailer: null,
        });
    };

    const handleTrailerInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setTrailerData((prev) => ({ ...prev, [name]: value }));
    };

    const handleTrailerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setTrailerData((prev) => ({ ...prev, videoTrailer: file }));
        }
    };

    const handleChangePage = (event: unknown, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleAccordionChange = (seasonId: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
        setExpandedSeason(isExpanded ? seasonId : null);
        if (isExpanded) {
            fetchEpisodes(seasonId);
        }
    };

    // ==================== RENDER: Search Filter ====================

    const filteredData = webSeries.filter((item) => {
        const searchText = search.toLowerCase();
        const title = item?.title ? item.title.toLowerCase() : "";
        const status = item?.status ? item.status.toLowerCase() : "";
        return title.includes(searchText) || status.includes(searchText);
    });

    // ==================== JSX ====================

    return (
        <Box sx={{ p: 3, backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: "#2c3e50", mb: 3 }}>
                Manage Web Series
            </Typography>

            {/* SEARCH & ADD BUTTON */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <TextField
                    size="small"
                    placeholder="Search by title or status..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: <SearchIcon sx={{ color: "gray", mr: 1 }} />,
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
                    }}
                    startIcon={<AddCircleIcon />}
                    onClick={openAddModal}
                >
                    Add Web Series
                </Button>
            </Box>

            {/* TABLE */}
            <TableContainer component={Paper} sx={{ borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.2)" }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: PRIMARY_TEAL }}>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>SR No.</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Photo</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Title</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Status</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Release Date</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Premium</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Actions</TableCell>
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
                                                src={item.poster_url}
                                                variant="circular"
                                                sx={{ width: 60, height: 60, bgcolor: PRIMARY_TEAL }}
                                            >
                                                {item.title?.charAt(0)}
                                            </Avatar>
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{item.title || "N/A"}</TableCell>
                                        {/* <TableCell sx={{ fontWeight: 600 }}>
                                            <Chip
                                                label={item.status || "N/A"}
                                                color={item.status === "active" ? "success" : "default"}
                                                size="small"
                                            />
                                        </TableCell> */}

                                        <TableCell sx={{ fontWeight: 600 }}>
                                            <FormControl size="small" sx={{ minWidth: 140 }}>
                                                <Select
                                                    value={item.status || "DRAFT"}
                                                    onChange={(e) => handleStatus(item, e.target.value as string)}
                                                    sx={{
                                                        fontSize: "0.8rem",
                                                        fontWeight: 600,
                                                        color: item.status === "PUBLISHED" ? "#4caf50" :
                                                            item.status === "READY" ? "#4caf50" :
                                                                item.status === "UPCOMING" ? "#2196f3" :
                                                                    item.status === "TRAILER_ONLY" ? "#ff9800" : "#9e9e9e",
                                                        '& .MuiSelect-select': { py: 0.5, px: 1.5 },
                                                        borderRadius: '6px',
                                                        backgroundColor: item.status === "PUBLISHED" ? "rgba(76, 175, 80, 0.1)" :
                                                            item.status === "READY" ? "rgba(76, 175, 80, 0.1)" :
                                                                item.status === "UPCOMING" ? "rgba(33, 150, 243, 0.1)" :
                                                                    item.status === "TRAILER_ONLY" ? "rgba(255, 152, 0, 0.1)" : "rgba(158, 158, 158, 0.1)"
                                                    }}
                                                    renderValue={(value) => {
                                                        const labels: Record<string, string> = {
                                                            "DRAFT": "📝 Draft",
                                                            "TRAILER_ONLY": "🎬 Trailer Only",
                                                            "UPCOMING": "📅 Upcoming",
                                                            "READY": "✅ Ready",
                                                            "PUBLISHED": "🚀 Published"
                                                        };
                                                        return labels[value as string] || value;
                                                    }}
                                                >
                                                    <MenuItem value="DRAFT">📝 Draft</MenuItem>
                                                    <MenuItem value="TRAILER_ONLY">🎬 Trailer Only</MenuItem>
                                                    <MenuItem value="UPCOMING">📅 Upcoming</MenuItem>
                                                    <MenuItem value="READY">✅ Ready</MenuItem>
                                                    <MenuItem value="PUBLISHED">🚀 Published</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </TableCell>

                                        <TableCell sx={{ fontWeight: 600 }}>{item.release_date || "N/A"}</TableCell>
                                        <TableCell>
                                            {item.is_premium ? (
                                                <Chip label="PREMIUM" color="warning" size="small" sx={{ bgcolor: PRIMARY_TEAL, color: "white" }} />
                                            ) : (
                                                <Chip label="Free" variant="outlined" size="small" />
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                                <Tooltip title="View Details">
                                                    <IconButton sx={{ color: PRIMARY_TEAL }} onClick={() => fetchWebSeriesById(item._id)}>
                                                        <VisibilityIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Edit">
                                                    <IconButton sx={{ color: PRIMARY_TEAL }} onClick={() => openEditModal(item)}>
                                                        <EditIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Manage Seasons">
                                                    <IconButton sx={{ color: "#2196f3" }} onClick={() => openSeasonModal(item)}>
                                                        <FolderIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Upload Trailer">
                                                    <IconButton sx={{ color: "#4caf50" }} onClick={() => openTrailerModal(item)}>
                                                        <UploadIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Delete">
                                                    <IconButton sx={{ color: "red" }} onClick={() => handleDelete(item._id)}>
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                                    No Web Series Found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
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

            {/* ==================== ADD/EDIT MODAL ==================== */}
            <Modal open={modalOpen} onClose={closeModal}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 700,
                        maxHeight: "90vh",
                        overflowY: "auto",
                        backgroundColor: "white",
                        borderRadius: 3,
                        boxShadow: 24,
                        outline: "none",
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            background: `linear-gradient(135deg, ${PRIMARY_TEAL}, #f6b657)`,
                            p: 3,
                            borderTopLeftRadius: 12,
                            borderTopRightRadius: 12,
                        }}
                    >
                        <Typography variant="h5" sx={{ color: "white", fontWeight: 700 }}>
                            {isEdit ? "Edit Web Series" : "Add New Web Series"}
                        </Typography>
                    </Box>

                    {/* Form Content */}
                    <Box sx={{ p: 4 }}>
                        <Grid container spacing={3}>
                            {/* Title */}
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Title *"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    variant="outlined"
                                />
                            </Grid>

                            {/* Description */}
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    multiline
                                    rows={3}
                                    variant="outlined"
                                />
                            </Grid>

                            {/* Release Date & Age Rating */}
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label="Release Date *"
                                    name="release_date"
                                    type="date"
                                    value={formData.release_date}
                                    onChange={handleInputChange}
                                    InputLabelProps={{ shrink: true }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label="Age Rating *"
                                    name="age_rating"
                                    value={formData.age_rating}
                                    onChange={handleInputChange}
                                    placeholder="e.g., 13+, 18+"
                                    variant="outlined"
                                />
                            </Grid>

                            {/* Main Category */}
                            <Grid item xs={12}>
                                <FormControl fullWidth>
                                    <InputLabel>Main Category</InputLabel>
                                    <Select
                                        value={selectedMainCategory}  // Single value, not array
                                        onChange={handleMainCategoryChange}
                                    >
                                        <MenuItem value="">
                                            <em>Select Main Category</em>
                                        </MenuItem>
                                        {mainCategories.map((cat) => (
                                            <MenuItem key={cat._id} value={cat._id}>
                                                {cat.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Sub Category */}
                            <Grid item xs={12}>
                                <FormControl fullWidth disabled={!selectedMainCategory || subCategories.length === 0}>
                                    <InputLabel>Sub Categories *</InputLabel>
                                    <Select
                                        multiple
                                        value={formData.categories}
                                        onChange={handleSubCategoryChange}
                                        renderValue={(selected) => (
                                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                                                {(selected as string[]).map((value) => {
                                                    const cat = subCategories.find((c) => c._id === value);
                                                    return <Chip key={value} label={cat?.name || value} size="small" />;
                                                })}
                                            </Box>
                                        )}
                                    >
                                        {subCategories.length === 0 ? (
                                            <MenuItem disabled>
                                                <em>First select a main category</em>
                                            </MenuItem>
                                        ) : (
                                            subCategories.map((cat) => (
                                                <MenuItem key={cat._id} value={cat._id}>
                                                    {cat.name}
                                                </MenuItem>
                                            ))
                                        )}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Status & Is Premium */}
                            <Grid item xs={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Status</InputLabel>
                                    <Select
                                        name="status"
                                        value={formData.status}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
                                    >
                                        <MenuItem value="active">Active</MenuItem>
                                        <MenuItem value="inactive">Inactive</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={6}>
                                <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
                                    <Typography sx={{ mr: 2 }}>Is Premium:</Typography>
                                    <Switch
                                        checked={formData.is_premium}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, is_premium: e.target.checked }))}
                                        color="warning"
                                    />
                                </Box>
                            </Grid>

                            {/* Poster Upload */}
                            <Grid item xs={12}>
                                <Button variant="outlined" component="label" fullWidth sx={{ py: 1.5 }}>
                                    {formData.poster ? "Change Poster" : "Upload Poster *"}
                                    <input type="file" hidden accept="image/*" onChange={handlePosterChange} />
                                </Button>
                                {posterPreview && (
                                    <Box sx={{ mt: 2, textAlign: "center" }}>
                                        <img
                                            src={posterPreview}
                                            alt="Preview"
                                            style={{ maxWidth: "100%", maxHeight: 200, borderRadius: 8 }}
                                        />
                                    </Box>
                                )}
                            </Grid>
                        </Grid>

                        {/* Action Buttons */}
                        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 4, pt: 2, borderTop: "1px solid #eee" }}>
                            <Button variant="outlined" onClick={closeModal}>
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                onClick={handleSave}
                                disabled={saveLoading}
                                sx={{ bgcolor: PRIMARY_TEAL, "&:hover": { bgcolor: "#d9a843" } }}
                            >
                                {saveLoading ? <CircularProgress size={24} color="inherit" /> : isEdit ? "Update" : "Save"}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Modal>

            {/* ==================== VIEW MODAL ==================== */}
            <Modal open={viewModalOpen} onClose={() => setViewModalOpen(false)}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 600,
                        maxHeight: "90vh",
                        overflowY: "auto",
                        backgroundColor: "white",
                        borderRadius: 4,
                        boxShadow: 24,
                        border: `2px solid ${PRIMARY_TEAL}`,
                        outline: "none",
                    }}
                >
                    {viewLoading ? (
                        <Box sx={{ textAlign: "center", p: 4 }}>
                            <CircularProgress sx={{ color: PRIMARY_TEAL }} />
                        </Box>
                    ) : selectedWebSeries ? (
                        <>
                            {/* Poster with Play Button */}
                            <Box
                                sx={{
                                    width: "100%",
                                    aspectRatio: "16/9",
                                    backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.6)), url(${selectedWebSeries?.poster_url})`,
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                    position: "relative",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                                onClick={() => {
                                    if (selectedWebSeries?.Trailers?.[0]?.video) {
                                        window.open(selectedWebSeries.Trailers[0].video, "_blank");
                                    }
                                }}
                            >
                                {selectedWebSeries?.Trailers?.[0]?.video && (
                                    <Box
                                        sx={{
                                            width: 80,
                                            height: 80,
                                            backgroundColor: "rgba(0, 0, 0, 0.7)",
                                            borderRadius: "50%",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            cursor: "pointer",
                                            transition: "all 0.3s ease",
                                            "&:hover": { transform: "scale(1.1)", backgroundColor: "#ff0000" },
                                            border: "2px solid rgba(255,255,255,0.5)",
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: 0,
                                                height: 0,
                                                borderTop: "15px solid transparent",
                                                borderBottom: "15px solid transparent",
                                                borderLeft: "25px solid white",
                                                ml: 1,
                                            }}
                                        />
                                    </Box>
                                )}

                                {selectedWebSeries?.is_premium && (
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: 20,
                                            right: 20,
                                            bgcolor: PRIMARY_TEAL,
                                            color: "white",
                                            px: 2,
                                            py: 0.5,
                                            borderRadius: "20px",
                                            fontWeight: "bold",
                                            fontSize: "0.8rem",
                                            boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                                        }}
                                    >
                                        PREMIUM
                                    </Box>
                                )}
                            </Box>

                            {/* Content */}
                            <Box sx={{ p: 4 }}>
                                {/* Language Badges */}
                                <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                                    <Box
                                        sx={{
                                            px: 1.5,
                                            py: 0.5,
                                            bgcolor: "#f0f0f0",
                                            borderRadius: "6px",
                                            fontSize: "0.75rem",
                                            fontWeight: 700,
                                            color: PRIMARY_TEAL,
                                            border: `1px solid ${PRIMARY_TEAL}`,
                                        }}
                                    >
                                        {selectedWebSeries?.Trailers?.[0]?.language?.toUpperCase() || "N/A"}
                                    </Box>
                                    <Box
                                        sx={{
                                            px: 1.5,
                                            py: 0.5,
                                            bgcolor: "#f0f0f0",
                                            borderRadius: "6px",
                                            fontSize: "0.75rem",
                                            fontWeight: 700,
                                            color: "#555",
                                        }}
                                    >
                                        CODE: {selectedWebSeries?.Trailers?.[0]?.languageCode || "N/A"}
                                    </Box>
                                </Box>

                                {/* Title */}
                                <Typography variant="h4" sx={{ fontWeight: 800, mb: 2, color: "#222" }}>
                                    {selectedWebSeries?.title}
                                </Typography>

                                {/* Details Grid */}
                                <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                    <Box>
                                        <Typography sx={{ fontWeight: 700, color: PRIMARY_TEAL, fontSize: "0.9rem", textTransform: "uppercase", mb: 0.5 }}>
                                            Overview
                                        </Typography>
                                        <Typography sx={{ color: "#555", lineHeight: 1.6 }}>
                                            {selectedWebSeries?.description || "No description available"}
                                        </Typography>
                                    </Box>

                                    <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                                        <Box>
                                            <Typography sx={{ fontWeight: 700, color: PRIMARY_TEAL, fontSize: "0.8rem", textTransform: "uppercase" }}>
                                                Release Date
                                            </Typography>
                                            <Typography sx={{ color: "#333", fontWeight: 500 }}>
                                                {selectedWebSeries?.release_date
                                                    ? new Date(selectedWebSeries.release_date).toLocaleDateString("en-GB", {
                                                        day: "numeric",
                                                        month: "long",
                                                        year: "numeric",
                                                    })
                                                    : "N/A"}
                                            </Typography>
                                        </Box>
                                        <Box>
                                            <Typography sx={{ fontWeight: 700, color: PRIMARY_TEAL, fontSize: "0.8rem", textTransform: "uppercase" }}>
                                                Status
                                            </Typography>
                                            <Typography sx={{ color: "#333", fontWeight: 500 }}>{selectedWebSeries?.status}</Typography>
                                        </Box>
                                        <Box>
                                            <Typography sx={{ fontWeight: 700, color: PRIMARY_TEAL, fontSize: "0.8rem", textTransform: "uppercase" }}>
                                                Age Rating
                                            </Typography>
                                            <Typography sx={{ color: "#333", fontWeight: 500 }}>{selectedWebSeries?.age_rating || "N/A"}</Typography>
                                        </Box>
                                        <Box sx={{ gridColumn: "span 2" }}>
                                            <Typography sx={{ fontWeight: 700, color: PRIMARY_TEAL, fontSize: "0.8rem", textTransform: "uppercase" }}>
                                                Categories
                                            </Typography>
                                            <Typography sx={{ color: "#333", fontWeight: 500 }}>
                                                {Array.isArray(selectedWebSeries?.categories)
                                                    ? selectedWebSeries?.categories.join(" • ")
                                                    : selectedWebSeries?.categories || "N/A"}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>

                                {/* Close Button */}
                                <Box sx={{ textAlign: "right", mt: 4 }}>
                                    <Button
                                        variant="contained"
                                        onClick={() => setViewModalOpen(false)}
                                        sx={{ backgroundColor: PRIMARY_TEAL, px: 4, py: 1, borderRadius: "8px", fontWeight: "bold", "&:hover": { backgroundColor: "#d9a843" } }}
                                    >
                                        Close
                                    </Button>
                                </Box>
                            </Box>
                        </>
                    ) : null}
                </Box>
            </Modal>

            {/* ==================== SEASON MANAGEMENT MODAL ==================== */}
            <Modal open={seasonModalOpen} onClose={closeSeasonModal}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 800,
                        maxHeight: "90vh",
                        overflowY: "auto",
                        backgroundColor: "white",
                        borderRadius: 3,
                        boxShadow: 24,
                        outline: "none",
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            background: `linear-gradient(135deg, ${PRIMARY_TEAL}, #f6b657)`,
                            p: 3,
                            borderTopLeftRadius: 12,
                            borderTopRightRadius: 12,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <Typography variant="h5" sx={{ color: "white", fontWeight: 700 }}>
                            Manage Seasons: {selectedSeriesForSeason?.title}
                        </Typography>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={openAddSeason}
                            sx={{ bgcolor: "white", color: PRIMARY_TEAL, "&:hover": { bgcolor: "#f5f5f5" } }}
                        >
                            Add Season
                        </Button>
                    </Box>

                    {/* Content */}
                    <Box sx={{ p: 3 }}>
                        {seasonLoading ? (
                            <Box sx={{ textAlign: "center", py: 4 }}>
                                <CircularProgress sx={{ color: PRIMARY_TEAL }} />
                            </Box>
                        ) : (
                            <>
                                {/* Season Form */}
                                {seasonFormOpen && (
                                    <Paper sx={{ p: 3, mb: 3, bgcolor: "#f5f5f5" }}>
                                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                                            {isEditSeason ? "Edit Season" : "Add New Season"}
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <TextField
                                                    fullWidth
                                                    label="Season Number *"
                                                    name="season_number"
                                                    value={seasonForm.season_number}
                                                    onChange={handleSeasonInputChange}
                                                    variant="outlined"
                                                    placeholder="e.g., 1, 2, 3"
                                                />
                                            </Grid>
                                            <Grid item xs={6}>
                                                <TextField
                                                    fullWidth
                                                    label="Season Title *"
                                                    name="title"
                                                    value={seasonForm.title}
                                                    onChange={handleSeasonInputChange}
                                                    variant="outlined"
                                                    placeholder="e.g., Season 1 (2024)"
                                                />
                                            </Grid>
                                            <Grid item xs={12}>
                                                <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                                                    <Button variant="outlined" onClick={() => setSeasonFormOpen(false)}>
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        variant="contained"
                                                        onClick={isEditSeason ? handleUpdateSeason : handleSaveSeason}
                                                        sx={{ bgcolor: PRIMARY_TEAL, "&:hover": { bgcolor: "#d9a843" } }}
                                                    >
                                                        {isEditSeason ? "Update" : "Save"} Season
                                                    </Button>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                )}

                                {/* Seasons List */}
                                {seasons.length === 0 ? (
                                    <Box sx={{ textAlign: "center", py: 4, color: "gray" }}>
                                        <FolderIcon sx={{ fontSize: 48, color: "#ccc", mb: 1 }} />
                                        <Typography>No seasons found. Add your first season!</Typography>
                                    </Box>
                                ) : (
                                    seasons.map((season) => (
                                        <Accordion
                                            key={season._id}
                                            expanded={expandedSeason === season._id}
                                            onChange={handleAccordionChange(season._id)}
                                            sx={{ mb: 1 }}
                                        >
                                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                <Box sx={{ display: "flex", alignItems: "center", width: "100%", justifyContent: "space-between" }}>
                                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                        <FolderIcon sx={{ color: PRIMARY_TEAL }} />
                                                        <Typography sx={{ fontWeight: 600 }}>
                                                            Season {season.season_number}: {season.title}
                                                        </Typography>
                                                    </Box>
                                                    <Box sx={{ display: "flex", gap: 0.5, mr: 2 }}>
                                                        <Tooltip title="Edit">
                                                            <IconButton size="small" onClick={(e) => { e.stopPropagation(); openEditSeason(season); }}>
                                                                <EditIcon fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Delete">
                                                            <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); handleDeleteSeason(season._id); }}>
                                                                <DeleteIcon fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Manage Episodes">
                                                            <IconButton size="small" color="primary" onClick={(e) => { e.stopPropagation(); openEpisodeModal(season); }}>
                                                                <MovieIcon fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Box>
                                                </Box>
                                            </AccordionSummary>
                                            <AccordionDetails>
                                                <Divider sx={{ mb: 2 }} />
                                                <Typography variant="subtitle2" sx={{ mb: 1, color: "gray" }}>
                                                    Episodes in this season:
                                                </Typography>
                                                {episodes.length === 0 ? (
                                                    <Typography color="text.secondary">No episodes yet. Click "Manage Episodes" to add.</Typography>
                                                ) : (
                                                    <List dense>
                                                        {episodes.map((episode) => (
                                                            <ListItem key={episode._id}>
                                                                <PlayCircleIcon sx={{ color: PRIMARY_TEAL, mr: 1, fontSize: 20 }} />
                                                                <ListItemText
                                                                    primary={`Episode ${episode.episode_number}: ${episode.title}`}
                                                                    secondary={episode.description}
                                                                />
                                                            </ListItem>
                                                        ))}
                                                    </List>
                                                )}
                                            </AccordionDetails>
                                        </Accordion>
                                    ))
                                )}
                            </>
                        )}
                    </Box>
                </Box>
            </Modal>

            {/* ==================== EPISODE MANAGEMENT MODAL ==================== */}

            <Modal open={episodeModalOpen} onClose={closeEpisodeModal}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 600,
                        maxHeight: "90vh",
                        overflowY: "auto",
                        backgroundColor: "white",
                        borderRadius: 3,
                        boxShadow: 24,
                        outline: "none",
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            background: `linear-gradient(135deg, ${PRIMARY_TEAL}, #f6b657)`,
                            p: 3,
                            borderTopLeftRadius: 12,
                            borderTopRightRadius: 12,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <Typography variant="h6" sx={{ color: "white", fontWeight: 700 }}>
                            Episodes: {selectedSeasonForEpisode?.title}
                        </Typography>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={openAddEpisode}
                            sx={{ bgcolor: "white", color: PRIMARY_TEAL, "&:hover": { bgcolor: "#f5f5f5" } }}
                        >
                            Add Episode
                        </Button>
                    </Box>

                    {/* Content */}
                    <Box sx={{ p: 3 }}>
                        {/* Episode Form - showEpisodeForm state se control hoga */}
                        {showEpisodeForm && (
                            <Paper sx={{ p: 3, mb: 3, bgcolor: "#f5f5f5" }}>
                                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                                    {isEditEpisode ? "Edit Episode" : "Add New Episode"}
                                </Typography>
                                <Grid container spacing={2}>
                                    <Grid item xs={6}>
                                        <TextField
                                            fullWidth
                                            label="Episode Number *"
                                            name="episode_number"
                                            value={episodeForm.episode_number}
                                            onChange={handleEpisodeInputChange}
                                            variant="outlined"
                                            placeholder="e.g., 1, 2, 3"
                                        />
                                    </Grid>
                                    <Grid item xs={6}>
                                        <TextField
                                            fullWidth
                                            label="Episode Title *"
                                            name="title"
                                            value={episodeForm.title}
                                            onChange={handleEpisodeInputChange}
                                            variant="outlined"
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Description"
                                            name="description"
                                            value={episodeForm.description}
                                            onChange={handleEpisodeInputChange}
                                            multiline
                                            rows={2}
                                            variant="outlined"
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                                            <Button variant="outlined" onClick={resetEpisodeForm}>
                                                Cancel
                                            </Button>
                                            <Button
                                                variant="contained"
                                               onClick={isEditEpisode ? handleUpdateEpisode : handleSaveEpisode}
                                                sx={{ bgcolor: PRIMARY_TEAL, "&:hover": { bgcolor: "#d9a843" } }}
                                            >
                                                {isEditEpisode ? "Update" : "Save"} Episode
                                            </Button>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Paper>
                        )}

                        {/* Episodes List */}
                        <List>
                            {episodes.length === 0 ? (
                                <Box sx={{ textAlign: "center", py: 4, color: "gray" }}>
                                    <MovieIcon sx={{ fontSize: 48, color: "#ccc", mb: 1 }} />
                                    <Typography>No episodes found. Add your first episode!</Typography>
                                </Box>
                            ) : (
                                episodes.map((episode) => (
                                    <Paper key={episode._id} sx={{ mb: 1, p: 1 }}>
                                        <ListItem
                                            secondaryAction={
                                                <Box sx={{ display: "flex", gap: 0.5 }}>
                                                    <Tooltip title="Edit">
                                                        <IconButton edge="end" size="small" onClick={() => openEditEpisode(episode)}>
                                                            <EditIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Delete">
                                                        <IconButton edge="end" size="small" color="error" onClick={() => handleDeleteEpisode(episode._id)}>
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Upload Video">
                                                        <IconButton
                                                            edge="end"
                                                            size="small"
                                                            sx={{ color: PRIMARY_TEAL }}
                                                            onClick={() => openEpisodeVideoUploadModal(episode)}
                                                        >
                                                            <UploadIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="View Video">
                                                        <IconButton
                                                            edge="end"
                                                            size="small"
                                                            color="info"
                                                            onClick={() => handleViewEpisodeVideo(episode._id)}
                                                        >
                                                            <VisibilityIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Publish Episode">
                                                        <IconButton
                                                            edge="end"
                                                            size="small"
                                                            sx={{ color: "green" }}
                                                            onClick={() => handlePublishEpisodeDirectly(episode)}
                                                        >
                                                            <PublishIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            }
                                        >
                                            <ListItemText
                                                primary={
                                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                        <PlayCircleIcon sx={{ color: PRIMARY_TEAL, fontSize: 20 }} />
                                                        <Typography fontWeight={600}>
                                                            Episode {episode.episode_number}: {episode.title}
                                                        </Typography>
                                                    </Box>
                                                }
                                                secondary={episode.description}
                                            />
                                        </ListItem>
                                    </Paper>
                                ))
                            )}
                        </List>
                    </Box>
                </Box>
            </Modal>

            {/* ==================== TRAILER UPLOAD MODAL ==================== */}
            <Modal open={trailerModalOpen} onClose={closeTrailerModal}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 500,
                        backgroundColor: "white",
                        borderRadius: 3,
                        boxShadow: 24,
                        outline: "none",
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            background: `linear-gradient(135deg, ${PRIMARY_TEAL}, #f6b657)`,
                            p: 3,
                            borderTopLeftRadius: 12,
                            borderTopRightRadius: 12,
                        }}
                    >
                        <Typography variant="h6" sx={{ color: "white", fontWeight: 700 }}>
                            Upload Trailer: {selectedSeriesForTrailer?.title}
                        </Typography>
                    </Box>

                    {/* Form */}
                    <Box sx={{ p: 4 }}>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <FormControl fullWidth>
                                    <InputLabel>Language *</InputLabel>
                                    <Select
                                        name="language_id"
                                        value={trailerData.language_id}
                                        onChange={(e) => setTrailerData((prev) => ({ ...prev, language_id: e.target.value }))}
                                    >
                                        {languages.map((lang) => (
                                            <MenuItem key={lang._id} value={lang._id}>
                                                {lang.name} {lang.code && `(${lang.code})`}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Duration *"
                                    name="duration"
                                    value={trailerData.duration}
                                    onChange={handleTrailerInputChange}
                                    placeholder="e.g., 2:30 or 1:30:00"
                                    helperText="Format: MM:SS or H:MM:SS"
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <Button variant="outlined" component="label" fullWidth sx={{ py: 2 }}>
                                    {trailerData.videoTrailer ? "Change Video File" : "Select Video File *"}
                                    <input type="file" hidden accept="video/*" onChange={handleTrailerFileChange} />
                                </Button>
                                {trailerData.videoTrailer && (
                                    <Typography variant="caption" sx={{ mt: 1, display: "block", color: "green" }}>
                                        Selected: {trailerData.videoTrailer.name}
                                    </Typography>
                                )}
                            </Grid>
                        </Grid>

                        {/* Action Buttons */}
                        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 4, pt: 2, borderTop: "1px solid #eee" }}>
                            <Button variant="outlined" onClick={closeTrailerModal}>
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                onClick={handleTrailerUpload}
                                disabled={trailerLoading}
                                startIcon={trailerLoading ? <CircularProgress size={20} color="inherit" /> : <UploadIcon />}
                                sx={{ bgcolor: PRIMARY_TEAL, "&:hover": { bgcolor: "#d9a843" } }}
                            >
                                {trailerLoading ? "Uploading..." : "Upload Trailer"}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Modal>
            {/* ==================== EPISODE VIDEO UPLOAD MODAL ==================== */}
            <Modal
                open={episodeVideoUploadModalOpen}
                onClose={() => !episodeVideoLoading && setEpisodeVideoUploadModalOpen(false)}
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
                        Upload Video: {selectedEpisodeForVideo?.title}
                    </Typography>

                    <FormControl fullWidth sx={{ mb: 3 }}>
                        <InputLabel>Language</InputLabel>
                        <Select
                            name="language_id"
                            value={episodeVideoData.language_id}
                            label="Language"
                            onChange={(e) => handleEpisodeVideoUploadChange(e as any)}
                        >
                            {languages.map((lang) => (
                                <MenuItem key={lang._id} value={lang._id}>
                                    {lang.name} {lang.code && `(${lang.code})`}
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
                                onChange={handleEpisodeVideoUploadChange}
                            />
                        </Button>
                        {episodeVideoData.videoEpisode && (
                            <Typography variant="caption" sx={{ mt: 1, display: 'block', color: 'green' }}>
                                File selected: {episodeVideoData.videoEpisode.name}
                            </Typography>
                        )}
                    </Box>

                    {episodeVideoPreview && (
                        <Box sx={{ mb: 3, width: '100%', borderRadius: 1, overflow: 'hidden', bgcolor: '#000' }}>
                            <video
                                src={episodeVideoPreview}
                                controls
                                style={{ width: '100%', display: 'block' }}
                            />
                        </Box>
                    )}

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button
                            onClick={() => setEpisodeVideoUploadModalOpen(false)}
                            disabled={episodeVideoLoading}
                            sx={{ color: '#666' }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleEpisodeVideoUpload}
                            disabled={episodeVideoLoading}
                            sx={{
                                bgcolor: PRIMARY_TEAL,
                                '&:hover': { bgcolor: '#d9a843' }
                            }}
                        >
                            {episodeVideoLoading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : "Upload Video"}
                        </Button>
                    </Box>
                </Box>
            </Modal>
        </Box>
    );
};

export default ManageWebSeries;