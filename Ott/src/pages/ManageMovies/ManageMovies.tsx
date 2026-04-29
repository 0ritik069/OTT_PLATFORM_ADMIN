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
    Avatar,
    IconButton,
    Button,
    TablePagination,
    CircularProgress,
    Modal,
    MenuItem,
    FormControl,
    InputLabel,
    Select,
    Chip,
    ListItemText,
    FormHelperText,
    Checkbox
} from "@mui/material";
import {
    Search as SearchIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    AddCircle as AddCircleIcon,
    Visibility as VisibilityIcon,
    Upload as UploadIcon
} from "@mui/icons-material";
import axios from "axios";
import Swal from "sweetalert2";
import { baseUrl } from "../../components/features/BaseUrl";
import { useNavigate } from "react-router-dom";

const PRIMARY_TEAL = "#e49319";

// ==================== INTERFACES ====================

// Add these new interfaces
interface Video {
    _id: string;
    content_id: string;
    language_id: string;
    language_name?: string;
    video_type: string;
    video_url: string;
    createdAt?: string;
}

interface MovieDetails extends Movie {
    main_category?: string;
    trailers?: Video[];
    fullVideos?: Video[];
}

interface Movie {
    _id: string;
    title: string;
    description?: string;
    release_date?: string;
    age_rating?: string;
    status?: string;
    poster_url?: string;
    is_premium?: boolean;
    type?: string;
    categories?: string[] | string;
}

interface Language {
    _id: string;
    name: string;
    code?: string;
}

interface Category {
    _id: string;
    name: string;
}

interface VideoUploadData {
    content_id: string;
    language_id: string;
    video_type: string;
    video: File | null;
}

interface AddPlan {
    title: string;
    description: string;
    release_date: string;
    age_rating: string;
    is_premium: boolean;
    main_category: string;
    categories: string[];
    type: string;
    poster: File | null;
    status: string;
}

interface MoviePublishCheck {
    hasTrailer: boolean;
    hasFullVideo: boolean;
    canPublish: boolean;
}

