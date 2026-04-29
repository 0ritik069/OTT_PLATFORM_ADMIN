import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Table,
  TableBody,
  TableHead,
  TableRow,
  Avatar,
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
  PlayArrow as PlayArrowIcon,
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

const ManageAd = () => {
  const navigate = useNavigate();
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  useEffect(() => {
    setPage(0);
  }, [search]);

  // View Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedAd, setSelectedAd] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  // add states

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [adForm, setAdForm] = useState({
    code: "",
    title: "",
    videoAds: null,
    is_skippable: "",
    skip_after_seconds: "",

  })


  const token = localStorage.getItem("login_token");

  //  FETCH Ads 
  const fetchAds = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${baseUrl}ads`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        setAds(response.data.data);
      }
    } catch (error) {
      const errMsg = error?.response?.data?.message || error?.response?.data?.error ||
        "failed to fetch Ads";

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
      fetchAds();
    }
  }, []);

  // View Ad Details By id 

  const adDetails = async (adId) => {
    try {
      setViewLoading(true);
      const response = await axios.post(`${baseUrl}ads/details`, { adId }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        setSelectedAd(response.data.data);
        setViewModalOpen(true);
      }
    } catch (error) {
      const errMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Failed to fetch Ad details";

      Swal.fire("Error", errMsg, "error");
    } finally {
      setViewLoading(false);
    }
  };

  // handle ad input change

  const handleAdInputChange = (e) => {
    const { name, value } = e.target;

    setAdForm((prev) => ({
      ...prev,
      [name]: name === "is_skippable"
        ? value === "true"
        : value
    }));
  };

  const handleOpenAddModal = () => {
    setAdForm({
      code: "",
      title: "",
      videoAds: null,
      is_skippable: "",
      skip_after_seconds: ""
    });
    setAddModalOpen(true);
  };


  const handleFileChange = (e) => {
    setAdForm((prev) => ({
      ...prev,
      videoAds: e.target.files[0]
    }));
  };

  // add ads api 

  const handleAddAd = async () => {
    try {
      const formData = new FormData();

      formData.append("code", adForm.code);
      formData.append("title", adForm.title);
      formData.append("videoAds", adForm.videoAds);
      formData.append("is_skippable", adForm.is_skippable);
      formData.append("skip_after_seconds", adForm.skip_after_seconds);

      const response = await axios.post(
        `${baseUrl}ads/add`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      if (response.data.success) {
        Swal.fire("Success", "Ad added successfully", "success");

        handleOpenAddModal();
        setAddModalOpen(false);
        fetchAds();
      }

    } catch (error) {
      const errMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Failed to add Ad";

      Swal.fire("Error", errMsg, "error");
      setAddModalOpen(false);
    }
  };


  //  STATUS TOGGLE 
  const handleStatusToggle = async (adId, currentStatus) => {
    try {
      const updatedStatus = !currentStatus;
      const response = await axios.post(`${baseUrl}ads/status`, {
        adId: adId,
        is_active: updatedStatus,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        setAds(prev => prev.map(p => p.id === adId ? { ...p, is_active: updatedStatus } : p));
        Swal.fire("Success", "Status updated", "success");
      }
    } catch (error) {
      const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to update status";
      Swal.fire("Error", errMsg, "error");
    }
  };

  //  Delete Ad 
  const handleDeleteAd = (adId) => {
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
          const response = await axios.post(`${baseUrl}ads/delete`, { adId }, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.data.success) {
            Swal.fire("Deleted!", "Ad Deleted", "success");
            fetchAds();
          }
        } catch (error) {
          const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Failed to Delete Ad";
          Swal.fire("Error", errMsg, "error");
        }
      }
    });
  };

  //  FILTERING 
  const filteredData = (ads || []).filter((item) => {
    const searchText = search.toLowerCase();
    return (
      (item?.code?.toLowerCase().includes(searchText)) ||
      (item?.title?.toLowerCase().includes(searchText))
    );
  });

  return (
    <Box sx={{ p: 3, backgroundColor: "#f8f9fa" }}>
      <Typography variant="h4" sx={{ fontWeight: 700, color: "#2c3e50", mb: 3 }}>
        Manage Ads
      </Typography>

      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <TextField
          size="small"
          placeholder="Search Code or Title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <SearchIcon sx={{ color: "gray", mr: 1 }} /> }}
          sx={{ backgroundColor: "#fff", width: 320 }}
        />
        <Button
          variant="contained"
          startIcon={<AddCircleIcon />}
          onClick={() => setAddModalOpen(true)}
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
          Add Ads
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: PRIMARY_TEAL }}>
              <TableCell sx={{ color: "#fff", fontWeight: 700 }}>SR No.</TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Play Ad</TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Code</TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Title</TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Skip Ad</TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Status</TableCell>
              <TableCell sx={{ color: "#fff", fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} align="center"><CircularProgress sx={{ color: PRIMARY_TEAL }} /></TableCell></TableRow>
            ) : filteredData.length > 0 ? (
              filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item, index) => (
                <TableRow key={item.id} hover>
                  <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                  <TableCell>
                    <Avatar
                      variant="circular"
                      sx={{
                        width: 60,
                        height: 60,
                        bgcolor: "#fff",
                        border: "2px solid #e49319",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          transform: "scale(1.1)",
                          bgcolor: "#ffe5e5"
                        }
                      }}
                      onClick={() => {
                        if (item.ad_url) {
                          window.open(item.ad_url, "_blank");
                        }
                      }}
                    >
                      <PlayArrowIcon
                        sx={{
                          color: "red",
                          fontSize: 36,
                          transition: "transform 0.3s",
                          ".MuiAvatar-root:hover &": {
                            transform: "scale(1.2)"
                          }
                        }}
                      />
                    </Avatar>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{item.code}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{item.title}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{item.is_skippable ? "Yes" : "No"} </TableCell>
                  <TableCell>
                    <Switch checked={item.is_active}
                      onChange={() => handleStatusToggle(item.id, item.is_active)}
                      color="primary"
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <IconButton
                        onClick={() => adDetails(item.id)}
                        sx={{ color: PRIMARY_TEAL }}
                      >
                        <VisibilityIcon />
                      </IconButton>
                      <Typography sx={{ mx: 0.5, color: "#ccc" }}>|</Typography>
                      <IconButton
                        // onClick={() => handleEditClick(item.code)} 
                        sx={{ color: PRIMARY_TEAL }}
                      >
                        <EditIcon />
                      </IconButton>
                      <Typography sx={{ mx: 0.5, color: "#ccc" }}>|</Typography>
                      <IconButton
                        onClick={() => handleDeleteAd(item.id)}
                        sx={{ color: 'red' }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={6} align="center">No Ads Found</TableCell></TableRow>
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
          ) : selectedAd ? (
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
                  {selectedAd?.title}
                </Typography>
              </Box>

              {/* CONTENT */}
              <Box sx={{ p: 4 }}>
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
                    {selectedAd?.code}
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
                  {/* Ad time*/}
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        color: PRIMARY_TEAL,
                        fontSize: "0.8rem",
                        textTransform: "uppercase",
                      }}
                    >
                      Ad Time
                    </Typography>

                    <Typography sx={{ fontWeight: 500 }}>
                      {selectedAd?.duration_seconds} Seconds
                    </Typography>
                  </Box>

                  {/* skip time */}
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        color: PRIMARY_TEAL,
                        fontSize: "0.8rem",
                        textTransform: "uppercase",
                      }}
                    >
                      Skip Time
                    </Typography>
                    <Typography sx={{ fontWeight: 500 }}>
                      {selectedAd?.skip_after_seconds} Seconds
                    </Typography>
                  </Box>

                  {/* skip ad ? */}
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        color: PRIMARY_TEAL,
                        fontSize: "0.8rem",
                        textTransform: "uppercase",
                      }}
                    >
                      Skip Ad
                    </Typography>

                    <Typography sx={{ fontWeight: 500 }}>
                      {selectedAd?.is_skippable ? "Yes" : "No"}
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
                      {selectedAd?.is_active ? "Active" : "Inactive"}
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

      {/* add modal */}
      <Modal open={addModalOpen} onClose={() => setAddModalOpen(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 600,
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
              Add New Ad

            </Typography>
          </Box>
          <Box sx={{ p: 3, display: "grid", gridTemplateColumns: "1fr ", gap: 3 }}>
            <TextField
              fullWidth
              label="Code"
              name="code"
              value={adForm.code}
              onChange={handleAdInputChange}
            />

            <TextField
              fullWidth
              label="Title"
              name="title"
              value={adForm.title}
              onChange={handleAdInputChange}
            />

            <TextField
              select
              fullWidth
              label="Is Skippable"
              name="is_skippable"
              value={adForm.is_skippable}
              onChange={handleAdInputChange}
            >
              <MenuItem value="">Select Option</MenuItem>
              <MenuItem value="true">Yes</MenuItem>
              <MenuItem value="false">No</MenuItem>
            </TextField>

            <TextField
              fullWidth
              label="Skip After Seconds"
              name="skip_after_seconds"
              type="number"
              value={adForm.skip_after_seconds}
              onChange={handleAdInputChange}

            />
            <Button variant="outlined" component="label">
              Upload Video
              <input
                type="file"
                hidden
                onChange={handleFileChange}
              />
            </Button>
            {adForm.videoAds && (
              <Typography sx={{ fontSize: "14px", color: "gray" }}>
                Selected File: {adForm.videoAds.name}
              </Typography>
            )}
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

              onClick={handleAddAd}
              sx={{ bgcolor: PRIMARY_TEAL, px: 4 }}
            >
              Add Ad
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default ManageAd;