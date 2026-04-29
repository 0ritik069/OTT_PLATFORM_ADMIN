import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    TextField,
    Button,
    Typography,
    InputAdornment,
    IconButton
} from '@mui/material';
import { Lock as LockIcon, Person as PersonIcon, Visibility, VisibilityOff } from '@mui/icons-material';
import Swal from 'sweetalert2';
import axios from 'axios';
import { baseUrl } from '../../components/features/BaseUrl';

const ChangePassword = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [error, setError] = useState('');
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Handle form data change
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    // Handle password change
    const handlePasswordChange = async (event) => {
        event.preventDefault();

        const { oldPassword, newPassword, confirmPassword } = formData;

        // Validation
        if (!oldPassword || !newPassword || !confirmPassword) {
            setError("All fields are required.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("New password and confirm password do not match.");
            return;
        }

        setError('');

        const token = localStorage.getItem("login_token");

        try {
            const response = await axios.post(`${baseUrl}changePassword`, {
                oldPassword,
                newPassword,
                confirmPassword,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Password Changed Successfully!',
                    text: 'Your password has been updated.',
                    timer: 2000,
                    showConfirmButton: false,
                });
                navigate('/');
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Password Change Failed',
                    text: response.data.message || 'Please try again.',
                });
            }

        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: error.response?.data?.message || 'Something went wrong!',
            });
        }
    };

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '80vh',
            }}
        >
            <Card
                sx={{
                    width: 450,
                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.8)',
                    borderRadius: '10px', 
                  
                    p: 5,
                }}
            >
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <img
                        src="/assets/logh'.png"
                        alt="Logo"
                        style={{
                            width: '200px',
                            marginBottom: '20px',
                            filter: 'drop-shadow(0 0 6px rgba(249, 188, 96, 0.7))',
                            margin: '0 auto',
                            backgroundColor: "#753e97",
                            borderRadius: "15px",
                            padding: "5px"

                        }}
                    />
                    <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' ,color: '#e49319' , mt: 3 }}>
                        CHANGE PASSWORD
                    </Typography>
                </Box>

                {/* Display error if there's any */}
                {error && (
                    <Typography color="error" variant="body2" sx={{ mb: 2, textAlign: 'center' }}>
                        {error}
                    </Typography>
                )}
                <Box component="form" onSubmit={handlePasswordChange} sx={{ mt: 1 }}>

                    {/* Old Password */}
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="oldPassword"
                        label="Current Password"
                        type={showOldPassword ? 'text' : 'password'}
                        value={formData.oldPassword}
                        onChange={handleChange}
                        sx={{ mb: 2 }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <PersonIcon color="action" />
                                </InputAdornment>
                            ),
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton onClick={() => setShowOldPassword(!showOldPassword)} edge="end">
                                        {showOldPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />

                    {/* New Password */}
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="newPassword"
                        label="New Password"
                        type={showNewPassword ? 'text' : 'password'}
                        value={formData.newPassword}
                        onChange={handleChange}
                        sx={{ mb: 2 }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <LockIcon color="action" />
                                </InputAdornment>
                            ),
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge="end">
                                        {showNewPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />

                    {/* Confirm New Password */}
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="confirmPassword"
                        label="Confirm New Password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        sx={{ mb: 3 }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <LockIcon color="action" />
                                </InputAdornment>
                            ),
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        sx={{
                            mt: 2,
                            height: 50,
                            backgroundColor: '#e49319',
                            '&:hover': {
                                backgroundColor: '#d9a843',
                            },
                        }}
                    >
                        Change Password
                    </Button>
                </Box>
            </Card>
        </Box>
    );
};

export default ChangePassword;
