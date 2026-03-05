export const formatNumber = (num) => {
  return new Intl.NumberFormat("en-US").format(num);
};

export const formatCurrency = (num) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const downloadCSV = (data, filename) => {
  if (!data || !data.length) return;

  const headers = Object.keys(data[0]).join(",");
  const csvRows = data.map((row) => {
    return Object.values(row)
      .map((val) => (val === null || val === undefined ? "" : `"${val}"`))
      .join(",");
  });

  const csvContent = [headers, ...csvRows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
