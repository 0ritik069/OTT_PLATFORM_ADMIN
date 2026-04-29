import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Paper,
  Container,
  useTheme,
  Grid,
  Skeleton,
  Fade,
  Grow,
  Chip,
  Avatar,
  LinearProgress,
} from '@mui/material';
import {
  People,
  Movie,
  Subscriptions,
  Category,
  Language,
  Campaign,
  PlayCircleOutlined,
  LiveTv,
  TrendingUp,
  TrendingDown,
} from '@mui/icons-material';
import CountUp from 'react-countup';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { baseUrl } from "../../components/features/BaseUrl";

// 🎨 PREMIUM COLOR SYSTEM
const THEME = {
  primary: '#e49319',
  primaryLight: '#f5b041',
  primaryDark: '#c67c0f',
  secondary: '#753e97',
  secondaryLight: '#9b59b6',
  secondaryDark: '#5a2d75',
  background: '#f8fafc',
  surface: '#ffffff',
  text: {
    primary: '#1e293b',
    secondary: '#64748b',
    muted: '#94a3b8',
  },
  gradients: {
    primary: 'linear-gradient(135deg, #e49319 0%, #f5b041 100%)',
    secondary: 'linear-gradient(135deg, #753e97 0%, #9b59b6 100%)',
    card1: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    card2: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    card3: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    card4: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    card5: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    card6: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    card7: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    glass: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    glow: '0 0 20px rgba(228, 147, 25, 0.3)',
    glowPurple: '0 0 20px rgba(117, 62, 151, 0.3)',
  },
};

// CARD CONFIG WITH GRADIENTS
const cardDetails = [
  {
    title: 'Total Users',
    valueKey: 'users',
    icon: People,
    gradient: THEME.gradients.card1,
    path: '/admin/manage-users',
    trend: '+12%',
    trendUp: true,
  },
  {
    title: 'Total Movies',
    valueKey: 'movies',
    icon: Movie,
    gradient: THEME.gradients.card2,
    path: '/admin/manage-movies',
    trend: '+8%',
    trendUp: true,
  },
  {
    title: 'Total Webseries',
    valueKey: 'webseries',
    icon: LiveTv,
    gradient: THEME.gradients.card3,
    path: '/admin/manage-webseries',
    trend: '+15%',
    trendUp: true,
  },
  {
    title: 'Categories',
    valueKey: 'categories',
    icon: Category,
    gradient: THEME.gradients.card4,
    path: '/admin/manage-category',
    trend: '+3%',
    trendUp: true,
  },
  {
    title: 'Subscription Plans',
    valueKey: 'plans',
    icon: Subscriptions,
    gradient: THEME.gradients.card5,
    path: '/admin/manage-plan',
    trend: '-2%',
    trendUp: false,
  },
  {
    title: 'Languages',
    valueKey: 'languages',
    icon: Language,
    gradient: THEME.gradients.card6,
    path: '/admin/manage-language',
    trend: '+5%',
    trendUp: true,
  },
  {
    title: 'Active Ads',
    valueKey: 'ads',
    icon: Campaign,
    gradient: THEME.gradients.card7,
    path: '/admin/manage-ad',
    trend: '+20%',
    trendUp: true,
  },
];

