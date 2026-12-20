import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Divider,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Tag,
  Upload,
  message,
} from "antd";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { ImagePlus, Sparkles, Trash2 } from "lucide-react";
import axiosInstance, { getErrorMessage } from "../utils/axios";
import { createProperty, resetCreateState } from "../store/propertySlice";
import {
  clearDescriptionAi,
  generatePropertyDescription,
} from "../store/aiSlice";

const PROPERTY_TYPES = [
  "House",
  "Guest House",
  "Flat",
  "Hotel",
  "Villa",
  "Resort",
  "Apartment",
];

const ROOM_TYPES = [
  "Entire Home",
  "Room",
  "Anytype",
  "Single Room",
  "Double Room",
];

const AMENITY_OPTIONS = [
  "Wifi",
  "Kitchen",
  "Free Parking",
  "AC",
  "TV",
  "Pool",
  "Washing Machine",
  "Gym",
  "Spa",
  "Pet-Friendly",
];

const pinIcon = L.divIcon({
  className: "hh-map-pin",
  html: `<div style="width:26px;height:26px;border-radius:50% 50% 50% 0;background:#ff385c;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.35);transform:rotate(-45deg);"></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});

const LocationPicker = ({ coords, onChange }) => {
  useMapEvents({
    click(e) {
      onChange({
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      });
    },
  });
  return <Marker position={[coords.lat, coords.lng]} icon={pinIcon} />;
};

const fileToDataUri = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const CreatePropertyPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const { createLoading, createError } = useSelector((state) => state.property);
  const { generatedDescription, descLoading, descError } = useSelector(
    (state) => state.ai
  );

  const [images, setImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [coords, setCoords] = useState({ lat: 15.2993, lng: 74.124 });

  useEffect(() => {
    dispatch(resetCreateState());
    dispatch(clearDescriptionAi());
  }, [dispatch]);

  useEffect(() => {
    if (generatedDescription) {
      form.setFieldValue("description", generatedDescription);
    }
  }, [generatedDescription, form]);

  const handleUploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setUploadingImages(true);
    try {
      const dataUris = await Promise.all(files.map((f) => fileToDataUri(f)));
      const { data } = await axiosInstance.post(
        "/api/v1/rent/listing/upload-images",
        { images: dataUris }
      );
      const uploaded = data?.data || [];
      setImages((prev) => [...prev, ...uploaded]);
      message.success(`${uploaded.length} image(s) uploaded to ImageKit.`);
    } catch (err) {
      message.error(
        getErrorMessage(
          err,
          "ImageKit upload failed. You can also paste valid image URLs."
        )
      );
    } finally {
      setUploadingImages(false);
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!/^https?:\/\//i.test(url)) {
      message.warning("Please enter a valid http(s) image URL.");
      return;
    }
    setImages((prev) => [
      ...prev,
      { url, public_id: `url_${Date.now()}_${prev.length}` },
    ]);
    setImageUrlInput("");
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleWriteWithAI = async () => {
    const values = form.getFieldsValue();
    if (!values.propertyName && !values.city && !values.propertyType) {
      message.warning(
        "Enter at least the property name, property type, or city before generating with AI."
      );
      return;
    }

    const res = await dispatch(
      generatePropertyDescription({
        propertyName: values.propertyName,
        propertyType: values.propertyType,
        roomType: values.roomType,
        area: values.area,
        city: values.city,
        state: values.state,
        maximumGuest: values.maximumGuest,
        price: values.price,
        amenities: values.amenities || [],
        chekInTime: values.chekInTime,
        chekOutTime: values.chekOutTime,
        extraInfo: values.extraInfo,
      })
    );

    if (generatePropertyDescription.fulfilled.match(res)) {
      message.success(
        "Draft description generated! Feel free to review and edit it."
      );
    }
  };

  const onFinish = async (values) => {
    if (images.length < 6) {
      message.error("Please add at least 6 property images before publishing.");
      return;
    }

    const payload = {
      propertyName: values.propertyName,
      description: values.description,
      extraInfo: values.extraInfo || "Check in on time. Good services.",
      propertyType: values.propertyType,
      roomType: values.roomType,
      maximumGuest: values.maximumGuest,
      price: values.price,
      amenities: values.amenities || [],
      images,
      address: {
        area: values.area,
        city: values.city,
        state: values.state,
        pincode: values.pincode,
      },
      coordinates: coords,
      chekInTime: values.chekInTime || "11:00",
      chekOutTime: values.chekOutTime || "13:00",
    };

    const res = await dispatch(createProperty(payload));
    if (createProperty.fulfilled.match(res)) {
      message.success("Property listed successfully!");
      navigate(`/property/${res.payload._id}`);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 28, maxWidth: 960 }}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ margin: "0 0 6px", fontWeight: 800 }}>
          List Your Property
        </h1>
        <p style={{ margin: 0, color: "#64748b" }}>
          Share your space on HomelyHub. Upload at least 6 photos and optionally
          draft your description with AI using only the details you provide.
        </p>
      </div>

      {createError && (
        <Alert
          type="error"
          showIcon
          message={createError}
          style={{ marginBottom: 18 }}
        />
      )}

      <Card style={{ borderRadius: 18 }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            propertyType: "House",
            roomType: "Entire Home",
            maximumGuest: 4,
            price: 3500,
            chekInTime: "12:00",
            chekOutTime: "11:00",
            amenities: ["Wifi", "Kitchen"],
          }}
          requiredMark="optional"
        >
          <h3 style={{ marginTop: 0 }}>Basic Details</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 16,
            }}
          >
            <Form.Item
              label="Property Name"
              name="propertyName"
              rules={[{ required: true, message: "Property name is required" }]}
            >
              <Input size="large" placeholder="e.g. Palm Breeze Villa" />
            </Form.Item>

            <Form.Item
              label="Property Type"
              name="propertyType"
              rules={[{ required: true }]}
            >
              <Select
                size="large"
                options={PROPERTY_TYPES.map((t) => ({ label: t, value: t }))}
              />
            </Form.Item>

            <Form.Item
              label="Room Type"
              name="roomType"
              rules={[{ required: true }]}
            >
              <Select
                size="large"
                options={ROOM_TYPES.map((t) => ({ label: t, value: t }))}
              />
            </Form.Item>

            <Form.Item
              label="Price per Night (₹)"
              name="price"
              rules={[{ required: true, message: "Price is required" }]}
            >
              <InputNumber
                size="large"
                min={100}
                style={{ width: "100%" }}
              />
            </Form.Item>

            <Form.Item
              label="Maximum Guests"
              name="maximumGuest"
              rules={[{ required: true, message: "Guest capacity is required" }]}
            >
              <InputNumber
                size="large"
                min={1}
                max={30}
                style={{ width: "100%" }}
              />
            </Form.Item>

            <Form.Item label="Check-in Time" name="chekInTime">
              <Input size="large" placeholder="12:00" />
            </Form.Item>

            <Form.Item label="Check-out Time" name="chekOutTime">
              <Input size="large" placeholder="11:00" />
            </Form.Item>
          </div>

          <Divider />
          <h3>Location & Map Pin</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 16,
            }}
          >
            <Form.Item
              label="Area / Neighbourhood"
              name="area"
              rules={[{ required: true, message: "Area is required" }]}
            >
              <Input size="large" placeholder="e.g. Candolim Beach Road" />
            </Form.Item>

            <Form.Item
              label="City"
              name="city"
              rules={[{ required: true, message: "City is required" }]}
            >
              <Input size="large" placeholder="e.g. Goa" />
            </Form.Item>

            <Form.Item
              label="State"
              name="state"
              rules={[{ required: true, message: "State is required" }]}
            >
              <Input size="large" placeholder="e.g. Goa" />
            </Form.Item>

            <Form.Item label="Pincode" name="pincode">
              <InputNumber
                size="large"
                style={{ width: "100%" }}
                placeholder="403515"
              />
            </Form.Item>
          </div>

          <div style={{ marginBottom: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>
                Click on the map to set exact pin ({coords.lat}, {coords.lng})
              </span>
            </div>
            <div style={{ height: 260, borderRadius: 14, overflow: "hidden" }}>
              <MapContainer
                center={[coords.lat, coords.lng]}
                zoom={6}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationPicker coords={coords} onChange={setCoords} />
              </MapContainer>
            </div>
          </div>

          <Divider />
          <h3>Amenities & House Rules</h3>
          <Form.Item label="Select Amenities" name="amenities">
            <Checkbox.Group
              options={AMENITY_OPTIONS}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                gap: 10,
              }}
            />
          </Form.Item>

          <Form.Item label="Extra Info / Check-in Instructions" name="extraInfo">
            <Input
              size="large"
              placeholder="e.g. Quiet hours after 10 PM. Caretaker available on site."
            />
          </Form.Item>

          <Divider />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
              marginBottom: 8,
            }}
          >
            <h3 style={{ margin: 0 }}>Property Description</h3>
            <Button
              icon={<Sparkles size={15} />}
              loading={descLoading}
              onClick={handleWriteWithAI}
              style={{
                borderColor: "#fecdd3",
                color: "#be123c",
                background: "#fff1f2",
                fontWeight: 600,
              }}
            >
              Write with AI
            </Button>
          </div>

          {descError && (
            <Alert
              type="warning"
              showIcon
              message={descError}
              style={{ marginBottom: 12 }}
            />
          )}

          <Form.Item
            name="description"
            extra="AI uses only the facts you entered above without inventing amenities or claims. You can edit the text freely."
            rules={[
              { required: true, message: "Please provide a property description" },
            ]}
          >
            <Input.TextArea
              rows={4}
              placeholder="Describe your property, space, and guest experience..."
            />
          </Form.Item>

          <Divider />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <h3 style={{ margin: 0 }}>Property Photos (Minimum 6)</h3>
            <Tag color={images.length >= 6 ? "green" : "orange"}>
              {images.length} / 6 minimum uploaded
            </Tag>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <Upload
              accept="image/*"
              multiple
              showUploadList={false}
              beforeUpload={(file, fileList) => {
                if (file === fileList[0]) {
                  handleUploadFiles(fileList);
                }
                return false;
              }}
            >
              <Button
                size="large"
                icon={<ImagePlus size={16} />}
                loading={uploadingImages}
              >
                Upload Images via ImageKit
              </Button>
            </Upload>

            <Space.Compact style={{ flex: 1, minWidth: 260 }}>
              <Input
                size="large"
                placeholder="Or paste an image URL (https://...)"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
              />
              <Button size="large" onClick={handleAddImageUrl}>
                Add URL
              </Button>
            </Space.Compact>
          </div>

          {images.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
                gap: 12,
                marginBottom: 24,
              }}
            >
              {images.map((img, idx) => (
                <div
                  key={`${img.public_id}-${idx}`}
                  style={{
                    position: "relative",
                    borderRadius: 12,
                    overflow: "hidden",
                    border: "1px solid #e2e8f0",
                    height: 110,
                  }}
                >
                  <img
                    src={img.url}
                    alt={`Upload ${idx + 1}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                  <Button
                    danger
                    size="small"
                    type="primary"
                    icon={<Trash2 size={13} />}
                    onClick={() => handleRemoveImage(idx)}
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={createLoading}
            disabled={uploadingImages}
            block
          >
            Publish Property Listing
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default CreatePropertyPage;
