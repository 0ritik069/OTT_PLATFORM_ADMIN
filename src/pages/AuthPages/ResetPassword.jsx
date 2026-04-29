import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Card, TextField, Button, Typography, IconButton, InputAdornment } from '@mui/material';
import { Lock as LockIcon, Visibility, VisibilityOff } from '@mui/icons-material';
import Swal from 'sweetalert2';
import axios from 'axios';
import { baseUrl } from '../../components/features/BaseUrl';
const ResetPassword = () => {
    const navigate = useNavigate();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');

    // Handle form field changes
    const handleNewPasswordChange = (e) => {
        setNewPassword(e.target.value);
    };

    const handleConfirmPasswordChange = (e) => {
        setConfirmPassword(e.target.value);
    };

    // Handle form submission
    const handleSubmit = async (event) => {
        event.preventDefault();

        // Validate the passwords
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (!newPassword || !confirmPassword) {
            setError('New Password and Confirm Password are required.');
            return;
        }

        setError('');
        const token = localStorage.getItem('ResetToken');
        if (!token) {
            Swal.fire({
                icon: 'error',
                title: 'Unauthorized',
                text: 'No authentication token found.',
            });
            return;
        }

        try {

            const response = await axios.post(
                `${baseUrl}resetPassword`,
                {
                    newPassword,
                    confirmPassword,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Password Reset Successful!',
                    text: 'Your password has been successfully reset.',
                    timer: 1500,
                    showConfirmButton: false,
                });

                navigate('/');
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: response.data.message || 'Failed to reset password. Please try again.',
                });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response?.data?.message || 'Something went wrong! Please try again.',
            });
        }
    };

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #4c3681 0%, #6a1b9a 100%)',
                padding: 3,
            }}
        >
            <Card
                sx={{
                    width: 450,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                    borderRadius: '10px',
                    p: 3,
                }}
            >
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <img
                        src="/assets/logh'.png"
                        alt="Logo"
                        style={{
                            width: "200px",
                            marginBottom: "20px",
                            filter: 'drop-shadow(0 0 6px rgba(249, 188, 96, 0.7))',
                            margin: '0 auto',
                            background: "#753e97",
                            padding:"5px",
                            borderRadius: "15px"

                        }}
                    />
                    <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', mt: 2 , color: '#753e97'}}>
                        Reset Password
                    </Typography>
                    <Typography variant="body1" component="div" sx={{ color: '#555', mt: 2, fontWeight: 600 }}>
                        Enter your new password below
                    </Typography>
                </Box>
                {error && (
                    <Typography color="error" variant="body2" sx={{ mb: 2, textAlign: 'center' }}>
                        {error}
                    </Typography>
                )}

                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
                    {/* New Password field */}
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="newPassword"
                        label="New Password"
                        type={showNewPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={handleNewPasswordChange}
                        sx={{
                            mb: 3,
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <LockIcon sx={{ color: '#6a1b9a' }} />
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

                    {/* Confirm Password field */}
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="confirmPassword"
                        label="Confirm Password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={handleConfirmPasswordChange}
                        sx={{
                            mb: 3,
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <LockIcon sx={{ color: '#6a1b9a' }} />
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
                        Reset Password
                    </Button>
                </Box>
            </Card>
        </Box>
    );
};

export default ResetPassword;
