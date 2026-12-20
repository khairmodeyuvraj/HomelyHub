// ---- APIFeatures: builds the search query, 
// The listings page has filters, a search box and pages. Doing
// all that inside the controller would make it 100 lines long.
// So we keep it here, and the controller stays clean:
//     new APIFeatures(Property.find(), req.query)
//       .filter().search().paginate()
//
// A class is a blueprint. 'new' makes one copy to work with.
class APIFeatures {
  // constructor runs once, when we say 'new APIFeatures(...)'
  // query       = the unfinished mongoose search
  // queryString = what the user asked for (req.query), the
  //               part of the address after the ? mark
  constructor(query, queryString) {
    (this.query = query), (this.queryString = queryString);
  }

  // FILTER - the tick boxes: price, type, room, amenities
  filter() {
    // start empty, and add a rule only if the user asked for it
    let filterQuery = {};
    // ... makes a copy, so we never damage the original
    let queryObj = { ...this.queryString };

    // PRICE. $gte = greater than or equal, $lte = less or equal.
    // The > sign means 'and above', so there is no upper limit.
    if (queryObj.minPrice || queryObj.maxPrice) {
      const priceFilter = {};
      if (queryObj.minPrice !== undefined && queryObj.minPrice !== "") {
        const min = Number(queryObj.minPrice);
        if (!Number.isNaN(min)) priceFilter.$gte = min;
      }
      if (
        queryObj.maxPrice !== undefined &&
        queryObj.maxPrice !== "" &&
        !String(queryObj.maxPrice).includes(">")
      ) {
        const max = Number(queryObj.maxPrice);
        if (!Number.isNaN(max)) priceFilter.$lte = max;
      }
      if (Object.keys(priceFilter).length > 0) {
        filterQuery.price = priceFilter;
      }
    }

    // TYPE. It arrives as one string 'House,Flat', so we cut it
    // at the commas and trim the spaces. $in = match any of them.
    if (queryObj.propertyType) {
      let propertyTypeArray = String(queryObj.propertyType)
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);
      if (propertyTypeArray.length > 0) {
        filterQuery.propertyType = { $in: propertyTypeArray };
      }
    }

    // ROOM TYPE. Only one value (or comma-separated), match case-insensitively.
    if (queryObj.roomType) {
      const escapedRoom = String(queryObj.roomType)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filterQuery.roomType = new RegExp(`^${escapedRoom}$`, "i");
    }

    // AMENITIES. May arrive as comma-separated string, single string, or array.
    if (queryObj.amenities) {
      const rawAmenities = Array.isArray(queryObj.amenities)
        ? queryObj.amenities
        : String(queryObj.amenities).split(",");
      const amenitiesArray = rawAmenities
        .map((a) => a.trim())
        .filter(Boolean)
        .map((a) => new RegExp(`^${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"));

      if (amenitiesArray.length > 0) {
        filterQuery["amenities.name"] = { $all: amenitiesArray };
      }
    }
    // add these rules to the search. Nothing runs yet - mongoose
    // only collects the rules until we await it.
    this.query = this.query.find(filterQuery);
    // return this = give the object back, so the next method can
    // be joined on with a dot: .filter().search().paginate()
    return this;
  }


  // SEARCH - the box on top: city, guests, dates
  search() {
    let searchQuery = {};
    let queryObj = { ...this.queryString };

    // CITY. $or = any one of these may match. We compare normalized
    // city/state (lowercase no spaces) and case-insensitive area/propertyName.
    if (queryObj.city && String(queryObj.city).trim()) {
      const rawCity = String(queryObj.city).trim();
      const normalized = rawCity.toLowerCase().replaceAll(" ", "");
      const escapedRaw = rawCity.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const escapedNorm = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      searchQuery = {
        $or: [
          { "address.city": new RegExp(escapedNorm, "i") },
          { "address.state": new RegExp(escapedNorm, "i") },
          { "address.area": new RegExp(escapedRaw, "i") },
          { "address.area": new RegExp(escapedNorm, "i") },
        ],
      };
    }

    // GUESTS. The house must hold at least this many people.
    if (queryObj.guests !== undefined && queryObj.guests !== "") {
      const guestCount = Number(queryObj.guests);
      if (!Number.isNaN(guestCount) && guestCount > 0) {
        searchQuery.maximumGuest = { $gte: guestCount };
      }
    }

    // DATES - hide properties that already have an overlapping booking.
    // Standard half-open overlap: existing.fromDate < requestedTo && existing.toDate > requestedFrom.
    if (queryObj.dateIn && queryObj.dateOut) {
      const requestedFrom = new Date(queryObj.dateIn);
      const requestedTo = new Date(queryObj.dateOut);
      if (
        !Number.isNaN(requestedFrom.getTime()) &&
        !Number.isNaN(requestedTo.getTime()) &&
        requestedTo > requestedFrom
      ) {
        searchQuery.$and = [
          {
            currentBookings: {
              $not: {
                $elemMatch: {
                  fromDate: { $lt: requestedTo },
                  toDate: { $gt: requestedFrom },
                },
              },
            },
          },
        ];
      }
    }

    // add these rules on top of the filter rules
    this.query = this.query.find(searchQuery);
    return this;
  }


  // PAGINATE - show 12 at a time, not 500 at once
  paginate() {
    // * 1 turns the text '2' into the number 2.
    // || 1 means: nothing sent, so start at page 1.
    let page = this.queryString.page * 1 || 1;
    // how many per page. 12 by default.
    let limit = this.queryString.limit * 1 || 12;
    // page 1 skips 0, page 2 skips 12, page 3 skips 24
    let skip = (page - 1) * limit;

    // skip that many, then take only 'limit' of them
    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}


// propertyController imports this to build the listings search
export { APIFeatures };
