import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Button,
  Card,
  Empty,
  Form,
  Input,
  InputNumber,
  Skeleton,
  Tag,
} from "antd";
import {
  Calendar,
  Compass,
  MapPin,
  Moon,
  Sparkles,
  Sun,
  Sunrise,
  Users,
  Wallet,
} from "lucide-react";
import { generateTripGenie } from "../store/aiSlice";
import PropertyCard from "../components/PropertyCard";

const SUGGESTED_INTERESTS = [
  "Beaches",
  "Local Food",
  "Heritage & Culture",
  "Mountains & Trekking",
  "Cafe Hopping",
  "Relaxation & Spa",
  "Photography",
  "Nightlife",
];

const TripGeniePage = () => {
  const dispatch = useDispatch();
  const [form] = Form.useForm();
  const [selectedChips, setSelectedChips] = useState([
    "Local Food",
    "Heritage & Culture",
  ]);

  const { tripPlan, tripProperties, tripCriteria, tripLoading, tripError } =
    useSelector((state) => state.ai);

  const toggleChip = (chip) => {
    const updated = selectedChips.includes(chip)
      ? selectedChips.filter((c) => c !== chip)
      : [...selectedChips, chip];
    setSelectedChips(updated);
    form.setFieldValue("interests", updated.join(", "));
  };

  const onFinish = (values) => {
    dispatch(
      generateTripGenie({
        destination: values.destination,
        totalBudget: values.totalBudget,
        days: values.days,
        guests: values.guests,
        interests: values.interests,
      })
    );
  };

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div
        style={{
          background:
            "linear-gradient(135deg, #fff1f2 0%, #f8fafc 55%, #eef2ff 100%)",
          border: "1px solid #e2e8f0",
          borderRadius: 20,
          padding: "28px 24px",
          marginBottom: 28,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "4px 12px",
            borderRadius: 999,
            background: "#fff",
            border: "1px solid #fecdd3",
            color: "#be123c",
            fontWeight: 600,
            fontSize: "0.84rem",
            marginBottom: 12,
          }}
        >
          <Sparkles size={14} />
          Powered by Groq AI + Live HomelyHub Inventory
        </div>

        <h1 style={{ margin: "0 0 8px", fontWeight: 800, fontSize: "1.9rem" }}>
          AI Trip Genie
        </h1>
        <p style={{ margin: "0 0 22px", color: "#475569", maxWidth: 720 }}>
          Tell us where you want to go, your total trip budget, duration, and
          interests. Trip Genie builds a structured day-by-day itinerary and
          matches up to 6 stays within your per-night budget.
        </p>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            destination: "Goa",
            totalBudget: 25000,
            days: 3,
            guests: 2,
            interests: "Local Food, Heritage & Culture",
          }}
          requiredMark={false}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: 14,
            }}
          >
            <Form.Item
              label="Destination"
              name="destination"
              rules={[
                { required: true, message: "Please enter a destination" },
              ]}
            >
              <Input
                size="large"
                prefix={<MapPin size={15} color="#64748b" />}
                placeholder="e.g. Goa, Manali, Jaipur"
              />
            </Form.Item>

            <Form.Item
              label="Total Budget (₹)"
              name="totalBudget"
              rules={[
                { required: true, message: "Please enter total budget" },
                {
                  type: "number",
                  min: 500,
                  message: "Budget must be at least ₹500",
                },
              ]}
            >
              <InputNumber
                size="large"
                min={500}
                prefix={<Wallet size={15} color="#64748b" />}
                style={{ width: "100%" }}
              />
            </Form.Item>

            <Form.Item
              label="Number of Days (1–14)"
              name="days"
              rules={[{ required: true, message: "Enter number of days" }]}
            >
              <InputNumber
                size="large"
                min={1}
                max={14}
                prefix={<Calendar size={15} color="#64748b" />}
                style={{ width: "100%" }}
              />
            </Form.Item>

            <Form.Item
              label="Guests / Travellers"
              name="guests"
              rules={[{ required: true, message: "Enter guest count" }]}
            >
              <InputNumber
                size="large"
                min={1}
                max={20}
                prefix={<Users size={15} color="#64748b" />}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </div>

          <Form.Item
            label="Interests"
            name="interests"
            rules={[
              { required: true, message: "Please specify at least one interest" },
            ]}
          >
            <Input
              size="large"
              placeholder="e.g. Beaches, Local Food, Heritage"
            />
          </Form.Item>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 20,
            }}
          >
            {SUGGESTED_INTERESTS.map((chip) => {
              const active = selectedChips.includes(chip);
              return (
                <Tag
                  key={chip}
                  color={active ? "magenta" : "default"}
                  style={{
                    cursor: "pointer",
                    padding: "4px 10px",
                    borderRadius: 999,
                    fontSize: "0.84rem",
                  }}
                  onClick={() => toggleChip(chip)}
                >
                  {chip}
                </Tag>
              );
            })}
          </div>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={tripLoading}
            icon={<Sparkles size={16} />}
          >
            Generate My Trip Plan
          </Button>
        </Form>
      </div>

      {tripError && (
        <Alert
          type="error"
          showIcon
          message="Could not generate trip plan"
          description={tripError}
          style={{ marginBottom: 24 }}
        />
      )}

      {tripLoading && (
        <Card style={{ borderRadius: 16, marginBottom: 24 }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      )}

      {tripPlan && !tripLoading && (
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <Card style={{ borderRadius: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: 12,
                marginBottom: 12,
              }}
            >
              <div>
                <h2 style={{ margin: "0 0 6px", fontWeight: 800 }}>
                  {tripPlan.tripTitle}
                </h2>
                <p style={{ margin: 0, color: "#475569", maxWidth: 760 }}>
                  {tripPlan.summary}
                </p>
              </div>
              {tripCriteria && (
                <Tag color="blue" style={{ padding: "4px 12px", fontSize: "0.88rem" }}>
                  Per-night stay budget: up to ₹
                  {Number(tripCriteria.perNightBudget).toLocaleString("en-IN")}
                </Tag>
              )}
            </div>

            {tripPlan.tips?.length > 0 && (
              <div
                style={{
                  marginTop: 14,
                  padding: 14,
                  background: "#f8fafc",
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                }}
              >
                <strong style={{ display: "block", marginBottom: 6 }}>
                  Smart Travel Tips
                </strong>
                <ul style={{ margin: 0, paddingLeft: 18, color: "#334155" }}>
                  {tripPlan.tips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          <div>
            <h2 style={{ margin: "0 0 16px", fontWeight: 800 }}>
              Day-by-Day Itinerary
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: 18,
              }}
            >
              {tripPlan.days?.map((day) => (
                <Card
                  key={day.day}
                  style={{ borderRadius: 16 }}
                  title={
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Tag color="magenta">Day {day.day}</Tag>
                      <span style={{ fontWeight: 700 }}>{day.title}</span>
                    </div>
                  }
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          fontWeight: 700,
                          color: "#d97706",
                          marginBottom: 4,
                        }}
                      >
                        <Sunrise size={15} /> Morning
                      </div>
                      <p style={{ margin: 0, color: "#334155", lineHeight: 1.55 }}>
                        {day.morning}
                      </p>
                    </div>

                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          fontWeight: 700,
                          color: "#0284c7",
                          marginBottom: 4,
                        }}
                      >
                        <Sun size={15} /> Afternoon
                      </div>
                      <p style={{ margin: 0, color: "#334155", lineHeight: 1.55 }}>
                        {day.afternoon}
                      </p>
                    </div>

                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          fontWeight: 700,
                          color: "#6d28d9",
                          marginBottom: 4,
                        }}
                      >
                        <Moon size={15} /> Evening
                      </div>
                      <p style={{ margin: 0, color: "#334155", lineHeight: 1.55 }}>
                        {day.evening}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10,
                marginBottom: 16,
              }}
            >
              <h2 style={{ margin: 0, fontWeight: 800 }}>
                <Compass
                  size={20}
                  style={{ verticalAlign: "-3px", marginRight: 8, color: "#ff385c" }}
                />
                Matching HomelyHub Stays
              </h2>
              {tripCriteria && (
                <span style={{ color: "#64748b", fontSize: "0.92rem" }}>
                  Filtered for {tripCriteria.destination} • {tripCriteria.guests}+{" "}
                  guests • ≤ ₹
                  {Number(tripCriteria.perNightBudget).toLocaleString("en-IN")}
                  /night
                </span>
              )}
            </div>

            {tripProperties.length === 0 ? (
              <Card style={{ borderRadius: 16, padding: 28 }}>
                <Empty description="No HomelyHub stays matched that exact destination, guest count, and per-night budget. Try increasing your budget or searching a nearby city." />
              </Card>
            ) : (
              <div className="hh-property-grid">
                {tripProperties.map((property) => (
                  <PropertyCard key={property._id} property={property} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TripGeniePage;
