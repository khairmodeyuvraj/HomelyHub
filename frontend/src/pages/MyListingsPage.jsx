import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Button, Card, Empty, Skeleton } from "antd";
import { PlusCircle } from "lucide-react";
import { fetchMyProperties } from "../store/propertySlice";
import PropertyCard from "../components/PropertyCard";

const MyListingsPage = () => {
  const dispatch = useDispatch();
  const { myProperties, myPropertiesLoading } = useSelector(
    (state) => state.property
  );

  useEffect(() => {
    dispatch(fetchMyProperties());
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
          <h1 style={{ margin: "0 0 4px", fontWeight: 800 }}>My Properties</h1>
          <p style={{ margin: 0, color: "#64748b" }}>
            Manage accommodations you have listed on HomelyHub.
          </p>
        </div>

        <Link to="/accommodation/new">
          <Button type="primary" icon={<PlusCircle size={16} />}>
            Add New Property
          </Button>
        </Link>
      </div>

      {myPropertiesLoading ? (
        <Card style={{ borderRadius: 16 }}>
          <Skeleton active paragraph={{ rows: 5 }} />
        </Card>
      ) : myProperties.length === 0 ? (
        <Card style={{ borderRadius: 16, padding: 32 }}>
          <Empty description="You haven't listed any properties yet.">
            <Link to="/accommodation/new">
              <Button type="primary">List Your First Property</Button>
            </Link>
          </Empty>
        </Card>
      ) : (
        <div className="hh-property-grid">
          {myProperties.map((property) => (
            <PropertyCard key={property._id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyListingsPage;
