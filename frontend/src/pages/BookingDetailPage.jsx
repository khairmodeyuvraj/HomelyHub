import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Result,
  Skeleton,
  Tag,
} from "antd";
import { ArrowLeft, Calendar, CheckCircle2, MapPin } from "lucide-react";
import { fetchBookingById } from "../store/bookingSlice";
import { formatCityDisplay } from "../utils/cityCoordinates";

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const BookingDetailPage = () => {
  const { bookingId } = useParams();
  const dispatch = useDispatch();
  const { bookingDetails: booking, loading, error } = useSelector(
    (state) => state.booking
  );

  useEffect(() => {
    if (bookingId) {
      dispatch(fetchBookingById(bookingId));
    }
  }, [dispatch, bookingId]);

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: 32 }}>
        <Skeleton active paragraph={{ rows: 7 }} />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="container" style={{ paddingTop: 48 }}>
        <Result
          status="404"
          title="Booking not found"
          subTitle={error || "We could not locate this booking."}
          extra={
            <Link to="/user/mybookings">
              <Button type="primary">Back to My Bookings</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const prop = booking.property;
  const imgUrl =
    prop?.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1000&q=80";

  const locationText = [
    prop?.address?.area,
    formatCityDisplay(prop?.address?.city),
    formatCityDisplay(prop?.address?.state),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="container" style={{ paddingTop: 28, maxWidth: 920 }}>
      <Link
        to="/user/mybookings"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          color: "#475569",
          fontWeight: 500,
          marginBottom: 16,
        }}
      >
        <ArrowLeft size={16} /> Back to My Bookings
      </Link>

      <Card style={{ borderRadius: 18, overflow: "hidden" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(220px, 300px) 1fr",
            gap: 24,
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <img
            src={imgUrl}
            alt={prop?.propertyName || "Property"}
            style={{
              width: "100%",
              height: 200,
              objectFit: "cover",
              borderRadius: 14,
            }}
          />

          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <Tag color="green" icon={<CheckCircle2 size={12} />}>
                {" "}
                Booking Confirmed
              </Tag>
              <Tag color={booking.paid ? "blue" : "orange"}>
                {booking.paid
                  ? "Paid (Dev/Mock Confirmation)"
                  : "Payment Pending"}
              </Tag>
            </div>

            <h1 style={{ margin: "0 0 8px", fontSize: "1.6rem", fontWeight: 800 }}>
              {prop?.propertyName || "HomelyHub Stay"}
            </h1>

            {locationText && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: "#64748b",
                  marginBottom: 14,
                }}
              >
                <MapPin size={15} />
                <span>{locationText}</span>
              </div>
            )}

            {prop?._id && (
              <Link to={`/property/${prop._id}`}>
                <Button>View Property Page</Button>
              </Link>
            )}
          </div>
        </div>

        <Alert
          type="info"
          showIcon
          icon={<Calendar size={16} />}
          message="Reservation Summary"
          description={`Check-in on ${formatDate(booking.fromDate)} (from ${
            prop?.chekInTime || prop?.checkInTime || "11:00"
          }) and check-out on ${formatDate(booking.toDate)} (by ${
            prop?.chekOutTime || prop?.checkOutTime || "13:00"
          }).`}
          style={{ marginBottom: 20 }}
        />

        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Booking ID">
            <code>{booking._id}</code>
          </Descriptions.Item>
          <Descriptions.Item label="Booked On">
            {formatDate(booking.createdAt)}
          </Descriptions.Item>
          <Descriptions.Item label="Check-in Date">
            {formatDate(booking.fromDate)}
          </Descriptions.Item>
          <Descriptions.Item label="Check-out Date">
            {formatDate(booking.toDate)}
          </Descriptions.Item>
          <Descriptions.Item label="Nights">
            {booking.numberOfNights}
          </Descriptions.Item>
          <Descriptions.Item label="Guests">
            {booking.guests}
          </Descriptions.Item>
          <Descriptions.Item label="Total Amount">
            <strong style={{ fontSize: "1.08rem" }}>
              ₹{Number(booking.price || 0).toLocaleString("en-IN")}
            </strong>
          </Descriptions.Item>
          <Descriptions.Item label="Payment Status">
            {booking.paid
              ? "Confirmed (Development / Mock Payment)"
              : "Unpaid"}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
};

export default BookingDetailPage;