// 🎯 PREMIUM STAT CARD COMPONENT
const DashboardStatCard = ({ title, value, icon: Icon, gradient, onClick, trend, trendUp, loading }) => {
  if (loading) {
    return (
      <Card
        sx={{
          height: '140px',
          borderRadius: '20px',
          background: THEME.gradients.glass,
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.2)',
          overflow: 'hidden',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Skeleton variant="circular" width={48} height={48} sx={{ mb: 2 }} />
          <Skeleton variant="text" width="60%" height={20} />
          <Skeleton variant="text" width="40%" height={32} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Grow in={true} timeout={600}>
      <Card
        onClick={onClick}
        sx={{
          height: '140px',
          borderRadius: '20px',
          background: THEME.surface,
          boxShadow: THEME.shadows.md,
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: THEME.shadows.xl,
            '& .gradient-bar': {
              height: '100%',
              opacity: 0.1,
            },
            '& .icon-wrapper': {
              transform: 'scale(1.15) rotate(-10deg)',
              boxShadow: `0 8px 20px ${gradient.split(',')[0].replace('linear-gradient(135deg, ', '')}66`,
            },
          },
        }}
      >
        {/* Animated Gradient Background on Hover */}
        <Box
          className="gradient-bar"
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: gradient,
            transition: 'all 0.4s ease',
            opacity: 1,
          }}
        />

        <CardContent
          sx={{
            height: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            p: '24px !important',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="caption"
              sx={{
                color: THEME.text.secondary,
                fontWeight: 600,
                textTransform: 'uppercase',
                fontSize: '0.75rem',
                letterSpacing: '1px',
                mb: 0.5,
                display: 'block',
              }}
            >
              {title}
            </Typography>
            
            <Typography 
              variant="h3" 
              sx={{ 
                fontWeight: 800, 
                color: THEME.text.primary,
                fontSize: '2rem',
                lineHeight: 1.2,
                mb: 1,
              }}
            >
              <CountUp end={value || 0} duration={2} separator="," />
            </Typography>

            {/* Trend Indicator */}
            <Chip
              icon={trendUp ? <TrendingUp sx={{ fontSize: 14 }} /> : <TrendingDown sx={{ fontSize: 14 }} />}
              label={trend}
              size="small"
              sx={{
                height: '24px',
                fontSize: '0.75rem',
                fontWeight: 600,
                backgroundColor: trendUp ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                color: trendUp ? '#16a34a' : '#dc2626',
                borderRadius: '12px',
                '& .MuiChip-icon': {
                  color: 'inherit',
                },
              }}
            />
          </Box>

          <Box
            className="icon-wrapper"
            sx={{
              width: 56,
              height: 56,
              borderRadius: '16px',
              background: gradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: `0 4px 15px ${gradient.split(',')[0].replace('linear-gradient(135deg, ', '')}44`,
            }}
          >
            <Icon sx={{ color: '#fff', fontSize: 28 }} />
          </Box>
        </CardContent>
      </Card>
    </Grow>
  );
};

// PREMIUM CHART COMPONENTS
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Box
        sx={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(0,0,0,0.05)',
          borderRadius: '12px',
          p: 2,
          boxShadow: THEME.shadows.lg,
        }}
      >
        <Typography variant="caption" sx={{ color: THEME.text.secondary, fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography variant="body1" sx={{ color: THEME.text.primary, fontWeight: 700, mt: 0.5 }}>
          {payload[0].value.toLocaleString()}
        </Typography>
      </Box>
    );
  }
  return null;
};

