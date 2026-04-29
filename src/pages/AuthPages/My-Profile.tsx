import React, { useEffect, useState, ChangeEvent } from "react";
import {
  Box,
  Card,
  Avatar,
  Typography,
  Grid,
  Button,
  TextField,
  Modal,
  Box as MuiBox,
  CircularProgress
} from "@mui/material";
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  DriveFileRenameOutline as DriveFileRenameOutlineIcon,
  Badge as BadgeIcon
} from "@mui/icons-material";
import axios from "axios";
import Swal from 'sweetalert2';
import { baseUrl } from "../../components/features/BaseUrl";

const MAIN_COLOR = "#e49319";
const BUTTON_HOVER_COLOR = '#d9a843';

// Modal styling
const modalStyle = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 500,
  height: 450,
  bgcolor: 'background.paper',
  borderRadius: 5,
  boxShadow: 24,
  p: 4,
  overflow: 'auto',
};

interface DetailRowProps {
  label: string;
  value?: string;
  icon: React.ElementType;
  color?: string;
}

const DetailRow: React.FC<DetailRowProps> = ({ label, value, icon: Icon, color }) => (
  <Box sx={{ mb: 3 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
      <Icon sx={{ fontSize: 20, color: color || '#777', mr: 1 }} />
      <Typography sx={{ fontSize: 16, color: color || '#777', fontWeight: 500 }}>
        {label}
      </Typography>
    </Box>
    <Typography
      sx={{
        fontSize: 19,
        fontWeight: 600,
        color: '#333',
        pl: 5,
        ...(label === 'Account Status' && color && { color: color })
      }}
    >
      {value}
    </Typography>
  </Box>
);

interface Profile {
  name: string;
  email: string;
  phone?: string;
  role?: string;
  profileImage?: string;
}

interface ProfileFormData {
  name: string;
  email: string;
  phone: string;
  profileImage: File | string | null;
}

const MyProfile: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [formData, setFormData] = useState<ProfileFormData>({
    name: "",
    email: "",
    phone: "",
    profileImage: null,
  });

  const token = localStorage.getItem("login_token");

  // Fetch Profile data
  const fetchProfile = () => {
    axios.post(`${baseUrl}getProfile`, {}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(response => {
        if (response.data.success) {
          setProfile(response.data.data);
          setFormData({
            name: response.data.data.name,
            email: response.data.data.email,
            phone: response.data.data.phone || "",
            profileImage: response.data.data.profileImage || null,
          });
        }
        else {
          setError("Failed to fetch profile.");
          console.error(error);
        }
      })
      .catch(err => {
        setError("An error occurred while fetching profile.");
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: err.message || 'Something went wrong!',
        });
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleModalOpen = () => setOpenModal(true);
  const handleModalClose = () => setOpenModal(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prevData) => ({
        ...prevData,
        profileImage: e.target.files![0],
      }));
    }
  };

  // update profile
  const handleProfileUpdate = () => {
    if (!token) {
      Swal.fire({
        icon: 'error',
        title: 'No Token',
        text: 'User not authenticated!',
      });
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("email", formData.email);
    formDataToSend.append("phone", formData.phone);
    if (formData.profileImage instanceof File) {
      formDataToSend.append("profileImage", formData.profileImage);
    }

    setLoading(true);

    // API Request for Profile Update
    axios.post(`${baseUrl}updateProfile`, formDataToSend, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    })
      .then((response) => {
        if (response.data.success) {
          fetchProfile();
          Swal.fire({
            icon: 'success',
            title: 'Profile Updated!',
            text: 'Your profile has been updated successfully.',
          });
          window.dispatchEvent(new Event("profileUpdated"));
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Update Failed',
            text: response.data.message,
          });
        }
      })
      .catch((error) => {
        let errorMessage = 'Something went wrong!';
        if (error.response && error.response.data && error.response.data.message) {
          errorMessage = error.response.data.message;
        }
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: errorMessage,
        });
      })
      .finally(() => setLoading(false));

    handleModalClose();
  };

  const { name, email, role, profileImage, phone } = profile || {};

  const avatarUrl = profileImage;

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', mt: 5 }}>
        <Typography>Loading...</Typography>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography
        variant="h4"
        sx={{
          fontWeight: 700,
          mb: 4,
          color: MAIN_COLOR,
          letterSpacing: "0.5px",
        }}
      >
        My Profile
      </Typography>

      <Card
        sx={{
          mt: 9,
          p: { xs: 3, md: 6 },
          borderRadius: "15px",
          boxShadow: "0 4px 8px rgba(0,0,0,0.6)",
          maxWidth: "1000px",
          mx: "auto",
        }}
      >
        <Grid container spacing={8} alignItems="flex-start">
          <Grid xs={12} md={4} sx={{ textAlign: 'center' }}>
            <Box sx={{ p: 1 }}>
              <Avatar
                sx={{
                  width: 250,
                  height: 250,
                  bgcolor: MAIN_COLOR,
                  mx: "auto",
                  mt: 1,
                  mb: 3,
                  boxShadow: "0 6px 18px rgba(235, 207, 52, 0.4)",
                }}
                alt={name}
                src={avatarUrl}
              />
            </Box>
          </Grid>
          <Grid xs={12} md={8}>
            <Grid container spacing={6} sx={{ ml: 3 }}>
              <Grid xs={12} md={6} sx={{ mt: 3 }}>
                <DetailRow label="Name" value={name} icon={DriveFileRenameOutlineIcon} color={MAIN_COLOR} />
                <DetailRow label="Email" value={email} icon={EmailIcon} color={MAIN_COLOR} />
                <DetailRow label="Phone Number" value={phone || "NA"} icon={PhoneIcon} color={MAIN_COLOR} />
                <DetailRow label="Role" value={role} icon={BadgeIcon} color={MAIN_COLOR} />
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'flex-start', pl: 10, mt: 7 }}>
              <Button
                variant="contained"
                startIcon={<PersonIcon />}
                sx={{
                  bgcolor: MAIN_COLOR,
                  py: 1.5,
                  minWidth: 200,
                  textTransform: 'none',
                  fontSize: 16,
                  '&:hover': { bgcolor: BUTTON_HOVER_COLOR }
                }}
                onClick={handleModalOpen}
              >
                Update Profile
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Card>

      {/* Modal for Profile Update */}
      <Modal
        open={openModal}
        onClose={handleModalClose}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <MuiBox sx={modalStyle}>
          <Typography id="modal-title" variant="h6" component="h2" sx={{ mb: 3 }}>
            Update Profile
          </Typography>
          <TextField
            label="Name"
            fullWidth
            name="name"
            value={formData.name}
            onChange={handleChange}
            sx={{ mb: 3 }}
          />
          <TextField
            label="Email"
            fullWidth
            name="email"
            value={formData.email}
            onChange={handleChange}
            sx={{ mb: 3 }}
          />
          <TextField
            label="Phone"
            fullWidth
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            sx={{ mb: 3 }}
          />
          <input
            type="file"
            name="profileImage"
            onChange={handleImageChange}
            style={{ display: 'block', marginBottom: '10px' }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              onClick={handleProfileUpdate}
              sx={{ mt: 2, bgcolor: MAIN_COLOR, '&:hover': { bgcolor: BUTTON_HOVER_COLOR } }}
            >
              Submit
            </Button>
          </Box>
        </MuiBox>
      </Modal>
    </Box>
  );
};

export default MyProfile;
