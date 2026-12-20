import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Alert, Button, Form, Input, message } from "antd";
import { Lock } from "lucide-react";
import { clearUserFeedback, resetPassword } from "../store/userSlice";

const ResetPasswordPage = () => {
  const { token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(clearUserFeedback());
  }, [dispatch]);

  const onFinish = async (values) => {
    const res = await dispatch(
      resetPassword({
        token,
        password: values.password,
        passwordConfirm: values.passwordConfirm,
      })
    );
    if (resetPassword.fulfilled.match(res)) {
      message.success("Password reset successfully! You are now logged in.");
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="hh-auth-wrap">
      <div className="hh-auth-card">
        <h2 style={{ margin: "0 0 6px", fontWeight: 800 }}>
          Set a new password
        </h2>
        <p style={{ margin: "0 0 22px", color: "#64748b" }}>
          Choose a strong password for your HomelyHub account.
        </p>

        {error && (
          <Alert
            type="error"
            showIcon
            message={error}
            description="Reset links expire after 10 minutes. Request a new link if yours has expired."
            style={{ marginBottom: 16 }}
          />
        )}

        <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            label="New Password"
            name="password"
            rules={[
              { required: true, message: "Please enter a new password" },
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
            label="Confirm New Password"
            name="passwordConfirm"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Please confirm your new password" },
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
              placeholder="Re-enter new password"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
          >
            Reset Password
          </Button>
        </Form>

        <p style={{ marginTop: 18, marginBottom: 0, textAlign: "center" }}>
          <Link
            to="/forgot-password"
            style={{ color: "#ff385c", fontWeight: 600 }}
          >
            Request a new reset link
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
