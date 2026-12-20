import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Avatar, Button, Dropdown, Space, message } from "antd";
import {
  CalendarCheck,
  Compass,
  Home,
  LogOut,
  PlusCircle,
  Sparkles,
  User,
} from "lucide-react";
import { logoutUser } from "../store/userSlice";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.user);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    message.success("Logged out successfully");
    navigate("/");
  };

  const userMenuItems = [
    {
      key: "profile",
      icon: <User size={15} />,
      label: <Link to="/profile">My Profile</Link>,
    },
    {
      key: "bookings",
      icon: <CalendarCheck size={15} />,
      label: <Link to="/user/mybookings">My Bookings</Link>,
    },
    {
      key: "mylistings",
      icon: <Home size={15} />,
      label: <Link to="/my-listings">My Properties</Link>,
    },
    {
      key: "new-listing",
      icon: <PlusCircle size={15} />,
      label: <Link to="/accommodation/new">List Your Property</Link>,
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogOut size={15} />,
      danger: true,
      label: "Log out",
      onClick: handleLogout,
    },
  ];

  return (
    <header className="hh-navbar">
      <div className="container hh-navbar-inner">
        <Link to="/" className="hh-brand">
          <Compass size={26} />
          <span>HomelyHub</span>
        </Link>

        <nav className="hh-nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `hh-nav-link ${isActive ? "active" : ""}`
            }
          >
            <Home size={16} />
            <span>Stays</span>
          </NavLink>

          <NavLink
            to="/trip-genie"
            className={({ isActive }) =>
              `hh-nav-link ai-pill ${isActive ? "active" : ""}`
            }
          >
            <Sparkles size={16} />
            <span>AI Trip Genie</span>
          </NavLink>

          <NavLink
            to="/accommodation/new"
            className={({ isActive }) =>
              `hh-nav-link ${isActive ? "active" : ""}`
            }
          >
            <PlusCircle size={16} />
            <span>Host Property</span>
          </NavLink>
        </nav>

        <div>
          {isAuthenticated && user ? (
            <Dropdown menu={{ items: userMenuItems }} trigger={["click"]}>
              <Button
                type="text"
                style={{
                  height: 44,
                  padding: "4px 10px",
                  borderRadius: 999,
                  border: "1px solid #e2e8f0",
                }}
              >
                <Space>
                  <Avatar
                    size={30}
                    src={user?.avatar?.url}
                    style={{ backgroundColor: "#ff385c" }}
                  >
                    {user?.name?.[0]?.toUpperCase() || "U"}
                  </Avatar>
                  <span style={{ fontWeight: 600 }}>
                    {user?.name?.split(" ")[0] || "Account"}
                  </span>
                </Space>
              </Button>
            </Dropdown>
          ) : (
            <Space>
              <Link to="/login">
                <Button>Log in</Button>
              </Link>
              <Link to="/signup">
                <Button type="primary">Sign up</Button>
              </Link>
            </Space>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
