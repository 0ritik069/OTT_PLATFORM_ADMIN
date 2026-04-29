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

import { Lock as LockIcon, Person as PersonIcon, Visibility, VisibilityOff } from '@mui/icons-material';
import Swal from 'sweetalert2';
import axios from 'axios';
import { baseUrl } from '../components/features/BaseUrl';
import IconButton from '@mui/material/IconButton';
// Removed redundant subfolder imports for Visibility and VisibilityOff

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleTogglePassword = () => {
    setShowPassword(prev => !prev);
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    const identifier = event.target.email.value.trim();
    const password = event.target.password.value.trim();

    if (!identifier || !password) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Fields',
        text: 'Please enter email/phone and password!',
      });
      return;
    }

    //  Detect email or phone
    const isPhone = /^[0-9]{7,15}$/.test(identifier);

    const payload = {
      password,
      ...(isPhone ? { phone: identifier } : { email: identifier })
    };

    try {
      const response = await axios.post(
        `${baseUrl}login`,
        payload
      );

      Swal.fire({
        icon: 'success',
        title: 'Login Successful!',
        text: 'Welcome!',
        timer: 1000,
        showConfirmButton: false
      });

      const login_token = response.data.token;
      const name = response.data.name;
      const adminId = response.data.userId;
      const phone = response.data.phone;
      const email = response.data.email;
      localStorage.setItem("login_token", login_token);
      localStorage.setItem("adminId", adminId);
      localStorage.setItem("name", name);
      localStorage.setItem("email", email);
      localStorage.setItem("phone", phone);

      setTimeout(() => {
        navigate("/admin");
      }, 400);

    } catch (error) {
      let errorMessage = "Something went wrong. Please try again.";

      if (error.response) {
        if (error.response.status === 400 || error.response.status === 401) {
          errorMessage =
            error.response.data?.message ||
            "Invalid email/phone or password";
        } else if (error.response.status >= 500) {
          errorMessage = "Server error. Please try again later.";
        } else {
          errorMessage = error.response.data?.message || "Request failed";
        }
      } else if (error.request) {
        errorMessage = "Network error. Please check your internet connection.";
      } else {
        errorMessage = error.message;
      }

      Swal.fire({
        icon: 'error',
        title: 'Login Failed',
        text: errorMessage,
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
          width: { xs: '90%', sm: 450 },
          p: 3,
          borderRadius: 3,
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          background: '#fff',
          textAlign: 'center',
        }}
      >
        <Box sx={{ mb: 3, }}>
          <img
            src="/assets/logh'.png"
            alt="Logo"
            style={{
              width: '200px',
              marginBottom: '20px',
              filter: 'drop-shadow(0 0 6px rgba(249, 188, 96, 0.7))',
              margin: '0 auto',
              background: "#753e97",
              padding: "5px",
              borderRadius: "15px"

            }}
          />
          <Typography
            variant="h5"
            sx={{ fontWeight: 'bold', color: '#753e97', mb: 1 , mt: 2 }}
          >
            Hi, Welcome Back
          </Typography>
          <Typography variant="body1" sx={{ color: '#555' }}>
            Enter your credentials to continue
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleLogin}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email or Phone"
            name="email"
            size="medium"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon sx={{ color: '#6a1b9a' }} />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            id="password"
            size="medium"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon sx={{ color: '#6a1b9a' }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={handleTogglePassword} edge="end" size="small">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{
              mt: 3,
              height: 50,
              backgroundColor: '#e49319',
              fontWeight: 'bold',
              '&:hover': { backgroundColor: '#d9a843' },
            }}
          >
            LOGIN
          </Button>
        </Box>

        <Box sx={{ mt: 3 }}>
          <Typography
            component="a"
            href="/forgot-password"
            sx={{
              color: '#6a1b9a',
              textDecoration: 'none',
              fontWeight: '600',
            }}
          >
            Forgot Password?
          </Typography>
        </Box>
      </Card>
    </Box>
  );
};

export default Login;
