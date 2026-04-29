
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./pages/Login.jsx";
import AdminDashboard from "./pages/Dashboard/AdminDashboard";
import AdminLayout from "./components/AdminLayout";
import Protected from "./components/Protected";
import ForgotPassword from './pages/AuthPages/FortgotPassword';
import OtpVerify from './pages/AuthPages/Otp-verify';
import ResetPassword from './pages/AuthPages/ResetPassword';
import MyProfile from './pages/AuthPages/My-Profile';
import ChangePassword from './pages/AuthPages/ChangePassword';
import ManageUsers from './pages/ManageUsers/ManageUsers';
import ManagerUsersProfile from './pages/ManageUsers/ManagerUsersProfile';
import ManageMainCategory from './pages/ManageCategory/ManageMainCategory';
import ManageSubCategory from './pages/ManageCategory/ManageSubCategory';
import ManageLanguage from './pages/ManageLanguage/ManageLanguage';
import ManageMovies from './pages/ManageMovies/ManageMovies';
import ManageWebseries from './pages/ManageWebseries/ManageWebseries';
import ManageSeasons from './pages/ManageWebseries/ManageSeasons';
import ManageEpisode from './pages/ManageWebseries/ManageEpisode';
import ManagePlan from './pages/ManagePlan/ManagePlan';
import ManageAd from './pages/ManageADS/manageAd';
function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/otp-verify" element={<OtpVerify />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Admin routes*/}
        <Route element={<Protected />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="my-profile" element={<MyProfile />} />
            <Route path="manage-users" element={<ManageUsers />} />
            <Route path="manage-movies" element={<ManageMovies />} />
            <Route path="manage-webseries" element={<ManageWebseries />} />
            <Route path="manage-seasons/:content_id" element={<ManageSeasons />} />
            <Route path="manage-episode/:season_id" element={<ManageEpisode />} />
            <Route path="manage-category" element={<ManageMainCategory />} />
            <Route path="manage-subcategory/:categoryId" element={<ManageSubCategory />} />
            <Route path="manage-users-profile/:userId" element={<ManagerUsersProfile />} />
            <Route path="manage-language" element={<ManageLanguage />} />
            <Route path="manage-plan" element={<ManagePlan />} />
            <Route path="manage-ad" element={<ManageAd />} />
            <Route path="change-password" element={<ChangePassword />} />
          </Route>
        </Route>
        {/* Catch-all for 404 */}
        <Route path="*" element={<div>404 Page Not Found</div>} />
      </Routes>
    </Router>
  );
}

export default App;
