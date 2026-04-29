import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    TextField,
    Button,
    Typography,
    InputAdornment
} from '@mui/material';
import { Email as EmailIcon } from '@mui/icons-material';
import Swal from 'sweetalert2';
import axios from 'axios';
import { baseUrl } from '../../components/features/BaseUrl';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const handleChange = (e) => {
        setEmail(e.target.value);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!email) {
            setError("Please enter your email address.");
            return;
        }

        setError('');
        try {
            const response = await axios.post(`${baseUrl}forgotPassword`, {
                email,
            });

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'OTP Sent!',
                    text: 'An OTP has been sent to your email address.',
                    timer: 2000,
                    showConfirmButton: false,
                });

                localStorage.setItem("forgotToken", response.data.token);
                navigate('/otp-verify');
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Failed',
                    text: response.data.message || 'Please try again.',
                });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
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
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #4c3681 0%, #6a1b9a 100%)',
                padding: 3,
            }}
        >
            <Card
                sx={{
                    width: 450,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                    borderRadius: 3,
                    p: 3,
                }}
            >
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <img
                        src="/assets/logh'.png"
                        alt="Logo"
                        style={{
                            width: "200px",
                            marginBottom: "25px",
                            margin: '0 auto',
                            filter: 'drop-shadow(0 0 6px rgba(249, 188, 96, 0.7))',
                            background: "#753e97",
                            padding: "5px",
                            borderRadius: "15px "
                        }}
                    />

                    <Typography variant="h5" sx={{ fontWeight: 'bold', mt: 2, color: '#753e97' }}>
                        Forgot Password
                    </Typography>

                    <Typography
                        variant="body1"
                        sx={{ color: '#555', mt: 2, fontWeight: 600 }}
                    >
                        Enter your Email to recover your password
                    </Typography>
                </Box>

                {error && (
                    <Typography color="error" sx={{ mb: 2, textAlign: 'center' }}>
                        {error}
                    </Typography>
                )}

                <Box component="form" onSubmit={handleSubmit}>

                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        label="Email Address"
                        type="email"
                        value={email}
                        onChange={handleChange}
                        sx={{
                            mb: 3,

                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <EmailIcon sx={{ color: '#6a1b9a' }} />
                                </InputAdornment>
                            ),
                        }}
                    />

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
                        Send OTP
                    </Button>
                </Box>
            </Card>
        </Box>
    );
};

export default ForgotPassword;
