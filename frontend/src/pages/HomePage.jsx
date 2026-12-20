import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Button,
  Checkbox,
  DatePicker,
  Drawer,
  Empty,
  Input,
  InputNumber,
  Pagination,
  Radio,
  Skeleton,
  Space,
  Tag,
} from "antd";
import { Filter, MapPin, RotateCcw, Search, Sparkles, Users } from "lucide-react";
import { Link } from "react-router-dom";
import {
  fetchProperties,
  resetFilters,
  updateFilters,
} from "../store/propertySlice";
import PropertyCard from "../components/PropertyCard";

const { RangePicker } = DatePicker;

const PROPERTY_TYPES = [
  "Guest House",
  "House",
  "Flat",
  "Hotel",
  "Villa",
  "Resort",
  "Apartment",
];

const ROOM_TYPES = ["Entire Home", "Room", "Anytype"];

const AMENITY_OPTIONS = [
  "Wifi",
  "Kitchen",
  "Free Parking",
  "AC",
  "TV",
  "Pool",
  "Washing Machine",
];

const HomePage = () => {
  const dispatch = useDispatch();
  const { properties, total, loading, error, filters } = useSelector(
    (state) => state.property
  );

  const [cityInput, setCityInput] = useState(filters.city || "");
  const [dateRange, setDateRange] = useState(null);
  const [guestsInput, setGuestsInput] = useState(
    filters.guests ? Number(filters.guests) : null
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Local filter drawer state
  const [selectedPropertyTypes, setSelectedPropertyTypes] = useState(
    filters.propertyType ? filters.propertyType.split(",") : []
  );
  const [selectedRoomType, setSelectedRoomType] = useState(
    filters.roomType || ""
  );
  const [minPrice, setMinPrice] = useState(
    filters.minPrice ? Number(filters.minPrice) : null
  );
  const [maxPrice, setMaxPrice] = useState(
    filters.maxPrice ? Number(filters.maxPrice) : null
  );
  const [selectedAmenities, setSelectedAmenities] = useState(
    filters.amenities || []
  );

  useEffect(() => {
    dispatch(fetchProperties(filters));
  }, [dispatch, filters]);

  const handleSearch = (e) => {
    e?.preventDefault();
    const dateIn = dateRange?.[0] ? dateRange[0].format("YYYY-MM-DD") : "";
    const dateOut = dateRange?.[1] ? dateRange[1].format("YYYY-MM-DD") : "";
    dispatch(
      updateFilters({
        city: cityInput.trim(),
        dateIn,
        dateOut,
        guests: guestsInput ? String(guestsInput) : "",
        page: 1,
      })
    );
  };

  const handleApplyFilters = () => {
    dispatch(
      updateFilters({
        propertyType: selectedPropertyTypes.join(","),
        roomType: selectedRoomType,
        minPrice: minPrice ? String(minPrice) : "",
        maxPrice: maxPrice ? String(maxPrice) : "",
        amenities: selectedAmenities,
        page: 1,
      })
    );
    setDrawerOpen(false);
  };

  const handleResetAll = () => {
    setCityInput("");
    setDateRange(null);
    setGuestsInput(null);
    setSelectedPropertyTypes([]);
    setSelectedRoomType("");
    setMinPrice(null);
    setMaxPrice(null);
    setSelectedAmenities([]);
    dispatch(resetFilters());
    setDrawerOpen(false);
  };

  const hasActiveFilters = Boolean(
    filters.city ||
      filters.dateIn ||
      filters.dateOut ||
      filters.guests ||
      filters.propertyType ||
      filters.roomType ||
      filters.minPrice ||
      filters.maxPrice ||
      (filters.amenities && filters.amenities.length > 0)
  );

  return (
    <div>
      <section className="hh-hero">
        <div className="container">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              flexWrap: "wrap",
              gap: 16,
              marginBottom: 20,
            }}
          >
            <div>
              <h1
                style={{
                  margin: "0 0 6px",
                  fontSize: "clamp(1.6rem, 3vw, 2.25rem)",
                  fontWeight: 800,
                  letterSpacing: "-0.025em",
                }}
              >
                Find your next memorable stay
              </h1>
              <p style={{ margin: 0, color: "#475569", fontSize: "1rem" }}>
                Real-time date availability across coastal villas, mountain
                cabins, and city flats.
              </p>
            </div>
            <Link to="/trip-genie">
              <Button
                icon={<Sparkles size={15} />}
                size="large"
                style={{
                  borderColor: "#fecdd3",
                  color: "#be123c",
                  background: "#fff1f2",
                  fontWeight: 600,
                }}
              >
                Plan with AI Trip Genie
              </Button>
            </Link>
          </div>

          <form className="hh-search-card" onSubmit={handleSearch}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "minmax(180px, 1.4fr) minmax(220px, 1.4fr) minmax(130px, 0.7fr) auto",
                gap: 12,
                alignItems: "center",
              }}
            >
              <Input
                size="large"
                prefix={<MapPin size={16} color="#64748b" />}
                placeholder="City, state, or area (e.g. Goa, Chennai)"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                allowClear
              />

              <RangePicker
                size="large"
                style={{ width: "100%" }}
                value={dateRange}
                onChange={(vals) => setDateRange(vals)}
                placeholder={["Check-in", "Check-out"]}
                disabledDate={(current) =>
                  current && current.startOf("day") < new Date().setHours(0, 0, 0, 0)
                }
              />

              <InputNumber
                size="large"
                min={1}
                max={20}
                prefix={<Users size={15} color="#64748b" />}
                placeholder="Guests"
                style={{ width: "100%" }}
                value={guestsInput}
                onChange={(val) => setGuestsInput(val)}
              />

              <Space>
                <Button
                  type="primary"
                  size="large"
                  htmlType="submit"
                  icon={<Search size={16} />}
                >
                  Search
                </Button>
                <Button
                  size="large"
                  icon={<Filter size={16} />}
                  onClick={() => setDrawerOpen(true)}
                >
                  Filters
                </Button>
                {hasActiveFilters && (
                  <Button
                    size="large"
                    icon={<RotateCcw size={15} />}
                    onClick={handleResetAll}
                  >
                    Reset
                  </Button>
                )}
              </Space>
            </div>
          </form>

          {hasActiveFilters && (
            <div
              style={{
                marginTop: 14,
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                Active filters:
              </span>
              {filters.city && <Tag color="magenta">Location: {filters.city}</Tag>}
              {filters.dateIn && filters.dateOut && (
                <Tag color="blue">
                  Dates: {filters.dateIn} → {filters.dateOut}
                </Tag>
              )}
              {filters.guests && <Tag color="cyan">Guests: {filters.guests}+</Tag>}
              {filters.propertyType && (
                <Tag color="purple">Type: {filters.propertyType}</Tag>
              )}
              {filters.roomType && <Tag color="geekblue">Room: {filters.roomType}</Tag>}
              {(filters.minPrice || filters.maxPrice) && (
                <Tag color="green">
                  Price: ₹{filters.minPrice || 0} – ₹{filters.maxPrice || "∞"}
                </Tag>
              )}
              {filters.amenities?.map((am) => (
                <Tag key={am}>{am}</Tag>
              ))}
            </div>
          )}
        </div>
      </section>

      <main className="container" style={{ paddingTop: 28 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 18,
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700 }}>
            {loading
              ? "Searching stays..."
              : `${total} ${total === 1 ? "stay" : "stays"} available`}
          </h2>
        </div>

        {error && (
          <Alert
            type="error"
            showIcon
            message="Could not load properties"
            description={error}
            action={
              <Button
                size="small"
                onClick={() => dispatch(fetchProperties(filters))}
              >
                Retry
              </Button>
            }
            style={{ marginBottom: 24 }}
          />
        )}

        {loading ? (
          <div className="hh-property-grid">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  background: "#fff",
                  borderRadius: 16,
                  padding: 16,
                  border: "1px solid #e2e8f0",
                }}
              >
                <Skeleton.Image active style={{ width: "100%", height: 180 }} />
                <Skeleton active paragraph={{ rows: 2 }} style={{ marginTop: 14 }} />
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 48,
              border: "1px solid #e2e8f0",
            }}
          >
            <Empty description="No properties match your current search or dates.">
              <Button type="primary" onClick={handleResetAll}>
                Clear all filters
              </Button>
            </Empty>
          </div>
        ) : (
          <>
            <div className="hh-property-grid">
              {properties.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>

            {total > filters.limit && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginTop: 36,
                }}
              >
                <Pagination
                  current={filters.page}
                  pageSize={filters.limit}
                  total={total}
                  showSizeChanger={false}
                  onChange={(page) => {
                    dispatch(updateFilters({ page }));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              </div>
            )}
          </>
        )}
      </main>

      <Drawer
        title="Filter Stays"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={380}
        footer={
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Button onClick={handleResetAll}>Reset All</Button>
            <Button type="primary" onClick={handleApplyFilters}>
              Apply Filters
            </Button>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div>
            <h4 style={{ margin: "0 0 10px" }}>Price Range (per night in ₹)</h4>
            <Space>
              <InputNumber
                min={0}
                placeholder="Min ₹"
                value={minPrice}
                onChange={(val) => setMinPrice(val)}
              />
              <span>to</span>
              <InputNumber
                min={0}
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(val) => setMaxPrice(val)}
              />
            </Space>
          </div>

          <div>
            <h4 style={{ margin: "0 0 10px" }}>Property Type</h4>
            <Checkbox.Group
              options={PROPERTY_TYPES}
              value={selectedPropertyTypes}
              onChange={(vals) => setSelectedPropertyTypes(vals)}
              style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}
            />
          </div>

          <div>
            <h4 style={{ margin: "0 0 10px" }}>Room Type</h4>
            <Radio.Group
              value={selectedRoomType}
              onChange={(e) => setSelectedRoomType(e.target.value)}
              style={{ display: "flex", flexDirection: "column", gap: 8 }}
            >
              <Radio value="">Any</Radio>
              {ROOM_TYPES.map((rt) => (
                <Radio key={rt} value={rt}>
                  {rt}
                </Radio>
              ))}
            </Radio.Group>
          </div>

          <div>
            <h4 style={{ margin: "0 0 10px" }}>Amenities</h4>
            <Checkbox.Group
              options={AMENITY_OPTIONS}
              value={selectedAmenities}
              onChange={(vals) => setSelectedAmenities(vals)}
              style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
};

export default HomePage;
