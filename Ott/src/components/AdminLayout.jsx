import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import {
  AiOutlineDashboard,
  AiOutlineLogout,
  AiOutlineProfile,
  AiOutlineUser,
  AiOutlineAppstore,
  AiOutlineUserSwitch,
  AiOutlineSound ,

} from "react-icons/ai";
import { AiOutlineTranslation } from "react-icons/ai";
import { MdSportsEsports } from "react-icons/md";
import { AiOutlinePlaySquare } from "react-icons/ai";
import { Avatar, Menu, MenuItem, IconButton } from "@mui/material";
import { Menu as MenuIcon } from "@mui/icons-material";
import logo_png from "/assets/logh'.png";
import axios from "axios";
import { baseUrl } from '../components/features/BaseUrl';

// const showToast = (title, icon = "success") =>
// Swal.fire({ title, icon, toast: true, position: "top", timer: 1000 });

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);
  const [adminName, setAdminName] = useState("");
  const [adminImage, setAdminImage] = useState("");
  const userId = localStorage.getItem("id") || "1";
  const token = localStorage.getItem("login_token");

  const getActiveKey = () => {
    const path = location.pathname.replace("/admin/", "");
    return path || "admin";
  };

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await axios.post(`${baseUrl}getProfile`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const adminData = response.data.data;
        if (adminData) {
          setAdminName(adminData.name || "Admin");
          setAdminImage(adminData.profileImage);
        }
      } catch (error) {
        console.error("Profile fetch error:", error);
      }
    };
    fetchUserProfile();

    window.addEventListener("profileUpdated", fetchUserProfile);
    return () => {
      window.removeEventListener("profileUpdated", fetchUserProfile);
    };
  }, [userId, token]);

  const handleLogout = async () => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e49319",
      confirmButtonText: "Yes, logout",
    });
    if (confirm.isConfirmed) {
      localStorage.clear();
      navigate("/", { replace: true });
    }
  };


  // WebView Sub-menu items
  // const webviewSubItems = [
  //   { key: "privacy&policy", icon: AiOutlineFileProtect, label: "Privacy Policy" },
  //   { key: "term&conditions", icon: AiOutlineFileText, label: "Terms & Conditions" },
  //   { key: "about-Us", icon: AiOutlineInfoCircle, label: "About Us" },
  //   { key: "contact-Us", icon: AiOutlinePhone, label: "Contact Us" },
  // ];

  // CMS Sub-menu items
  // const cmsSubItems = [
  //   { key: "privacy-policy", icon: AiOutlineFileProtect, label: "Privacy Policy" },
  //   { key: "term-conditions", icon: AiOutlineFileText, label: "Terms & Conditions" },
  //   { key: "about-us", icon: AiOutlineInfoCircle, label: "About Us" },
  //   { key: "contact-us", icon: AiOutlinePhone, label: "Contact Us" },
  // ];

  const mainMenuItems = [
    { key: "admin", icon: AiOutlineDashboard, label: "Dashboard" },
    { key: "manage-users", icon: AiOutlineUser, label: "Manage Users" },
    { key: "manage-movies", icon: AiOutlinePlaySquare, label: "Manage Movies" },
    { key: "manage-webseries", icon: AiOutlinePlaySquare, label: "Manage Webseries" },
    { key: "manage-category", icon: AiOutlineAppstore, label: "Manage Category" },
    { key: "manage-plan", icon: AiOutlineUserSwitch, label: "Manage Plan" },
    { key: "manage-ad", icon: AiOutlineSound, label: "Manage Ad" },
    { key: "my-profile", icon: AiOutlineProfile, label: "My Profile" },
    { key: "manage-language", icon: AiOutlineTranslation, label: "Manage Languages" },

  ];
  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <div
        className={` transition-all duration-300 shadow-xl fixed top-0 left-0 h-full z-30 md:relative md:translate-x-0 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"} overflow-y-auto`}
        style={{ width: collapsed ? "80px" : "260px", background: 'linear-gradient(135deg, #753e97 100%, #6a1b9a 70%)' }}
      >
        {/* Logo */}
        <div className="flex items-center justify-center h-16 border-b border-gray-100">
          <img src={logo_png} alt="Logo" style={{ width: "170px", height: "45px" }} />
        </div>

        {/* Navigation Menu */}
        <nav className="flex flex-col gap-1 p-3">
          {/* Main Items */}
          {mainMenuItems.map((item) => (
            <div
              key={item.key}
              onClick={() => {
                navigate(`/admin/${item.key === "admin" ? "" : item.key}`);
                setMobileMenuOpen(false);
              }}
              className={`flex items-center gap-3 px-4 py-3 cursor-pointer rounded-lg transition-all ${getActiveKey() === item.key ? "text-white shadow-md" : "hover:bg-yellow-700 text-white"}`}
              style={{
                backgroundColor: getActiveKey() === item.key ? '#e49319' : '',
              }}
            >

              <item.icon className="text-xl min-w-[20px]" />
              {!collapsed && <span className="text-[15px] font-medium ">{item.label}</span>}
            </div>
          ))}

          {/* CMS Pages Dropdown */}
          {/* <div className="flex flex-col"> */}
          {/* <div
              onClick={() => !collapsed && setCmsOpen(!cmsOpen)}
              className={`flex items-center justify-between px-4 py-3 cursor-pointer rounded-lg transition-all ${cmsSubItems.some(sub => getActiveKey() === sub.key) ? "text-orange-800 font-bold" : "text-black-600 hover:bg-orange-100"}`}
            >
              <div className="flex items-center gap-3">
                <AiOutlineRead className="text-xl min-w-[20px]" />
                {!collapsed && <span className="text-[14px] font-medium">CMS Pages</span>}
              </div>
              {!collapsed && (cmsOpen ? <AiOutlineDown size={12} /> : <AiOutlineRight size={12} />)}
            </div> */}

          {/* Submenu Content */}
          {/* {!collapsed && cmsOpen && (
              <div className="ml-5 mt-1 flex flex-col gap-1 border-l-2 border-orange-200">
                {cmsSubItems.map((sub) => (
                  <div
                    key={sub.key}
                    onClick={() => {
                      navigate(`/admin/${sub.key}`);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 px-4 py-2 cursor-pointer rounded-r-lg transition-all ${getActiveKey() === sub.key ? "text-orange-800 bg-orange-50 font-bold" : "text-black-700 hover:text-orange-700 hover:bg-gray-50"}`}
                  >
                    <sub.icon size={16} />
                    <span className="text-[14px] font-medium ">{sub.label}</span>
                  </div>
                ))}
              </div>
            )} */}
          {/* </div> */}

          {/* webview Pages Dropdown */}
          {/* <div className="flex flex-col"> */}
          {/* <div
              onClick={() => !collapsed && setWebviewOpen(!webviewOpen)}
              className={`flex items-center justify-between px-4 py-3 cursor-pointer rounded-lg transition-all ${webviewSubItems.some(sub => getActiveKey() === sub.key) ? "text-orange-800 font-bold" : "text-black-600 hover:bg-orange-100"}`}
            >
              <div className="flex items-center gap-3">
                <AiOutlineRead className="text-xl min-w-[20px]" />
                {!collapsed && <span className="text-[14px] font-medium">WebView Pages</span>}
              </div>
              {!collapsed && (webviewOpen ? <AiOutlineDown size={12} /> : <AiOutlineRight size={12} />)}
            </div> */}

          {/* Submenu Content */}
          {/* {!collapsed && webviewOpen && (
              <div className="ml-5 mt-1 flex flex-col gap-1 border-l-2 border-orange-200">
                {webviewSubItems.map((sub) => (
                  <div
                    key={sub.key}
                    onClick={() => {
                      navigate(`/${sub.key}`);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 px-4 py-2 cursor-pointer rounded-r-lg transition-all ${getActiveKey() === sub.key ? "text-orange-800 bg-orange-50 font-bold" : "text-black-700 hover:text-orange-700 hover:bg-gray-50"}`}
                  >
                    <sub.icon size={16} />
                    <span className="text-[14px] font-medium ">{sub.label}</span>
                  </div>
                ))}
              </div>
            )} */}
          {/* </div> */}

          {/* Logout */}
          <div
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3  cursor-pointer rounded-lg text-white hover:bg-yellow-600 hover:text-white transition-all"
          >
            <AiOutlineLogout className="text-xl min-w-[20px]" />
            {!collapsed && <span className="text-[14px] font-medium">Logout</span>}
          </div>
        </nav>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <div className="flex justify-between items-center px-6 h-16 bg-white shadow-sm z-10">
          <IconButton onClick={() => (window.innerWidth < 768 ? setMobileMenuOpen(!mobileMenuOpen) : setCollapsed(!collapsed))} >
            <MenuIcon />
          </IconButton>

          <div className="flex items-center gap-3">

            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
              <Avatar src={adminImage} sx={{ width: 45, height: 45, }}>
                {adminName.charAt(0)}
              </Avatar>
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <MenuItem onClick={() => { setAnchorEl(null); navigate("/admin/my-profile"); }}>My Profile</MenuItem>
              <MenuItem onClick={() => { setAnchorEl(null); navigate("/admin/change-password"); }}>Change Password</MenuItem>
              <MenuItem onClick={handleLogout}>Logout</MenuItem>
            </Menu>
            <div className="text-right hidden sm:block">
              <p onClick={(e) => setAnchorEl(e.currentTarget)} className="text-md font-bold text-gray-800 leading-none cursor-pointer">{adminName}</p>
            </div>
          </div>
        </div>

        {/* Viewport */}
        <div className="p-4 flex-1 overflow-y-auto bg-[#f8f9fa]">
          <Outlet />
        </div>
      </div>

    </div>

  );
};

export default AdminLayout;