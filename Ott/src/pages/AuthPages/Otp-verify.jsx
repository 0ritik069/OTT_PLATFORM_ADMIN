import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Card, TextField, Button, Typography, Grid } from '@mui/material';
import Swal from 'sweetalert2';
import axios from 'axios';
import { baseUrl } from '../../components/features/BaseUrl';

const OtpVerify = () => {
    const navigate = useNavigate();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [error, setError] = useState('');

    // Handle OTP input change
    const handleOtpChange = (e, index) => {
        const value = e.target.value;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        if (value && index < 5) {
            document.getElementById(`otp-input-${index + 1}`).focus();
        }
    };

    // Handle form submission
    const handleSubmit = async (event) => {
        event.preventDefault();

        const otpString = otp.join('');

        if (otpString.length !== 6) {
            setError('Please enter a 6-digit OTP.');
            return;
        }

        setError('');

        const token = localStorage.getItem('forgotToken');

        if (!token) {
            Swal.fire({
                icon: 'error',
                title: 'Unauthorized',
                text: 'No authentication token found.',
            });
            return;
        }

        try {
            //  verify OTP
            const response = await axios.post(
                `${baseUrl}verifyOtp`,
                { otp: otpString },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'OTP Verified!',
                    text: 'Your OTP has been successfully verified.',
                    timer: 2000,
                    showConfirmButton: false,
                });

                localStorage.setItem("ResetToken", response.data.resetToken);
                navigate('/reset-password');
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Verification Failed',
                    text: response.data.message || 'Invalid OTP, please try again.',
                });
            }
        } catch (error) {
            // Handle API error
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response?.data?.message || 'Something went wrong! Please try again.',
            });
        }
    };

    const handleBackspace = (e, index) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            document.getElementById(`otp-input-${index - 1}`).focus();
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
                    width: 500,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                    borderRadius: '10px',
                    p: 5,
                }}
            >
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', mt: 2, color: '#e49319' }}>
                        OTP Verification
                    </Typography>
                    <Typography variant="body1" component="div" sx={{ color: '#555', mt: 2, fontWeight: 600 }}>
                        Enter The OTP Sent To your Email
                    </Typography>
                </Box>

                {error && (
                    <Typography color="error" variant="body2" sx={{ mb: 2, textAlign: 'center' }}>
                        {error}
                    </Typography>
                )}

                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
                    {/* OTP Input Fields */}
                    <Grid container spacing={1} justifyContent="center">
                        {otp.map((digit, index) => (
                            <Grid item key={index}>
                                <TextField
                                    value={digit}
                                    onChange={(e) => handleOtpChange(e, index)}
                                    inputProps={{
                                        maxLength: 1,
                                        style: { textAlign: 'center', fontWeight: 'bold' },
                                    }}
                                    sx={{
                                        width: '60px',
                                        height: '60px',
                                    }}
                                    variant="outlined"
                                    size="small"
                                    autoFocus={index === 0}
                                    id={`otp-input-${index}`}
                                    onKeyDown={(e) => handleBackspace(e, index)}
                                />
                            </Grid>
                        ))}
                    </Grid>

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
                        Verify OTP
                    </Button>
                </Box>
            </Card>
        </Box>
    );
};

export default OtpVerify;
