import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Form,
  Input,
  Tabs,
  Upload,
  message,
} from "antd";
import { CalendarCheck, Camera, Home, KeyRound, User } from "lucide-react";
import {
  clearUserFeedback,
  updatePassword,
  updateProfile,
} from "../store/userSlice";

const ProfilePage = ({ defaultTab = "profile" }) => {
  const dispatch = useDispatch();
  const { user, loading, error, successMessage } = useSelector(
    (state) => state.user
  );
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar?.url || "");
  const [avatarPayload, setAvatarPayload] = useState("");
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  useEffect(() => {
    dispatch(clearUserFeedback());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      profileForm.setFieldsValue({
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
      });
      setAvatarPreview(user.avatar?.url || "");
    }
  }, [user, profileForm]);

  const handleAvatarFile = (file) => {
    if (!file.type.startsWith("image/")) {
      message.error("Please select an image file.");
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      message.error("Avatar image must be smaller than 5 MB.");
      return false;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarPreview(reader.result);
      setAvatarPayload(reader.result);
    };
    reader.readAsDataURL(file);
    return false;
  };

  const onUpdateProfile = async (values) => {
    const payload = { ...values };
    if (avatarPayload) {
      payload.avatar = avatarPayload;
    }
    const res = await dispatch(updateProfile(payload));
    if (updateProfile.fulfilled.match(res)) {
      setAvatarPayload("");
      message.success("Profile updated!");
    }
  };

  const onUpdatePassword = async (values) => {
    const res = await dispatch(updatePassword(values));
    if (updatePassword.fulfilled.match(res)) {
      passwordForm.resetFields();
      message.success("Password changed successfully!");
    }
  };

  const items = [
    {
      key: "profile",
      label: (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <User size={15} /> Edit Profile & Avatar
        </span>
      ),
      children: (
        <div style={{ maxWidth: 540 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              marginBottom: 24,
            }}
          >
            <Avatar
              size={84}
              src={avatarPreview}
              style={{ backgroundColor: "#ff385c", fontSize: "1.8rem" }}
            >
              {user?.name?.[0]?.toUpperCase() || "U"}
            </Avatar>
            <div>
              <Upload
                accept="image/*"
                showUploadList={false}
                beforeUpload={handleAvatarFile}
              >
                <Button icon={<Camera size={15} />}>Choose New Avatar</Button>
              </Upload>
              <div
                style={{ fontSize: "0.82rem", color: "#64748b", marginTop: 6 }}
              >
                Uploaded securely via ImageKit when you save changes.
              </div>
            </div>
          </div>

          <Form
            form={profileForm}
            layout="vertical"
            onFinish={onUpdateProfile}
            requiredMark={false}
          >
            <Form.Item
              label="Full Name"
              name="name"
              rules={[{ required: true, message: "Name is required" }]}
            >
              <Input size="large" />
            </Form.Item>

            <Form.Item
              label="Email Address"
              name="email"
              rules={[
                { required: true, message: "Email is required" },
                { type: "email", message: "Enter a valid email" },
              ]}
            >
              <Input size="large" />
            </Form.Item>

            <Form.Item
              label="Phone Number"
              name="phoneNumber"
              rules={[{ required: true, message: "Phone number is required" }]}
            >
              <Input size="large" />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
            >
              Save Profile Changes
            </Button>
          </Form>
        </div>
      ),
    },
    {
      key: "password",
      label: (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <KeyRound size={15} /> Update Password
        </span>
      ),
      children: (
        <div style={{ maxWidth: 460 }}>
          <Form
            form={passwordForm}
            layout="vertical"
            onFinish={onUpdatePassword}
            requiredMark={false}
          >
            <Form.Item
              label="Current Password"
              name="passwordCurrent"
              rules={[
                { required: true, message: "Enter your current password" },
              ]}
            >
              <Input.Password size="large" />
            </Form.Item>

            <Form.Item
              label="New Password"
              name="password"
              rules={[
                { required: true, message: "Enter a new password" },
                { min: 6, message: "Minimum 6 characters" },
              ]}
            >
              <Input.Password size="large" />
            </Form.Item>

            <Form.Item
              label="Confirm New Password"
              name="passwordConfirm"
              dependencies={["password"]}
              rules={[
                { required: true, message: "Confirm your new password" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Passwords do not match"));
                  },
                }),
              ]}
            >
              <Input.Password size="large" />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
            >
              Update Password
            </Button>
          </Form>
        </div>
      ),
    },
  ];

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <h1 style={{ margin: "0 0 4px", fontWeight: 800 }}>My Account</h1>
          <p style={{ margin: 0, color: "#64748b" }}>
            Manage your personal details, avatar, and security settings.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <Link to="/user/mybookings">
            <Button icon={<CalendarCheck size={15} />}>My Bookings</Button>
          </Link>
          <Link to="/my-listings">
            <Button icon={<Home size={15} />}>My Properties</Button>
          </Link>
        </div>
      </div>

      {error && (
        <Alert
          type="error"
          showIcon
          message={error}
          style={{ marginBottom: 16 }}
        />
      )}
      {successMessage && (
        <Alert
          type="success"
          showIcon
          message={successMessage}
          style={{ marginBottom: 16 }}
        />
      )}

      <Card style={{ borderRadius: 16 }}>
        <Tabs defaultActiveKey={defaultTab} items={items} />
      </Card>
    </div>
  );
};

export default ProfilePage;
