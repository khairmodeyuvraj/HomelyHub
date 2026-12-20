import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Alert, Button, Form, Input } from "antd";
import { Mail } from "lucide-react";
import { clearUserFeedback, forgotPassword } from "../store/userSlice";

const ForgotPasswordPage = () => {
  const dispatch = useDispatch();
  const { loading, error, successMessage } = useSelector(
    (state) => state.user
  );

  useEffect(() => {
    dispatch(clearUserFeedback());
  }, [dispatch]);

  const onFinish = (values) => {
    dispatch(forgotPassword(values.email));
  };

  return (
    <div className="hh-auth-wrap">
      <div className="hh-auth-card">
        <h2 style={{ margin: "0 0 6px", fontWeight: 800 }}>Reset password</h2>
        <p style={{ margin: "0 0 22px", color: "#64748b" }}>
          Enter your registered email address and we&apos;ll send a reset link
          valid for 10 minutes.
        </p>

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

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
          >
            Send Reset Link
          </Button>
        </Form>

        <p style={{ marginTop: 18, marginBottom: 0, textAlign: "center" }}>
          <Link to="/login" style={{ color: "#ff385c", fontWeight: 600 }}>
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
