import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Alert, Button, Card, Empty, Skeleton, Tag } from "antd";
import { Calendar, Compass, MapPin, Users } from "lucide-react";
import { fetchMyBookings } from "../store/bookingSlice";
import { formatCityDisplay } from "../utils/cityCoordinates";

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const MyBookingsPage = () => {
  const dispatch = useDispatch();
  const { bookings, loading, error } = useSelector((state) => state.booking);

  useEffect(() => {
    dispatch(fetchMyBookings());
  }, [dispatch]);

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <div>
          <h1 style={{ margin: "0 0 4px", fontWeight: 800 }}>My Bookings</h1>
          <p style={{ margin: 0, color: "#64748b" }}>
            Track your upcoming stays and past trip reservations.
          </p>
        </div>

        <Link to="/">
          <Button type="primary" icon={<Compass size={16} />}>
            Explore More Stays
          </Button>
        </Link>
      </div>

      {error && (
        <Alert
          type="error"
          showIcon
          message="Could not load bookings"
          description={error}
          style={{ marginBottom: 20 }}
        />
      )}

      {loading ? (
        <div style={{ display: "grid", gap: 16 }}>
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx} style={{ borderRadius: 16 }}>
              <Skeleton active paragraph={{ rows: 3 }} />
            </Card>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <Card style={{ borderRadius: 16, padding: 32 }}>
          <Empty description="You haven't booked any trips yet.">
            <Link to="/">
              <Button type="primary">Browse Properties</Button>
            </Link>
          </Empty>
        </Card>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
            gap: 20,
          }}
        >
          {bookings.map((booking) => {
            const prop = booking.property;
            const imgUrl =
              prop?.images?.[0]?.url ||
              "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80";
            const locationText = [
              prop?.address?.area,
              formatCityDisplay(prop?.address?.city),
              formatCityDisplay(prop?.address?.state),
            ]
              .filter(Boolean)
              .join(", ");

            return (
              <Card
                key={booking._id}
                hoverable
                style={{ borderRadius: 16, overflow: "hidden" }}
                cover={
                  <img
                    alt={prop?.propertyName || "Booked Property"}
                    src={imgUrl}
                    style={{ height: 190, objectFit: "cover" }}
                  />
                }
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  <h3 style={{ margin: 0, fontWeight: 700, fontSize: "1.08rem" }}>
                    {prop?.propertyName || "HomelyHub Stay"}
                  </h3>
                  <Tag color={booking.paid ? "green" : "orange"}>
                    {booking.paid ? "Confirmed" : "Pending"}
                  </Tag>
                </div>

                {locationText && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      color: "#64748b",
                      fontSize: "0.86rem",
                      marginBottom: 10,
                    }}
                  >
                    <MapPin size={14} />
                    <span>{locationText}</span>
                  </div>
                )}

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    color: "#334155",
                    fontSize: "0.9rem",
                    marginBottom: 14,
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Calendar size={15} color="#ff385c" />
                    {formatDate(booking.fromDate)} → {formatDate(booking.toDate)} (
                    {booking.numberOfNights}{" "}
                    {booking.numberOfNights === 1 ? "night" : "nights"})
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Users size={15} color="#ff385c" />
                    {booking.guests} {booking.guests === 1 ? "guest" : "guests"}
                  </span>
                </div>

                <div
                  style={{
                    borderTop: "1px solid #f1f5f9",
                    paddingTop: 12,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                      Total Paid
                    </div>
                    <strong style={{ fontSize: "1.1rem" }}>
                      ₹{Number(booking.price || 0).toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <Link to={`/user/mybookings/${booking._id}`}>
                    <Button type="primary" ghost>
                      View Details
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;
