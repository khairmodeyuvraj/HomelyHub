import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  DatePicker,
  Descriptions,
  Divider,
  Image,
  InputNumber,
  Modal,
  Result,
  Skeleton,
  Tag,
  message,
} from "antd";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  clearSelectedProperty,
  fetchPropertyById,
} from "../store/propertySlice";
import {
  clearBookingFlow,
  confirmBookingPayment,
  prepareBookingOrder,
} from "../store/bookingSlice";
import PropertyMap from "../components/PropertyMap";
import { formatCityDisplay } from "../utils/cityCoordinates";

const { RangePicker } = DatePicker;

const PropertyDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { selectedProperty: property, detailLoading, detailError } =
    useSelector((state) => state.property);
  const { isAuthenticated } = useSelector((state) => state.user);
  const { order, actionLoading, error: bookingError } = useSelector(
    (state) => state.booking
  );

  const [dates, setDates] = useState(null);
  const [guests, setGuests] = useState(1);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchPropertyById(id));
    dispatch(clearBookingFlow());
    return () => {
      dispatch(clearSelectedProperty());
    };
  }, [dispatch, id]);

  const checkIn = property?.chekInTime || property?.checkInTime || "11:00";
  const checkOut = property?.chekOutTime || property?.checkOutTime || "13:00";
  const extraInfo = property?.extraInfo || property?.extrainfo;
  const amenities = property?.amenities || property?.aminities || [];

  const isDateBooked = (currentDate) => {
    if (!currentDate) return false;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (currentDate.toDate() < todayStart) return true;

    const currentDay = currentDate.format("YYYY-MM-DD");
    const bookings = property?.currentBookings || [];
    return bookings.some((b) => {
      if (!b?.fromDate || !b?.toDate) return false;
      const fromStr = new Date(b.fromDate).toISOString().slice(0, 10);
      const toStr = new Date(b.toDate).toISOString().slice(0, 10);
      return currentDay >= fromStr && currentDay < toStr;
    });
  };

  const hasRangeOverlap = useMemo(() => {
    if (!dates?.[0] || !dates?.[1] || !property?.currentBookings) return false;
    const reqFrom = new Date(dates[0].format("YYYY-MM-DD")).getTime();
    const reqTo = new Date(dates[1].format("YYYY-MM-DD")).getTime();
    return property.currentBookings.some((b) => {
      const bFrom = new Date(b.fromDate).getTime();
      const bTo = new Date(b.toDate).getTime();
      return bFrom < reqTo && bTo > reqFrom;
    });
  }, [dates, property]);

  const nights = useMemo(() => {
    if (!dates?.[0] || !dates?.[1]) return 0;
    const diff = dates[1].startOf("day").diff(dates[0].startOf("day"), "day");
    return diff > 0 ? diff : 0;
  }, [dates]);

  const estimatedTotal = nights * Number(property?.price || 0);

  const handleReserveClick = async () => {
    if (!isAuthenticated) {
      message.info("Please log in to reserve this stay.");
      navigate("/login", { state: { from: location } });
      return;
    }

    if (!dates?.[0] || !dates?.[1] || nights < 1) {
      message.warning("Please select valid check-in and check-out dates (at least 1 night).");
      return;
    }

    if (hasRangeOverlap) {
      message.error("Selected dates overlap an existing booking.");
      return;
    }

    const res = await dispatch(
      prepareBookingOrder({
        propertyId: property._id,
        fromDate: dates[0].format("YYYY-MM-DD"),
        toDate: dates[1].format("YYYY-MM-DD"),
        guests,
      })
    );

    if (prepareBookingOrder.fulfilled.match(res)) {
      setConfirmModalOpen(true);
    }
  };

  const handleConfirmBooking = async () => {
    if (!order) return;
    const res = await dispatch(
      confirmBookingPayment({
        orderId: order.orderId,
        forceStatus: "success",
        bookingDetails: {
          propertyId: property._id,
          fromDate: order.fromDate,
          toDate: order.toDate,
          guests: order.guests,
          numberOfNights: order.numberOfNights,
          price: order.amount,
        },
      })
    );

    if (confirmBookingPayment.fulfilled.match(res)) {
      setConfirmModalOpen(false);
      message.success("Booking confirmed!");
      const bookingId = res.payload?.booking?._id;
      if (bookingId) {
        navigate(`/user/mybookings/${bookingId}`);
      } else {
        navigate("/user/mybookings");
      }
    }
  };

  if (detailLoading) {
    return (
      <div className="container" style={{ paddingTop: 32 }}>
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (detailError || !property) {
    return (
      <div className="container" style={{ paddingTop: 48 }}>
        <Result
          status="404"
          title="Property not found"
          subTitle={detailError || "This listing may have been removed or the URL is invalid."}
          extra={
            <Link to="/">
              <Button type="primary">Back to all stays</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const images = property.images || [];
  const locationText = [
    property.address?.area,
    formatCityDisplay(property.address?.city),
    formatCityDisplay(property.address?.state),
    property.address?.pincode || property.address?.pinCode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <Link
        to="/"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          color: "#475569",
          fontWeight: 500,
          marginBottom: 16,
        }}
      >
        <ArrowLeft size={16} /> Back to stays
      </Link>

      <div style={{ marginBottom: 18 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <h1 style={{ margin: "0 0 6px", fontSize: "1.8rem", fontWeight: 800 }}>
              {property.propertyName}
            </h1>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "#475569",
                flexWrap: "wrap",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <MapPin size={16} color="#ff385c" />
                {locationText}
              </span>
              <Tag color="magenta">{property.propertyType}</Tag>
              <Tag>{property.roomType}</Tag>
            </div>
          </div>
        </div>
      </div>

      {/* Image Gallery */}
      <Image.PreviewGroup>
        <div className="hh-gallery-grid" style={{ marginBottom: 32 }}>
          {images.slice(0, 5).map((img, idx) => (
            <div
              key={img.public_id || idx}
              className={`hh-gallery-item ${idx === 0 ? "hh-gallery-main" : ""}`}
            >
              <Image
                src={img.url}
                alt={`${property.propertyName} ${idx + 1}`}
                width="100%"
                height="100%"
                style={{ objectFit: "cover" }}
              />
            </div>
          ))}
        </div>
      </Image.PreviewGroup>

      <div className="hh-detail-layout">
        {/* Left Details Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 16,
              padding: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 20,
                flexWrap: "wrap",
                marginBottom: 16,
                color: "#334155",
                fontWeight: 500,
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Users size={17} color="#ff385c" />
                Up to {property.maximumGuest} guests
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Clock size={17} color="#ff385c" />
                Check-in: {checkIn} • Check-out: {checkOut}
              </span>
            </div>

            <Divider style={{ margin: "14px 0" }} />

            <h3 style={{ marginTop: 0 }}>About this property</h3>
            <p style={{ color: "#334155", lineHeight: 1.7, marginBottom: 0 }}>
              {property.description}
            </p>

            {extraInfo && (
              <Alert
                type="info"
                showIcon
                icon={<Info size={16} />}
                message="House Rules & Check-in Notes"
                description={extraInfo}
                style={{ marginTop: 18 }}
              />
            )}
          </div>

          {/* Amenities */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 16,
              padding: 24,
            }}
          >
            <h3 style={{ marginTop: 0 }}>What this place offers</h3>
            {amenities.length === 0 ? (
              <p style={{ color: "#64748b", margin: 0 }}>
                No specific amenities listed.
              </p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
                  gap: 12,
                }}
              >
                {amenities.map((am, idx) => (
                  <div
                    key={`${am.name}-${idx}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 14px",
                      borderRadius: 10,
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      fontWeight: 500,
                    }}
                  >
                    <CheckCircle2 size={16} color="#0f766e" />
                    <span>{am.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Leaflet Map */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 16,
              padding: 24,
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: 6 }}>Where you&apos;ll be</h3>
            <p style={{ color: "#64748b", marginTop: 0, marginBottom: 14 }}>
              {locationText}
              {!property.coordinates?.lat &&
                " (Approximate city-center pin shown for this listing)"}
            </p>
            <PropertyMap property={property} height={360} />
          </div>
        </div>

        {/* Right Sticky Booking Card */}
        <aside className="hh-sticky-box">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 18,
            }}
          >
            <div>
              <span style={{ fontSize: "1.6rem", fontWeight: 800 }}>
                ₹{Number(property.price || 0).toLocaleString("en-IN")}
              </span>{" "}
              <span style={{ color: "#64748b" }}>/ night</span>
            </div>
            <Tag color="green">Available</Tag>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.84rem",
                  fontWeight: 600,
                  marginBottom: 6,
                }}
              >
                Check-in & Check-out
              </label>
              <RangePicker
                size="large"
                style={{ width: "100%" }}
                value={dates}
                onChange={(vals) => setDates(vals)}
                disabledDate={isDateBooked}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.84rem",
                  fontWeight: 600,
                  marginBottom: 6,
                }}
              >
                Guests (max {property.maximumGuest})
              </label>
              <InputNumber
                size="large"
                min={1}
                max={property.maximumGuest || 10}
                value={guests}
                onChange={(val) => setGuests(val || 1)}
                style={{ width: "100%" }}
              />
            </div>

            {hasRangeOverlap && (
              <Alert
                type="warning"
                showIcon
                message="Selected dates overlap an existing booking. Please choose different dates."
              />
            )}

            {bookingError && (
              <Alert type="error" showIcon message={bookingError} />
            )}

            {nights > 0 && (
              <div
                style={{
                  background: "#f8fafc",
                  padding: 14,
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 6,
                    color: "#475569",
                  }}
                >
                  <span>
                    ₹{Number(property.price).toLocaleString("en-IN")} × {nights}{" "}
                    {nights === 1 ? "night" : "nights"}
                  </span>
                  <span>₹{estimatedTotal.toLocaleString("en-IN")}</span>
                </div>
                <Divider style={{ margin: "10px 0" }} />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontWeight: 800,
                    fontSize: "1.05rem",
                  }}
                >
                  <span>Total</span>
                  <span>₹{estimatedTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>
            )}

            <Button
              type="primary"
              size="large"
              block
              loading={actionLoading}
              disabled={hasRangeOverlap}
              icon={<Calendar size={16} />}
              onClick={handleReserveClick}
            >
              Reserve Stay
            </Button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                justifyContent: "center",
                color: "#64748b",
                fontSize: "0.82rem",
              }}
            >
              <ShieldCheck size={15} />
              <span>Date-conflict protection enabled</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Booking Summary & Honest Dev/Mock Confirmation Modal */}
      <Modal
        title="Review & Confirm Your Booking"
        open={confirmModalOpen}
        onCancel={() => setConfirmModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setConfirmModalOpen(false)}>
            Cancel
          </Button>,
          <Button
            key="confirm"
            type="primary"
            loading={actionLoading}
            onClick={handleConfirmBooking}
          >
            Confirm Booking (Dev Mode)
          </Button>,
        ]}
      >
        <Alert
          type="info"
          showIcon
          message="Development / Mock Confirmation Mode"
          description="No live payment gateway (such as Razorpay) is configured in this environment, so no real charge will be made."
          style={{ marginBottom: 16 }}
        />

        {order && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Property">
              {property.propertyName}
            </Descriptions.Item>
            <Descriptions.Item label="Check-in">
              {order.fromDate} ({checkIn})
            </Descriptions.Item>
            <Descriptions.Item label="Check-out">
              {order.toDate} ({checkOut})
            </Descriptions.Item>
            <Descriptions.Item label="Nights">
              {order.numberOfNights}
            </Descriptions.Item>
            <Descriptions.Item label="Guests">{order.guests}</Descriptions.Item>
            <Descriptions.Item label="Reference Order ID">
              <code>{order.orderId}</code>
            </Descriptions.Item>
            <Descriptions.Item label="Total Amount">
              <strong>₹{Number(order.amount).toLocaleString("en-IN")}</strong>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default PropertyDetailPage;
