import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Button, Form, Input, message } from "antd";
import { Lock, Mail, Phone, User } from "lucide-react";
import { clearUserFeedback, signupUser } from "../store/userSlice";

const SignupPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector(
    (state) => state.user
  );

  useEffect(() => {
    dispatch(clearUserFeedback());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const onFinish = async (values) => {
    const res = await dispatch(signupUser(values));
    if (signupUser.fulfilled.match(res)) {
      message.success("Welcome to HomelyHub!");
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="hh-auth-wrap">
      <div className="hh-auth-card">
        <h2 style={{ margin: "0 0 6px", fontWeight: 800 }}>
          Create your account
        </h2>
        <p style={{ margin: "0 0 22px", color: "#64748b" }}>
          Join HomelyHub to book unique stays or host your own property.
        </p>

        {error && (
          <Alert
            type="error"
            showIcon
            message={error}
            style={{ marginBottom: 18 }}
          />
        )}

        <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            label="Full Name"
            name="name"
            rules={[
              { required: true, message: "Please enter your name" },
              { max: 50, message: "Name must be 50 characters or fewer" },
            ]}
          >
            <Input
              size="large"
              prefix={<User size={16} color="#94a3b8" />}
              placeholder="Aarav Sharma"
            />
          </Form.Item>

          <Form.Item
            label="Email address"
            name="email"
            rules={[
              { required: true, message: "Please enter your email" },
              { type: "email", message: "Please enter a valid email" },
            ]}
          >
            <Input
              size="large"
              prefix={<Mail size={16} color="#94a3b8" />}
              placeholder="aarav@example.com"
            />
          </Form.Item>

          <Form.Item
            label="Phone Number"
            name="phoneNumber"
            rules={[
              { required: true, message: "Please enter your phone number" },
              {
                pattern: /^[0-9+\-\s]{7,15}$/,
                message: "Enter a valid phone number",
              },
            ]}
          >
            <Input
              size="large"
              prefix={<Phone size={16} color="#94a3b8" />}
              placeholder="+91 9876543210"
            />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[
              { required: true, message: "Please enter a password" },
              { min: 6, message: "Password must be at least 6 characters" },
            ]}
          >
            <Input.Password
              size="large"
              prefix={<Lock size={16} color="#94a3b8" />}
              placeholder="At least 6 characters"
            />
          </Form.Item>

          <Form.Item
            label="Confirm Password"
            name="passwordConfirm"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Please confirm your password" },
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
            <Input.Password
              size="large"
              prefix={<Lock size={16} color="#94a3b8" />}
              placeholder="Re-enter password"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
          >
            Create Account
          </Button>
        </Form>

        <p
          style={{
            marginTop: 20,
            marginBottom: 0,
            textAlign: "center",
            color: "#64748b",
            fontSize: "0.92rem",
          }}
        >
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#ff385c", fontWeight: 600 }}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
