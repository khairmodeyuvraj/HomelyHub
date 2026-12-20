/**
 * Pure date-overlap and pricing helpers for safe booking validation.
 */

export const parseValidDate = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Half-open interval overlap check: [fromA, toA) overlaps [fromB, toB)
 * iff fromA < toB && toA > fromB.
 * Back-to-back check-out on the same day as another check-in is allowed.
 */
export const datesOverlap = (existingFrom, existingTo, requestedFrom, requestedTo) => {
  const eFrom = parseValidDate(existingFrom);
  const eTo = parseValidDate(existingTo);
  const rFrom = parseValidDate(requestedFrom);
  const rTo = parseValidDate(requestedTo);

  if (!eFrom || !eTo || !rFrom || !rTo) return false;
  return eFrom.getTime() < rTo.getTime() && eTo.getTime() > rFrom.getTime();
};

export const hasBookingConflict = (currentBookings = [], requestedFrom, requestedTo) => {
  if (!Array.isArray(currentBookings) || currentBookings.length === 0) {
    return false;
  }
  return currentBookings.some((booking) =>
    datesOverlap(booking?.fromDate, booking?.toDate, requestedFrom, requestedTo)
  );
};

export const calculateNightsAndTotal = (fromDateInput, toDateInput, pricePerNight) => {
  const fromDate = parseValidDate(fromDateInput);
  const toDate = parseValidDate(toDateInput);

  if (!fromDate || !toDate) {
    throw new Error("Invalid check-in or check-out date.");
  }

  // Normalize to UTC midnight to count calendar nights cleanly
  const utcFrom = Date.UTC(
    fromDate.getUTCFullYear(),
    fromDate.getUTCMonth(),
    fromDate.getUTCDate()
  );
  const utcTo = Date.UTC(
    toDate.getUTCFullYear(),
    toDate.getUTCMonth(),
    toDate.getUTCDate()
  );

  const msPerDay = 24 * 60 * 60 * 1000;
  const numberOfNights = Math.round((utcTo - utcFrom) / msPerDay);

  if (numberOfNights < 1) {
    throw new Error("Check-out date must be at least 1 night after check-in date.");
  }

  const nightlyRate = Number(pricePerNight);
  if (Number.isNaN(nightlyRate) || nightlyRate <= 0) {
    throw new Error("Invalid property price.");
  }

  return {
    fromDate,
    toDate,
    numberOfNights,
    totalPrice: numberOfNights * nightlyRate,
  };
};
