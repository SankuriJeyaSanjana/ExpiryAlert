const DAY_IN_MS = 1000 * 60 * 60 * 24;

export const getDateTimestamp = (value) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  );
};

export const getDaysLeft = (expiryDate, today = new Date()) => {
  const expiryTimestamp = getDateTimestamp(expiryDate);

  if (expiryTimestamp === null) {
    return null;
  }

  const todayTimestamp = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  return Math.round((expiryTimestamp - todayTimestamp) / DAY_IN_MS);
};

export const getExpiryStatus = (item) => {
  const daysLeft = getDaysLeft(item.expiryDate);

  if (daysLeft === null) {
    return {
      label: "Invalid Date",
      className: "status-expired",
    };
  }

  if (daysLeft < 0) {
    return {
      label: "Expired",
      className: "status-expired",
    };
  }

  const reminderDays = Math.max(0, Number(item.reminderDays ?? 7));

  if (daysLeft <= reminderDays) {
    return {
      label: "Expiring Soon",
      className: "status-soon",
    };
  }

  return {
    label: "Safe",
    className: "status-safe",
  };
};

export const formatDate = (value) => {
  const timestamp = getDateTimestamp(value);

  if (timestamp === null) {
    return "Invalid Date";
  }

  return new Date(timestamp).toLocaleDateString();
};
