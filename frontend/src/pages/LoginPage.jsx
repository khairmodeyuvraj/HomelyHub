import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Alert, Button, Form, Input, message } from "antd";
import { Lock, Mail } from "lucide-react";
import { clearUserFeedback, loginUser } from "../store/userSlice";

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, loading, error } = useSelector(
    (state) => state.user
  );

  const redirectTo = location.state?.from?.pathname || "/";

  useEffect(() => {
    dispatch(clearUserFeedback());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const onFinish = async (values) => {
    const res = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(res)) {
      message.success("Logged in successfully!");
      navigate(redirectTo, { replace: true });
    }
  };

  return (
    <div className="hh-auth-wrap">
      <div className="hh-auth-card">
        <h2 style={{ margin: "0 0 6px", fontWeight: 800 }}>Welcome back</h2>
        <p style={{ margin: "0 0 22px", color: "#64748b" }}>
          Sign in to manage bookings, list properties, and save trips.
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
              placeholder="you@example.com"
            />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Please enter your password" }]}
          >
            <Input.Password
              size="large"
              prefix={<Lock size={16} color="#94a3b8" />}
              placeholder="••••••••"
            />
          </Form.Item>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: 16,
            }}
          >
            <Link
              to="/forgot-password"
              style={{ color: "#ff385c", fontWeight: 500, fontSize: "0.88rem" }}
            >
              Forgot password?
            </Link>
          </div>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
          >
            Log in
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
          New to HomelyHub?{" "}
          <Link to="/signup" style={{ color: "#ff385c", fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