const checkMoviePublishStatus = async (movieId: string): Promise<MoviePublishCheck> => {
    try {
        // Fetch trailers
        const trailersResponse = await axios.post(
            `${baseUrl}movies/movie/trailer`,
            { movieId },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        // Fetch full videos
        const fullVideosResponse = await axios.post(
            `${baseUrl}movies/movie/fullVideos`,
            { movieId },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        const hasTrailer = trailersResponse.data.success &&
            trailersResponse.data.data &&
            trailersResponse.data.data.length > 0;

        const hasFullVideo = fullVideosResponse.data.success &&
            fullVideosResponse.data.data &&
            fullVideosResponse.data.data.length > 0;

        return {
            hasTrailer,
            hasFullVideo,
            canPublish: hasTrailer && hasFullVideo
        };
    } catch (error) {
        console.error("Error checking publish status:", error);
        return {
            hasTrailer: false,
            hasFullVideo: false,
            canPublish: false
        };
    }
};

// ==================== COMPONENT ====================

const ManageMovies = () => {
    const navigate = useNavigate();

    // ---------- Existing States ----------
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [search, setSearch] = useState<string>("");
    const [page, setPage] = useState<number>(0);
    const [viewModalOpen, setViewModalOpen] = useState<boolean>(false);
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const [viewLoading, setViewLoading] = useState<boolean>(false);
    const [rowsPerPage, setRowsPerPage] = useState<number>(6);
    const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
    const [isEdit, setIsEdit] = useState<boolean>(false);
    const [posterPreview, setPosterPreview] = useState<string | null>(null);
    const [totalMovies, setTotalMovies] = useState<number>(0);
    const [editPlanId, setEditPlanId] = useState<string | null>(null);
    const [mainCategoryList, setMainCategoryList] = useState<Category[]>([]);
    const [subCategoryList, setSubCategoryList] = useState<Category[]>([]);

    // ---------- NEW: Video Upload States ----------
    const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false);
    const [selectedMovieForUpload, setSelectedMovieForUpload] = useState<Movie | null>(null);
    const [languages, setLanguages] = useState<Language[]>([]);
    const [videoUploadData, setVideoUploadData] = useState<VideoUploadData>({
        content_id: "",
        language_id: "",
        video_type: "trailer",
        video: null
    });
    const [videoPreview, setVideoPreview] = useState<string | null>(null);
    const [uploadLoading, setUploadLoading] = useState<boolean>(false);

    const [addPlan, setAddPlan] = useState<AddPlan>({
        title: "",
        description: "",
        release_date: "",
        age_rating: "",
        is_premium: false,
        main_category: "",
        categories: [],
        type: "",
        poster: null,
        status: "active",
    });

    // ---------- NEW: View Modal Tab States ----------
    const [activeTab, setActiveTab] = useState<"details" | "trailers" | "movies">("details");
    const [movieDetails, setMovieDetails] = useState<MovieDetails | null>(null);
    const [playingVideo, setPlayingVideo] = useState<string | null>(null);


    const [moviesPublishStatus, setMoviesPublishStatus] = useState<Record<string, MoviePublishCheck>>({});
    const token = localStorage.getItem("login_token");

    // ==================== USE EFFECTS ====================

    useEffect(() => {
        setPage(0);
    }, [search]);

    useEffect(() => {
        if (token) {
            fetchMovies();
        }
    }, [search, page, rowsPerPage, token]);

    useEffect(() => {
        if (!token) {
            Swal.fire("Unauthorized", "Please login again", "warning");
            navigate("/");
        } else {
            fetchMainCategories();
        }
    }, [token, navigate]);



    // ==================== API FUNCTIONS ====================

    /* Fetch Movies */
    const fetchMovies = async () => {
        setLoading(true);
        try {
            const response = await axios.post(
                `${baseUrl}movies`,
                {
                    search: search,
                    page: page + 1,
                    limit: rowsPerPage
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            if (response.data.success) {
                setMovies(response.data.data);
                setTotalMovies(response.data.totalCount || response.data.data.length);
            }
        } catch (error: any) {
            const errorMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to fetch Movies List";
            Swal.fire("Error", errorMsg, "error");
        } finally {
            setLoading(false);
        }
    };

    /* Fetch Main Categories */
    const fetchMainCategories = async () => {
        try {
            const response = await axios.post(
                `${baseUrl}category/main/active`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setMainCategoryList(response.data.data);
            }
        } catch (error: any) {
            console.log("Failed to fetch main categories");
        }
    };

    /* Fetch Sub Categories */
    const fetchSubCategoriesByMainCategories = async (categoryIds: string[]) => {
        if (!categoryIds || categoryIds.length === 0) {
            setSubCategoryList([]);
            return;
        }

        try {
            const promises = categoryIds.map((id) =>
                axios.post(
                    `${baseUrl}category/main/sub/active`,
                    { categoryId: id },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                )
            );

            const responses = await Promise.all(promises);
            let combinedSubCategories: Category[] = [];

            responses.forEach((res) => {
                if (res.data.success && Array.isArray(res.data.data)) {
                    combinedSubCategories = [...combinedSubCategories, ...res.data.data];
                }
            });

            const uniqueSubCategories = Array.from(
                new Map(combinedSubCategories.map((item) => [item._id, item])).values()
            );

            setSubCategoryList(uniqueSubCategories);
        } catch (error: any) {
            console.log("Failed to fetch sub categories");
        }
    };



    // ==================== NEW: VIDEO UPLOAD FUNCTIONS ====================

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
        } catch (error: any) {
            const errorMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to fetch languages";
            Swal.fire("Error", errorMsg, "error");
        }
    };

    /* Open Upload Modal */
    const openUploadModal = (movie: Movie) => {
        setSelectedMovieForUpload(movie);
        setVideoUploadData({
            content_id: movie._id,
            language_id: "",
            video_type: "trailer",
            video: null
        });
        setVideoPreview(null);
        setUploadModalOpen(true);
        fetchLanguages();
    };

    /* Handle Video Upload Form Changes */
    const handleVideoUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, files } = e.target;

        if (name === "video" && files && files[0]) {
            const file = files[0];

            // Validate file type
            if (!file.type.startsWith('video/')) {
                Swal.fire("Error", "Please select a valid video file", "error");
                return;
            }

            // Validate file size (max 500MB)
            if (file.size > 500 * 1024 * 1024) {
                Swal.fire("Error", "File size should not exceed 500MB", "error");
                return;
            }

            setVideoUploadData(prev => ({
                ...prev,
                video: file
            }));
            setVideoPreview(URL.createObjectURL(file));
        } else {
            setVideoUploadData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };



    const handleStatus = async (movie: Movie, newStatus: string) => {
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
            text: `Are you sure you want to change "${movie.title}" status to ${statusLabels[newStatus]}?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, Update it!",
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
                        content_id: movie._id,
                        status: newStatus
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (response.data.success) {
                    Swal.fire({
                        title: "Updated!",
                        text: `"${movie.title}" status has been updated to ${statusLabels[newStatus]}`,
                        icon: "success",
                        timer: 2000,
                        showConfirmButton: false
                    });
                    fetchMovies();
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



    /* Handle Video Upload Submit */
    const handleVideoUpload = async () => {
        // Validation
        if (!videoUploadData.language_id) {
            Swal.fire("Error", "Please select a language", "error");
            return;
        }
        if (!videoUploadData.video) {
            Swal.fire("Error", "Please select a video file", "error");
            return;
        }

        try {
            setUploadLoading(true);

            const videoTypeCapital = videoUploadData.video_type === "trailer" ? "TRAILER" : "FULL";

            const formData = new FormData();
            formData.append("content_id", videoUploadData.content_id);
            formData.append("language_id", videoUploadData.language_id);
            formData.append("video_type", videoTypeCapital);
            formData.append("video", videoUploadData.video);

            const response = await axios.post(
                `${baseUrl}movies/addcontentvideo`,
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

                // Reset and close
                setUploadModalOpen(false);
                setVideoUploadData({
                    content_id: "",
                    language_id: "",
                    video_type: "trailer",
                    video: null
                });
                setVideoPreview(null);
            }
        } catch (error: any) {
            const errMsg = error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to upload video";
            Swal.fire("Error", errMsg, "error");
        } finally {
            setUploadLoading(false);
        }
    };

    // ==================== MOVIE CRUD FUNCTIONS ====================

    const openAddModal = () => {
        setIsEdit(false);
        setAddPlan({
            title: "",
            description: "",
            release_date: "",
            age_rating: "",
            is_premium: false,
            main_category: "",
            categories: [],
            type: "",
            poster: null,
            status: "active",
        });
        setPosterPreview(null);
        setSubCategoryList([]);
        setAddModalOpen(true);
    };

    const handleAddChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;

        setAddPlan((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };


    const handlePublishMovie = async (movie: Movie) => {
        const result = await Swal.fire({
            title: "Publish Movie?",
            text: `Are you sure you want to publish "${movie.title}"?`,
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
                    `${baseUrl}movies/publishMovie`,
                    {
                        content_id: movie._id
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
                        text: `"${movie.title}" has been published successfully.`,
                        icon: "success",
                        timer: 2000,
                        showConfirmButton: false
                    });
                    fetchMovies();
                } else {
                    Swal.fire("Error", response.data.message || "Failed to publish movie", "error");
                }
            } catch (error: any) {
                const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to publish movie";
                Swal.fire("Error", errMsg, "error");
            }
        }
    };

    // const handleEditMovie = (movie: Movie) => {


    //     setIsEdit(true);
    //     setEditPlanId(movie._id);

    //     // Extract main category and sub categories from movie data
    //     // Assuming movie.main_category exists or you need to handle it
    //     const mainCat = (movie as any).main_category || "";
    //     const subCats = Array.isArray(movie.categories)
    //         ? movie.categories.map((cat: any) => typeof cat === "object" ? cat._id : cat)
    //         : typeof movie.categories === "string"
    //             ? [movie.categories]
    //             : [];

    //     setAddPlan({
    //         title: movie.title || "",
    //         description: movie.description || "",
    //         release_date: movie.release_date || "",
    //         age_rating: movie.age_rating || "",
    //         is_premium: movie.is_premium || false,
    //         main_category: mainCat,           // 👈 Set main category
    //         categories: subCats,                // 👈 Sub categories array
    //         type: movie.type || "",
    //         poster: null,
    //         status: movie.status || "active",
    //     });

    //     setPosterPreview(movie.poster_url || null);

    //     // Fetch sub categories if main category exists
    //     if (mainCat) {
    //         fetchSubCategoriesByMainCategories([mainCat]);
    //     }

    //     setAddModalOpen(true);
    // };



    const handleEditMovie = (movie: Movie) => {
        setIsEdit(true);
        setEditPlanId(movie._id);

        // Extract main category - handle array, object, and string formats
        let mainCat = "";
        if ((movie as any).main_category) {
            const mc = (movie as any).main_category;
            // Case 1: Array of objects or IDs (e.g., from some API responses)
            if (Array.isArray(mc) && mc.length > 0) {
                const firstMc = mc[0];
                mainCat = (typeof firstMc === 'object' && firstMc !== null && firstMc._id) ? firstMc._id : String(firstMc);
            }
            // Case 2: Single object with _id
            else if (typeof mc === 'object' && mc !== null && mc._id) {
                mainCat = mc._id;
            }
            // Case 3: Single string ID
            else if (typeof mc === 'string') {
                mainCat = mc;
            }
        }

        // Extract sub categories - handle multiple formats (array of objects/IDs, single object/ID)
        let subCats: string[] = [];
        if (Array.isArray(movie.categories)) {
            subCats = movie.categories.map((cat: any) => {
                if (typeof cat === 'object' && cat !== null && cat._id) {
                    return cat._id;
                }
                return String(cat);
            });
        } else if (movie.categories) {
            // Handle single category object or ID
            if (typeof movie.categories === 'object' && (movie.categories as any)._id) {
                subCats = [(movie.categories as any)._id];
            } else if (typeof movie.categories === 'string') {
                subCats = [movie.categories];
            }
        }

        console.log("Edit Movie Data:", {
            movie,
            extractedMainCat: mainCat,
            extractedSubCats: subCats
        });

        setAddPlan({
            title: movie.title || "",
            description: movie.description || "",
            // Format release_date to YYYY-MM-DD for date input
            release_date: movie.release_date ? movie.release_date.split('T')[0] : "",
            age_rating: movie.age_rating || "",
            is_premium: movie.is_premium || false,
            main_category: mainCat,
            categories: subCats,
            type: (movie as any).type || (movie as any).content_type || "",
            poster: null,
            status: movie.status || "active",
        });

        setPosterPreview(movie.poster_url || null);

        // Fetch sub categories if main category exists
        if (mainCat) {
            fetchSubCategoriesByMainCategories([mainCat]);
        } else {
            setSubCategoryList([]);
        }

        setAddModalOpen(true);
    };


    const handleDeleteMovie = async (movieId: string) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        });

        if (result.isConfirmed) {
            const previousMovies = [...movies];
            setMovies(movies.filter(m => m._id !== movieId));

            try {
                const response = await axios.delete(
                    `${baseUrl}movie/delete`,
                    {
                        data: { movieId },
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                if (response.data.success) {
                    Swal.fire("Deleted!", "Movie has been deleted.", "success");
                } else {
                    setMovies(previousMovies);
                    Swal.fire("Error", "Failed to delete movie", "error");
                }
            } catch (error: any) {
                setMovies(previousMovies);
                const errMsg = error?.response?.data?.message || "Failed to delete movie";
                Swal.fire("Error", errMsg, "error");
            }
        }
    };

    const handleSavePlan = async () => {
        try {
            setLoading(true);

            const url = isEdit
                ? `${baseUrl}movie/update`
                : `${baseUrl}movies/create`;

            const formData = new FormData();

            formData.append("title", addPlan.title);
            formData.append("description", addPlan.description);
            formData.append("release_date", addPlan.release_date);
            formData.append("age_rating", addPlan.age_rating);
            formData.append("is_premium", String(addPlan.is_premium));

            // 👈 Main category (single)
            formData.append("main_category", addPlan.main_category);

            // 👈 Sub categories (array as JSON string)
            formData.append("categories", JSON.stringify(addPlan.categories));

            // 👈 Poster file
            if (addPlan.poster) {
                formData.append("poster", addPlan.poster);
            }

            if (isEdit && editPlanId) {
                formData.append("movieId", editPlanId);
            }

            const response = await axios.post(url, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    // Content-Type auto-set by axios for FormData
                }
            });

            if (response.data.success) {
                Swal.fire("Success", `Movie ${isEdit ? 'Updated' : 'Added'} successfully`, "success");
                setAddModalOpen(false);
                fetchMovies();
            }

        } catch (error: any) {
            const errMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to save movie";

            Swal.fire("Error", errMsg, "error");
        } finally {
            setLoading(false);
        }
    };

    const fetchMovieById = async (movieId: string) => {
        try {
            setViewLoading(true);

            const response = await axios.post(
                `${baseUrl}movies/movie`,
                { movieId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setSelectedMovie(response.data.data);
                setViewModalOpen(true);
            }
        } catch (error: any) {
            const errorMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to fetch Movie Details";
            Swal.fire("Error", errorMsg, "error");
        } finally {
            setViewLoading(false);
        }
    };


    /* Fetch Movie with Videos */
    const fetchMovieDetails = async (movieId: string) => {
        try {
            setViewLoading(true);

            // Fetch basic movie details
            const movieResponse = await axios.post(
                `${baseUrl}movies/movie`,
                { movieId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            // Fetch trailers
            const trailersResponse = await axios.post(
                `${baseUrl}movies/movie/trailer`,
                { movieId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            // Fetch full videos
            const fullVideosResponse = await axios.post(
                `${baseUrl}movies/movie/fullVideos`,
                { movieId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (movieResponse.data.success) {
                const details: MovieDetails = {
                    ...movieResponse.data.data,
                    trailers: trailersResponse.data.success ? trailersResponse.data.data : [],
                    fullVideos: fullVideosResponse.data.success ? fullVideosResponse.data.data : []
                };
                setMovieDetails(details);
                setSelectedMovie(movieResponse.data.data);
                setViewModalOpen(true);
            }
        } catch (error: any) {
            const errorMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to fetch Movie Details";
            Swal.fire("Error", errorMsg, "error");
        } finally {
            setViewLoading(false);
        }
    };




    // ==================== RENDER HELPERS ====================

    const filteredData = movies.filter((item) => {
        const searchText = search.toLowerCase();
        const title = item?.title ? item.title.toLowerCase() : "";
        const categories = Array.isArray(item?.categories)
            ? item.categories.join(" ").toLowerCase()
            : typeof item?.categories === "string"
                ? item.categories.toLowerCase()
                : "";

        return title.includes(searchText) || categories.includes(searchText);
    });

    const handleChangePage = (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // ==================== JSX RENDER ====================

    return (
        <Box sx={{ p: 3, backgroundColor: "#f8f9fa" }}>
            <Typography
                variant="h4"
                sx={{ fontWeight: 700, color: "#2c3e50", mb: 3 }}
            >
                Manage Movies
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
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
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
                    Add Movie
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
                                Photo
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Title
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Status
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Premium</TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Release Date
                            </TableCell>
                            <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                                    <CircularProgress sx={{ color: PRIMARY_TEAL }} />
                                </TableCell>
                            </TableRow>
                        ) : movies.length > 0 ? (
                            movies.map((item, index) => (
                                <TableRow key={item._id} hover>
                                    <TableCell>
                                        {page * rowsPerPage + index + 1}
                                    </TableCell>
                                    <TableCell>
                                        <Avatar
                                            src={item.poster_url}
                                            variant="circular"
                                            sx={{ width: 60, height: 60, bgcolor: PRIMARY_TEAL }}
                                        >
                                            {item.title?.charAt(0)}
                                        </Avatar>
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>
                                        {item.title || "N/A"}
                                    </TableCell>
                                    {/* <TableCell sx={{ fontWeight: 600 }}>
                                    
                                        {item.status || "N/A"}
                                    </TableCell> */}
                                    <TableCell sx={{ fontWeight: 600 }}>
                                        <FormControl size="small" sx={{ minWidth: 140 }}>
                                            <Select
                                                value={item.status || "DRAFT"}
                                                onChange={(e) => handleStatus(item, e.target.value as string)}
                                                sx={{
                                                    fontSize: "0.85rem",
                                                    fontWeight: 600,
                                                    color: item.status === "PUBLISHED" ? "#4caf50" :
                                                        item.status === "READY" ? "#4caf50" :
                                                            item.status === "UPCOMING" ? "#2196f3" :
                                                                item.status === "TRAILER_ONLY" ? "#ff9800" : "#9e9e9e",
                                                    '& .MuiSelect-select': { py: 0.5 }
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

                                    <TableCell>
                                        {item.is_premium ? (
                                            <Chip label="PREMIUM" color="warning" size="small" sx={{ bgcolor: PRIMARY_TEAL, color: "white" }} />
                                        ) : (
                                            <Chip label="Free" variant="outlined" size="small" />
                                        )}
                                    </TableCell>


                                    <TableCell sx={{ fontWeight: 600 }}>
                                        {item.release_date || "N/A"}
                                    </TableCell>

                                    <TableCell>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                            <IconButton
                                                sx={{ color: PRIMARY_TEAL }}
                                                onClick={() => fetchMovieDetails(item._id)}
                                                title="View Details"
                                            >
                                                <VisibilityIcon />
                                            </IconButton>



                                            <IconButton
                                                sx={{ color: PRIMARY_TEAL }}
                                                onClick={() => handleEditMovie(item)}
                                                title="Edit Movie"
                                            >
                                                <EditIcon />
                                            </IconButton>



                                            {/* 🆕 PUBLISH BUTTON - Only show if not already published */}
                                            {item.status?.toLowerCase() !== "published" && item.status?.toLowerCase() !== "ready" && (
                                                <IconButton
                                                    sx={{
                                                        color: "#4caf50",
                                                        "&:hover": { bgcolor: "rgba(76, 175, 80, 0.1)" }
                                                    }}
                                                    onClick={() => handlePublishMovie(item)}
                                                    title="Publish Movie"
                                                >
                                                    {/* Publish Icon - you can use CheckCircle or any publish icon */}
                                                    <svg
                                                        width="20"
                                                        height="20"
                                                        viewBox="0 0 24 24"
                                                        fill="currentColor"
                                                    >
                                                        <path d="M5 4h14v2H5zm0 14v-2h14v2zm0-6h14v-2H5zm-2 8h18V4H3v16zM5 2h14c1.1 0 2 .9 2 2v16c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2zm2 10h10v2H7z" />
                                                    </svg>
                                                </IconButton>
                                            )}

                                            {/* 🆕 GREEN UPLOAD BUTTON */}
                                            <IconButton
                                                sx={{
                                                    color: "#4caf50",
                                                    "&:hover": { bgcolor: "rgba(76, 175, 80, 0.1)" }
                                                }}
                                                onClick={() => openUploadModal(item)}
                                                title="Upload Video"
                                            >
                                                <UploadIcon />
                                            </IconButton>

                                            <IconButton
                                                size="small"
                                                sx={{ color: '#d32f2f' }}
                                                onClick={() => handleDeleteMovie(item._id)}
                                                title="Delete Movie"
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
                                    No Movie Found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {/*  PAGINATION  */}
                <TablePagination
                    rowsPerPageOptions={[4, 6, 8, 10, 15, 25]}
                    component="div"
                    count={totalMovies}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </TableContainer>

            {/* ==================== VIEW MODAL WITH TABS ==================== */}
            <Modal open={viewModalOpen} onClose={() => {
                setViewModalOpen(false);
                setActiveTab("details");
                setPlayingVideo(null);
            }}>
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
                        borderRadius: 4,
                        boxShadow: 24,
                        border: "2px solid #e49319",
                        outline: 'none'
                    }}
                >
                    {viewLoading ? (
                        <Box sx={{ textAlign: "center", p: 4 }}>
                            <CircularProgress sx={{ color: PRIMARY_TEAL }} />
                        </Box>
                    ) : movieDetails ? (
                        <>
                            {/* Poster Image */}
                            <Box>
                                {movieDetails?.poster_url ? (
                                    <Box
                                        sx={{
                                            width: "100%",
                                            aspectRatio: "16/9",
                                            backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.5)), url(${movieDetails.poster_url})`,
                                            backgroundSize: "cover",
                                            backgroundPosition: "center",
                                            position: "relative",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        {movieDetails?.is_premium && (
                                            <Box sx={{
                                                position: 'absolute', top: 15, right: 15,
                                                bgcolor: '#e49319', color: 'white', px: 2, py: 0.5,
                                                borderRadius: '20px', fontWeight: 'bold', fontSize: '0.8rem',
                                            }}>
                                                PREMIUM
                                            </Box>
                                        )}
                                    </Box>
                                ) : (
                                    <Box
                                        sx={{
                                            width: "100%",
                                            aspectRatio: "16/9",
                                            backgroundColor: PRIMARY_TEAL,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            color: "white",
                                            fontSize: "80px",
                                            fontWeight: "bold",
                                        }}
                                    >
                                        {movieDetails?.title?.charAt(0)?.toUpperCase()}
                                    </Box>
                                )}
                            </Box>

                            {/* Tabs */}
                            <Box sx={{
                                display: "flex",
                                borderBottom: "2px solid #eee",
                                bgcolor: "#f8f9fa"
                            }}>
                                {[
                                    { key: "details", label: "Details", icon: "📋" },
                                    { key: "trailers", label: `Trailers (${movieDetails.trailers?.length || 0})`, icon: "🎬" },
                                    { key: "movies", label: `Movies (${movieDetails.fullVideos?.length || 0})`, icon: "🎥" }
                                ].map((tab) => (
                                    <Box
                                        key={tab.key}
                                        onClick={() => {
                                            setActiveTab(tab.key as any);
                                            setPlayingVideo(null);
                                        }}
                                        sx={{
                                            flex: 1,
                                            py: 2,
                                            textAlign: "center",
                                            cursor: "pointer",
                                            borderBottom: activeTab === tab.key ? `3px solid ${PRIMARY_TEAL}` : "3px solid transparent",
                                            color: activeTab === tab.key ? PRIMARY_TEAL : "#666",
                                            fontWeight: activeTab === tab.key ? 700 : 500,
                                            transition: "all 0.3s",
                                            "&:hover": {
                                                bgcolor: activeTab === tab.key ? "transparent" : "#e9ecef"
                                            }
                                        }}
                                    >
                                        <Typography sx={{ fontSize: "0.95rem" }}>
                                            {tab.icon} {tab.label}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>

                            {/* Tab Content */}
                            <Box sx={{ p: 4 }}>
                                {/* DETAILS TAB */}
                                {activeTab === "details" && (
                                    <Box>
                                        <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                                            <Box sx={{ px: 1.5, py: 0.5, bgcolor: "#f0f0f0", borderRadius: "6px", fontSize: "0.75rem", fontWeight: 700, color: PRIMARY_TEAL, border: `1px solid ${PRIMARY_TEAL}` }}>
                                                {movieDetails?.type?.toUpperCase() || 'MOVIE'}
                                            </Box>
                                            <Box sx={{ px: 1.5, py: 0.5, bgcolor: "#f0f0f0", borderRadius: "6px", fontSize: "0.75rem", fontWeight: 700, color: "#555" }}>
                                                AGE RATING: {movieDetails?.age_rating}+
                                            </Box>
                                        </Box>

                                        <Typography variant="h4" sx={{ fontWeight: 800, mb: 2, color: "#222" }}>
                                            {movieDetails?.title}
                                        </Typography>

                                        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                            <Box>
                                                <Typography sx={{ fontWeight: 700, color: PRIMARY_TEAL, fontSize: '0.9rem', textTransform: 'uppercase', mb: 0.5 }}>
                                                    Overview
                                                </Typography>
                                                <Typography sx={{ color: "#555", lineHeight: 1.6 }}>
                                                    {movieDetails?.description}
                                                </Typography>
                                            </Box>

                                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                                <Box>
                                                    <Typography sx={{ fontWeight: 700, color: PRIMARY_TEAL, fontSize: '0.8rem', textTransform: 'uppercase' }}>
                                                        Release Date
                                                    </Typography>
                                                    <Typography sx={{ color: "#333", fontWeight: 500 }}>
                                                        {movieDetails?.release_date}
                                                    </Typography>
                                                </Box>

                                                <Box>
                                                    <Typography sx={{ fontWeight: 700, color: PRIMARY_TEAL, fontSize: '0.8rem', textTransform: 'uppercase' }}>
                                                        Status
                                                    </Typography>
                                                    <Typography sx={{ color: "#333", fontWeight: 500 }}>
                                                        {movieDetails?.status}
                                                    </Typography>
                                                </Box>

                                                <Box>
                                                    <Typography sx={{ fontWeight: 700, color: PRIMARY_TEAL, fontSize: '0.8rem', textTransform: 'uppercase' }}>
                                                        Is Premium
                                                    </Typography>
                                                    <Typography sx={{ fontWeight: 500 }}>
                                                        {movieDetails?.is_premium ? "Yes" : "No"}
                                                    </Typography>
                                                </Box>

                                                <Box sx={{ gridColumn: 'span 2' }}>
                                                    <Typography sx={{ fontWeight: 700, color: PRIMARY_TEAL, fontSize: '0.8rem', textTransform: 'uppercase' }}>
                                                        Categories
                                                    </Typography>
                                                    <Typography sx={{ color: "#333", fontWeight: 500 }}>
                                                        {Array.isArray(movieDetails?.categories)
                                                            ? movieDetails.categories.map((cat: any) => typeof cat === 'object' ? cat.name : cat).join(" • ")
                                                            : typeof movieDetails?.categories === 'object' ? (movieDetails.categories as any).name : movieDetails?.categories}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                )}

                                {/* TRAILERS TAB */}
                                {activeTab === "trailers" && (
                                    <Box>
                                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, color: PRIMARY_TEAL }}>
                                            🎬 Available Trailers
                                        </Typography>

                                        {movieDetails.trailers && movieDetails.trailers.length > 0 ? (
                                            <Box sx={{ display: "grid", gap: 2 }}>
                                                {movieDetails.trailers.map((trailer, index) => (
                                                    <Box
                                                        key={trailer._id}
                                                        sx={{
                                                            p: 2,
                                                            bgcolor: "#f8f9fa",
                                                            borderRadius: 2,
                                                            border: "1px solid #e0e0e0",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: 2
                                                        }}
                                                    >
                                                        <Box
                                                            sx={{
                                                                width: 80,
                                                                height: 60,
                                                                bgcolor: "#333",
                                                                borderRadius: 1,
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                cursor: "pointer",
                                                                position: "relative"
                                                            }}
                                                            onClick={() => setPlayingVideo(playingVideo === trailer.video_url ? null : trailer.video_url)}
                                                        >
                                                            {playingVideo === trailer.video_url ? (
                                                                <Typography sx={{ color: "#fff", fontSize: "0.7rem" }}>⏸</Typography>
                                                            ) : (
                                                                <Typography sx={{ color: "#fff", fontSize: "1.5rem" }}>▶</Typography>
                                                            )}
                                                        </Box>

                                                        <Box sx={{ flex: 1 }}>
                                                            <Typography sx={{ fontWeight: 600, color: "#333" }}>
                                                                Trailer #{index + 1}
                                                            </Typography>
                                                            <Typography sx={{ fontSize: "0.85rem", color: "#666" }}>
                                                                Language: {trailer.language || trailer.language_id}
                                                            </Typography>
                                                            {/* <Typography sx={{ fontSize: "0.75rem", color: "#999" }}>
                                                    {new Date(trailer.createdAt || "").toLocaleDateString()}
                                                </Typography> */}
                                                        </Box>

                                                        <Button
                                                            variant="contained"
                                                            size="small"
                                                            onClick={() => setPlayingVideo(playingVideo === trailer.video_url ? null : trailer.video_url)}
                                                            sx={{
                                                                bgcolor: playingVideo === trailer.video_url ? "#666" : PRIMARY_TEAL,
                                                                "&:hover": { bgcolor: playingVideo === trailer.video_url ? "#555" : "#d9a843" }
                                                            }}
                                                        >
                                                            {playingVideo === trailer.video_url ? "Pause" : "Play"}
                                                        </Button>
                                                    </Box>
                                                ))}

                                                {/* Video Player */}
                                                {playingVideo && (
                                                    <Box sx={{ mt: 2, p: 2, bgcolor: "#000", borderRadius: 2 }}>
                                                        <video
                                                            controls
                                                            autoPlay
                                                            style={{ width: "100%", borderRadius: 8 }}
                                                            src={playingVideo}
                                                            onEnded={() => setPlayingVideo(null)}
                                                        />
                                                    </Box>
                                                )}
                                            </Box>
                                        ) : (
                                            <Box sx={{ textAlign: "center", py: 4, color: "#999" }}>
                                                <Typography variant="h6">No Trailers Available</Typography>
                                                <Typography variant="body2">Upload trailers using the green upload button</Typography>
                                            </Box>
                                        )}
                                    </Box>
                                )}

                                {/* FULL MOVIES TAB */}
                                {activeTab === "movies" && (
                                    <Box>
                                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, color: PRIMARY_TEAL }}>
                                            🎥 Full Movie Videos
                                        </Typography>

                                        {movieDetails.fullVideos && movieDetails.fullVideos.length > 0 ? (
                                            <Box sx={{ display: "grid", gap: 2 }}>
                                                {movieDetails.fullVideos.map((video, index) => (
                                                    <Box
                                                        key={video._id}
                                                        sx={{
                                                            p: 2,
                                                            bgcolor: "#f8f9fa",
                                                            borderRadius: 2,
                                                            border: "1px solid #e0e0e0",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: 2
                                                        }}
                                                    >
                                                        <Box
                                                            sx={{
                                                                width: 80,
                                                                height: 60,
                                                                bgcolor: "#333",
                                                                borderRadius: 1,
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                cursor: "pointer"
                                                            }}
                                                            onClick={() => setPlayingVideo(playingVideo === video.video_url ? null : video.video_url)}
                                                        >
                                                            {playingVideo === video.video_url ? (
                                                                <Typography sx={{ color: "#fff", fontSize: "0.7rem" }}>⏸</Typography>
                                                            ) : (
                                                                <Typography sx={{ color: "#fff", fontSize: "1.5rem" }}>▶</Typography>
                                                            )}
                                                        </Box>

                                                        <Box sx={{ flex: 1 }}>
                                                            <Typography sx={{ fontWeight: 600, color: "#333" }}>
                                                                Full Movie #{index + 1}
                                                            </Typography>
                                                            <Typography sx={{ fontSize: "0.85rem", color: "#666" }}>
                                                                Language: {video.language || video.language_id}
                                                            </Typography>
                                                            {/* <Typography sx={{ fontSize: "0.75rem", color: "#999" }}>
                                                    {new Date(video.createdAt || "").toLocaleDateString()}
                                                </Typography> */}
                                                        </Box>

                                                        <Button
                                                            variant="contained"
                                                            size="small"
                                                            onClick={() => setPlayingVideo(playingVideo === video.video_url ? null : video.video_url)}
                                                            sx={{
                                                                bgcolor: playingVideo === video.video_url ? "#666" : PRIMARY_TEAL,
                                                                "&:hover": { bgcolor: playingVideo === video.video_url ? "#555" : "#d9a843" }
                                                            }}
                                                        >
                                                            {playingVideo === video.video_url ? "Pause" : "Play"}
                                                        </Button>
                                                    </Box>
                                                ))}

                                                {/* Video Player */}
                                                {playingVideo && (
                                                    <Box sx={{ mt: 2, p: 2, bgcolor: "#000", borderRadius: 2 }}>
                                                        <video
                                                            controls
                                                            autoPlay
                                                            style={{ width: "100%", borderRadius: 8 }}
                                                            src={playingVideo}
                                                            onEnded={() => setPlayingVideo(null)}
                                                        />
                                                    </Box>
                                                )}
                                            </Box>
                                        ) : (
                                            <Box sx={{ textAlign: "center", py: 4, color: "#999" }}>
                                                <Typography variant="h6">No Full Movies Available</Typography>
                                                <Typography variant="body2">Upload full movies using the green upload button</Typography>
                                            </Box>
                                        )}
                                    </Box>
                                )}

                                {/* Close Button */}
                                <Box sx={{ textAlign: "right", mt: 4 }}>
                                    <Button
                                        variant="contained"
                                        onClick={() => {
                                            setViewModalOpen(false);
                                            setActiveTab("details");
                                            setPlayingVideo(null);
                                        }}
                                        sx={{
                                            backgroundColor: PRIMARY_TEAL,
                                            px: 4,
                                            py: 1,
                                            borderRadius: '8px',
                                            fontWeight: 'bold',
                                            textTransform: 'none',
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

            {/* ==================== ADD/EDIT MODAL ==================== */}
            <Modal open={addModalOpen} onClose={() => setAddModalOpen(false)}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 700,
                        maxHeight: "90vh",
                        overflowY: "auto",
                        bgcolor: "#fff",
                        borderRadius: 3,
                        boxShadow: 24,
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            background: `linear-gradient(135deg, ${PRIMARY_TEAL}, #f6b657)`,
                            color: "#fff",
                            px: 4,
                            py: 2,
                            position: "sticky",
                            top: 0,
                            zIndex: 10
                        }}
                    >
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {isEdit ? "Update Movie" : "Add New Movie"}
                        </Typography>
                    </Box>

                    {/* Form */}
                    <Box sx={{ p: 4, display: "flex", flexDirection: "column", gap: 3 }}>

                        {/* Title */}
                        <TextField
                            label="Title"
                            name="title"
                            value={addPlan.title}
                            onChange={handleAddChange}
                            fullWidth
                            required
                        />

                        {/* Description */}
                        <TextField
                            label="Description"
                            name="description"
                            value={addPlan.description}
                            onChange={handleAddChange}
                            fullWidth
                            multiline
                            rows={3}
                        />

                        {/* Release Date & Age Rating */}
                        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3 }}>
                            <TextField
                                label="Release Date"
                                name="release_date"
                                type="date"
                                value={addPlan.release_date}
                                onChange={handleAddChange}
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                            />

                            <TextField
                                label="Age Rating"
                                name="age_rating"
                                value={addPlan.age_rating}
                                onChange={handleAddChange}
                                fullWidth
                                placeholder="e.g., 13, 16, 18"
                            />
                        </Box>

                        {/* 👈 Main Category (Single Select) */}
                        <FormControl fullWidth required>
                            <InputLabel>Main Category</InputLabel>
                            <Select
                                name="main_category"
                                value={addPlan.main_category}
                                onChange={(e) => {
                                    const mainCatId = e.target.value as string;
                                    setAddPlan({
                                        ...addPlan,
                                        main_category: mainCatId,
                                        categories: [] // Reset sub categories when main changes
                                    });
                                    // Fetch sub categories
                                    if (mainCatId) {
                                        fetchSubCategoriesByMainCategories([mainCatId]);
                                    } else {
                                        setSubCategoryList([]);
                                    }
                                }}
                            >
                                <MenuItem value="">
                                    <em>Select Main Category</em>
                                </MenuItem>
                                {mainCategoryList.map((cat) => (
                                    <MenuItem key={cat._id} value={cat._id}>
                                        {cat.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* 👈 Sub Categories (Multi Select) */}
                        {/* 👈 Sub Categories (Multi Select) - FIXED */}
                        <FormControl
                            fullWidth
                            disabled={!addPlan.main_category || subCategoryList.length === 0}
                            error={addPlan.categories.length === 0 && addPlan.main_category !== ""}
                        >
                            <InputLabel>Sub Categories *</InputLabel>
                            <Select
                                multiple
                                name="categories"
                                value={addPlan.categories} // Array of IDs
                                onChange={(e) => {
                                    const selectedValues = e.target.value as string[];
                                    console.log("Selected Sub Categories:", selectedValues); // Debug log
                                    setAddPlan({
                                        ...addPlan,
                                        categories: selectedValues
                                    });
                                }}
                                renderValue={(selected) => {
                                    // 👈 FIXED: Properly render selected category names
                                    const selectedIds = selected as string[];
                                    if (selectedIds.length === 0) return <em>Select Sub Categories</em>;

                                    const selectedNames = subCategoryList
                                        .filter(cat => selectedIds.includes(cat._id))
                                        .map(cat => cat.name);

                                    return (
                                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                                            {selectedNames.map((name, index) => (
                                                <Chip
                                                    key={index}
                                                    label={name}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: PRIMARY_TEAL,
                                                        color: "white",
                                                        fontWeight: 500
                                                    }}
                                                />
                                            ))}
                                        </Box>
                                    );
                                }}
                                MenuProps={{
                                    PaperProps: {
                                        style: {
                                            maxHeight: 224,
                                            width: 250,
                                        },
                                    },
                                }}
                            >
                                {subCategoryList.length === 0 ? (
                                    <MenuItem disabled>
                                        <em>First select a main category</em>
                                    </MenuItem>
                                ) : (
                                    subCategoryList.map((cat) => (
                                        <MenuItem key={cat._id} value={cat._id}>
                                            <Checkbox
                                                checked={addPlan.categories.indexOf(cat._id) > -1}
                                                sx={{
                                                    color: PRIMARY_TEAL,
                                                    '&.Mui-checked': {
                                                        color: PRIMARY_TEAL,
                                                    },
                                                }}
                                            />
                                            <ListItemText primary={cat.name} />
                                        </MenuItem>
                                    ))
                                )}
                            </Select>
                            {addPlan.categories.length === 0 && addPlan.main_category !== "" && (
                                <FormHelperText>Please select at least one sub category</FormHelperText>
                            )}
                        </FormControl>

                        {/* Type (if needed separately) */}
                        {/* <TextField
                            label="Type"
                            name="type"
                            value={addPlan.type}
                            onChange={handleAddChange}
                            fullWidth
                            placeholder="e.g., movie, series"
                        /> */}

                        {/* Is Premium & Status */}
                        <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Switch
                                    name="is_premium"
                                    checked={addPlan.is_premium}
                                    onChange={handleAddChange}
                                />
                                <Typography>Premium Movie</Typography>
                            </Box>
                        </Box>

                        {/* 👈 Poster Upload */}
                        <Box>
                            <Typography variant="subtitle2" sx={{ mb: 1, color: "#666" }}>
                                Poster Image *
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                <Button
                                    variant="outlined"
                                    component="label"
                                    sx={{
                                        borderColor: PRIMARY_TEAL,
                                        color: PRIMARY_TEAL,
                                        "&:hover": { borderColor: "#d9a843", color: "#d9a843" }
                                    }}
                                >
                                    Choose Poster
                                    <input
                                        type="file"
                                        accept="image/*"
                                        hidden
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                            const file = e.target.files ? e.target.files[0] : null;
                                            setAddPlan(prev => ({
                                                ...prev,
                                                poster: file
                                            }));
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    setPosterPreview(reader.result as string);
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                    />
                                </Button>
                                <Typography variant="caption" sx={{ color: "#666" }}>
                                    {addPlan.poster ? addPlan.poster.name : "No file chosen"}
                                </Typography>
                            </Box>

                            {/* Poster Preview */}
                            {posterPreview && (
                                <Box sx={{ mt: 2, position: "relative" }}>
                                    <Avatar
                                        src={posterPreview}
                                        variant="rounded"
                                        sx={{
                                            width: "100%",
                                            height: 200,
                                            objectFit: "cover",
                                            border: '2px solid #ddd',
                                            borderRadius: 2
                                        }}
                                    />
                                    <IconButton
                                        size="small"
                                        sx={{
                                            position: "absolute",
                                            top: 8,
                                            right: 8,
                                            bgcolor: "rgba(255,255,255,0.9)",
                                            "&:hover": { bgcolor: "rgba(255,255,255,1)" }
                                        }}
                                        onClick={() => {
                                            setPosterPreview(null);
                                            setAddPlan(prev => ({ ...prev, poster: null }));
                                        }}
                                    >
                                        <DeleteIcon fontSize="small" color="error" />
                                    </IconButton>
                                </Box>
                            )}
                        </Box>
                    </Box>

                    {/* Footer */}
                    <Box
                        sx={{
                            p: 3,
                            borderTop: "1px solid #eee",
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 2,
                            position: "sticky",
                            bottom: 0,
                            bgcolor: "#fff"
                        }}
                    >
                        <Button
                            variant="outlined"
                            onClick={() => setAddModalOpen(false)}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleSavePlan}
                            disabled={loading || !addPlan.title || !addPlan.main_category}
                            sx={{
                                bgcolor: PRIMARY_TEAL,
                                px: 4,
                                "&:hover": { bgcolor: "#d9a843" },
                                "&.Mui-disabled": { bgcolor: "#ccc" }
                            }}
                            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
                        >
                            {loading ? "Saving..." : (isEdit ? "Update Movie" : "Create Movie")}
                        </Button>
                    </Box>
                </Box>
            </Modal>

            {/* ==================== VIDEO UPLOAD MODAL ==================== */}
            <Modal
                open={uploadModalOpen}
                onClose={() => !uploadLoading && setUploadModalOpen(false)}
            >
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 500,
                        maxHeight: "90vh",
                        overflowY: "auto",
                        bgcolor: "#fff",
                        borderRadius: 3,
                        boxShadow: 24,
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            background: `linear-gradient(135deg, ${PRIMARY_TEAL}, #f6b657)`,
                            color: "#fff",
                            px: 4,
                            py: 2
                        }}
                    >
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            Upload Video
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            {selectedMovieForUpload?.title}
                        </Typography>
                    </Box>

                    {/* Form */}
                    <Box sx={{ p: 4, display: "flex", flexDirection: "column", gap: 3 }}>

                        {/* Video Type */}
                        <FormControl fullWidth>
                            <InputLabel>Video Type</InputLabel>
                            <Select
                                name="video_type"
                                value={videoUploadData.video_type}
                                onChange={(e) => setVideoUploadData(prev => ({
                                    ...prev,
                                    video_type: e.target.value as string
                                }))}
                            >
                                <MenuItem value="trailer">🎬 Trailer</MenuItem>
                                <MenuItem value="full_video">🎥 Full Movie</MenuItem>
                            </Select>
                        </FormControl>

                        {/* Language */}
                        <FormControl fullWidth>
                            <InputLabel>Language *</InputLabel>
                            <Select
                                name="language_id"
                                value={videoUploadData.language_id}
                                onChange={(e) => setVideoUploadData(prev => ({
                                    ...prev,
                                    language_id: e.target.value as string
                                }))}
                                required
                            >
                                {languages.length === 0 ? (
                                    <MenuItem disabled value="">
                                        <em>Loading languages...</em>
                                    </MenuItem>
                                ) : (
                                    languages.map((lang) => (
                                        <MenuItem key={lang._id} value={lang._id}>
                                            {lang.name}
                                        </MenuItem>
                                    ))
                                )}
                            </Select>
                        </FormControl>

                        {/* Video File */}
                        <Box>
                            <TextField
                                type="file"
                                name="video"
                                inputProps={{
                                    accept: "video/*",
                                    multiple: false
                                } as any}
                                onChange={handleVideoUploadChange}
                                fullWidth
                                helperText="Select video file (MP4, AVI, MOV, etc.) - Max 500MB"
                            />

                            {videoPreview && videoUploadData.video && (
                                <Box sx={{ mt: 2, p: 2, bgcolor: "#f5f5f5", borderRadius: 2, border: "1px solid #4caf50" }}>
                                    <Typography variant="body2" sx={{ color: "#2e7d32", fontWeight: 600, mb: 0.5 }}>
                                        ✅ {videoUploadData.video.name}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: "#666" }}>
                                        Size: {(videoUploadData.video.size / (1024 * 1024)).toFixed(2)} MB
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: "#666", display: "block" }}>
                                        Type: {videoUploadData.video.type}
                                    </Typography>
                                </Box>
                            )}
                        </Box>

                        {/* Info Box */}
                        <Box sx={{ p: 2, bgcolor: "#fff3e0", borderRadius: 2, border: "1px solid #e49319" }}>
                            <Typography variant="body2" sx={{ color: "#e65100", fontSize: "0.85rem" }}>
                                <strong>Note:</strong> Uploading <strong>{videoUploadData.video_type === "trailer" ? "Trailer" : "Full Movie"}</strong> for{' '}
                                <strong>{selectedMovieForUpload?.title}</strong>
                            </Typography>
                        </Box>
                    </Box>

                    {/* Footer */}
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
                            onClick={() => setUploadModalOpen(false)}
                            disabled={uploadLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleVideoUpload}
                            disabled={uploadLoading || !videoUploadData.video || !videoUploadData.language_id}
                            sx={{
                                bgcolor: PRIMARY_TEAL,
                                px: 4,
                                "&:hover": { bgcolor: "#d9a843" },
                                "&.Mui-disabled": {
                                    bgcolor: "#ccc",
                                    color: "#666"
                                }
                            }}
                            startIcon={uploadLoading ? <CircularProgress size={20} color="inherit" /> : <UploadIcon />}
                        >
                            {uploadLoading ? "Uploading..." : "Upload Video"}
                        </Button>
                    </Box>
                </Box>
            </Modal>
        </Box>
    );
};

export default ManageMovies;