// MAIN DASHBOARD COMPONENT
const AdminDashboard = () => {
  const theme = useTheme();
  const [stats, setStats] = useState({
    users: 0,
    movies: 0,
    webseries: 0,
    categories: 0,
    plans: 0,
    languages: 0,
    ads: 0,
  });
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
    const fetchAllCounts = async () => {
      setLoading(true);
      const token = localStorage.getItem("login_token");

      if (!token) {
        navigate("/");
        return;
      }

      try {
        const [usersRes, moviesRes, seriesRes, catRes, planRes, langRes, adsRes] = await Promise.all([
          axios.post(`${baseUrl}users`, {}, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
          axios.post(`${baseUrl}movies`, {}, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
          axios.post(`${baseUrl}web-series/list`, {}, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
          axios.post(`${baseUrl}category/main`, {}, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
          axios.post(`${baseUrl}plan`, {}, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
          axios.post(`${baseUrl}language`, {}, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
          axios.post(`${baseUrl}ads`, {}, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
        ]);

        setStats({
          users: usersRes?.data?.data?.length || 0,
          movies: moviesRes?.data?.totalCount || moviesRes?.data?.data?.length || 0,
          webseries: seriesRes?.data?.totalCount || seriesRes?.data?.data?.length || 0,
          categories: catRes?.data?.data?.length || 0,
          plans: planRes?.data?.data?.length || 0,
          languages: langRes?.data?.data?.length || 0,
          ads: adsRes?.data?.data?.length || 0,
        });
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllCounts();
  }, [navigate]);

  // Chart Data with Theme Colors
  const chartData = [
    { name: 'Users', value: stats.users, fill: '#667eea' },
    { name: 'Movies', value: stats.movies, fill: '#f093fb' },
    { name: 'Webseries', value: stats.webseries, fill: '#4facfe' },
    { name: 'Ads', value: stats.ads, fill: '#fa709a' },
  ];

  const pieData = [
    { name: 'Movies', value: stats.movies, color: THEME.primary },
    { name: 'Webseries', value: stats.webseries, color: THEME.secondary },
  ];

  const areaData = [
    { name: 'Mon', users: 120, content: 45 },
    { name: 'Tue', users: 150, content: 52 },
    { name: 'Wed', users: 180, content: 48 },
    { name: 'Thu', users: 220, content: 65 },
    { name: 'Fri', users: 280, content: 78 },
    { name: 'Sat', users: 350, content: 95 },
    { name: 'Sun', users: 320, content: 88 },
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      background: `linear-gradient(135deg, ${THEME.background} 0%, #f1f5f9 100%)`,
      pb: 4,
    }}>
      {/* HEADER SECTION */}
      <Box
        sx={{
          background: THEME.gradients.primary,
          color: '#fff',
          py: 4,
          mb: 4,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            opacity: 0.3,
          },
        }}
      >
        <Container maxWidth="xl">
          <Fade in={mounted} timeout={800}>
            <Box>
              <Typography variant="h3" fontWeight="800" sx={{ mb: 1, letterSpacing: '-0.5px' }}>
                Dashboard Overview
              </Typography>
              {/* <Typography variant="subtitle1" sx={{ opacity: 0.9, fontWeight: 400 }}>
                
              </Typography> */}
            </Box>
          </Fade>
        </Container>
      </Box>

      <Container maxWidth="xl">
        {/* STAT CARDS GRID */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {cardDetails.map((card, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={card.valueKey}>
              <DashboardStatCard
                title={card.title}
                value={stats[card.valueKey]}
                icon={card.icon}
                gradient={card.gradient}
                onClick={() => navigate(card.path)}
                trend={card.trend}
                trendUp={card.trendUp}
                loading={loading}
              />
            </Grid>
          ))}
        </Grid>

        {/*  CHARTS SECTION */}
        <Grid container spacing={3}>
          {/* Main Bar Chart */}
          <Grid item xs={12} lg={8}>
            <Paper
              elevation={0}
              sx={{
                p: 4,
                borderRadius: '24px',
                background: THEME.surface,
                boxShadow: THEME.shadows.md,
                border: '1px solid rgba(0,0,0,0.03)',
                height: '100%',
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                  <Typography variant="h6" fontWeight="700" sx={{ color: THEME.text.primary, mb: 0.5 }}>
                    Content & User Metrics
                  </Typography>
                  <Typography variant="caption" sx={{ color: THEME.text.secondary }}>
                    Platform growth overview
                  </Typography>
                </Box>
                <Chip 
                  label="Last 30 Days" 
                  size="small" 
                  sx={{ 
                    backgroundColor: 'rgba(228, 147, 25, 0.1)', 
                    color: THEME.primary,
                    fontWeight: 600,
                    borderRadius: '8px',
                  }} 
                />
              </Box>
              
              <Box sx={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <defs>
                      {chartData.map((entry, index) => (
                        <linearGradient key={`gradient-${index}`} id={`color${index}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={entry.fill} stopOpacity={0.8}/>
                          <stop offset="95%" stopColor={entry.fill} stopOpacity={0.4}/>
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: THEME.text.secondary, fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: THEME.text.secondary, fontSize: 12 }}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                    <Bar 
                      dataKey="value" 
                      radius={[12, 12, 0, 0]} 
                      barSize={50}
                      animationDuration={1500}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={`url(#color${index})`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>

          {/* Pie Chart & Stats */}
          <Grid item xs={12} lg={4}>
            <Grid container spacing={3} direction="column">
              <Grid item>
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    borderRadius: '24px',
                    background: THEME.surface,
                    boxShadow: THEME.shadows.md,
                    border: '1px solid rgba(0,0,0,0.03)',
                  }}
                >
                  <Typography variant="h6" fontWeight="700" sx={{ color: THEME.text.primary, mb: 1 }}>
                    Content Distribution
                  </Typography>
                  <Typography variant="caption" sx={{ color: THEME.text.secondary, display: 'block', mb: 2 }}>
                    Movies vs Webseries
                  </Typography>
                  
                  <Box sx={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {stats.movies > 0 || stats.webseries > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={5}
                            dataKey="value"
                            animationDuration={1200}
                          >
                            {pieData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={entry.color}
                                stroke={THEME.surface}
                                strokeWidth={3}
                              />
                            ))}
                          </Pie>
                          <Tooltip content={<CustomTooltip />} />
                          <Legend 
                            verticalAlign="bottom" 
                            height={36}
                            iconType="circle"
                            formatter={(value) => (
                              <span style={{ color: THEME.text.secondary, fontSize: '0.875rem', fontWeight: 500 }}>
                                {value}
                              </span>
                            )}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography color={THEME.text.muted}>No content available</Typography>
                      </Box>
                    )}
                  </Box>
                </Paper>
              </Grid>

              {/* Quick Stats */}
              {/* <Grid item>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: '24px',
                    background: THEME.gradients.secondary,
                    color: '#fff',
                    boxShadow: THEME.shadows.lg,
                  }}
                >
                  <Typography variant="h6" fontWeight="700" sx={{ mb: 2 }}>
                    Platform Health
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="caption" sx={{ opacity: 0.9 }}>Server Status</Typography>
                        <Typography variant="caption" fontWeight="600">98%</Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={98} 
                        sx={{ 
                          height: 6, 
                          borderRadius: 3,
                          backgroundColor: 'rgba(255,255,255,0.2)',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: '#fff',
                            borderRadius: 3,
                          }
                        }} 
                      />
                    </Box>
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="caption" sx={{ opacity: 0.9 }}>Storage Used</Typography>
                        <Typography variant="caption" fontWeight="600">76%</Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={76} 
                        sx={{ 
                          height: 6, 
                          borderRadius: 3,
                          backgroundColor: 'rgba(255,255,255,0.2)',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: '#fff',
                            borderRadius: 3,
                          }
                        }} 
                      />
                    </Box>
                  </Box>
                </Paper>
              </Grid> */}
            </Grid>
          </Grid>
        </Grid>

        {/* QUICK ACTIONS */}
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12} md={6}>
            <Paper
              onClick={() => navigate('/admin/manage-movies')}
              sx={{
                p: 4,
                borderRadius: '24px',
                background: THEME.gradients.card2,
                color: '#fff',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: THEME.shadows.xl,
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h5" fontWeight="700" sx={{ mb: 1 }}>
                    Manage Movies
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Upload trailers, manage metadata, and organize your film library
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 64, height: 64 }}>
                  <PlayCircleOutlined sx={{ fontSize: 32, color: '#fff' }} />
                </Avatar>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper
              onClick={() => navigate('/admin/manage-webseries')}
              sx={{
                p: 4,
                borderRadius: '24px',
                background: THEME.gradients.card3,
                color: '#fff',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: THEME.shadows.xl,
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h5" fontWeight="700" sx={{ mb: 1 }}>
                    Manage Webseries
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Organize seasons, episodes, and series metadata
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 64, height: 64 }}>
                  <LiveTv sx={{ fontSize: 32, color: '#fff' }} />
                </Avatar>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default AdminDashboard;