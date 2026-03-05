// This file contains mock datasets to be used across the application

export const getForecastData = (productId) => {
  const baseData = [
    { day: "Day 1", historical: 110, predicted: null },
    { day: "Day 5", historical: 125, predicted: null },
    { day: "Day 10", historical: 115, predicted: null },
    { day: "Day 15", historical: 130, predicted: 130 },
  ];

  // Create variations based on product ID
  let variance = 1;
  if (productId === "steel") variance = 1.8;
  if (productId === "copper") variance = 0.6;
  if (productId === "motors") variance = 0.3;

  return [
    ...baseData,
    { day: "Day 20", historical: null, predicted: Math.round(145 * variance) },
    { day: "Day 25", historical: null, predicted: Math.round(155 * variance) },
    { day: "Day 30", historical: null, predicted: Math.round(175 * variance) },
    { day: "Day 35", historical: null, predicted: Math.round(180 * variance) },
    { day: "Day 40", historical: null, predicted: Math.round(195 * variance) },
    { day: "Day 45", historical: null, predicted: Math.round(210 * variance) },
    { day: "Day 50", historical: null, predicted: Math.round(190 * variance) },
    { day: "Day 55", historical: null, predicted: Math.round(225 * variance) },
    { day: "Day 60", historical: null, predicted: Math.round(240 * variance) },
    { day: "Day 65", historical: null, predicted: Math.round(230 * variance) },
    { day: "Day 70", historical: null, predicted: Math.round(250 * variance) },
    { day: "Day 75", historical: null, predicted: Math.round(260 * variance) },
    { day: "Day 80", historical: null, predicted: Math.round(255 * variance) },
    { day: "Day 85", historical: null, predicted: Math.round(280 * variance) },
    { day: "Day 90", historical: null, predicted: Math.round(290 * variance) },
  ];
};

export const dashboardDemandData = [
  { day: "1", demand: 120 },
  { day: "5", demand: 132 },
  { day: "10", demand: 101 },
  { day: "15", demand: 145 },
  { day: "20", demand: 160 },
  { day: "25", demand: 150 },
  { day: "30", demand: 180 },
];

export const inventoryData = [
  {
    id: 1,
    name: "Steel Sheets (2mm)",
    category: "Raw Material",
    stock: 450,
    safetyStock: 200,
    reorderPoint: 250,
    status: "Healthy",
    trend: "down",
  },
  {
    id: 2,
    name: "Copper Wire (Spools)",
    category: "Electrical",
    stock: 120,
    safetyStock: 150,
    reorderPoint: 200,
    status: "Critical",
    trend: "down",
  },
  {
    id: 3,
    name: "AC Motors (Type B)",
    category: "Components",
    stock: 45,
    safetyStock: 50,
    reorderPoint: 75,
    status: "Critical",
    trend: "neutral",
  },
  {
    id: 4,
    name: "Aluminum Extrusions",
    category: "Raw Material",
    stock: 320,
    safetyStock: 180,
    reorderPoint: 220,
    status: "Healthy",
    trend: "up",
  },
  {
    id: 5,
    name: "Circuit Boards (V2)",
    category: "Electronics",
    stock: 180,
    safetyStock: 100,
    reorderPoint: 120,
    status: "Warning",
    trend: "down",
  },
  {
    id: 6,
    name: "Industrial Screws (M5)",
    category: "Hardware",
    stock: 8500,
    safetyStock: 5000,
    reorderPoint: 6000,
    status: "Healthy",
    trend: "up",
  },
];

export const inventoryChartData = inventoryData.map((item) => ({
  name: item.name.split(" ")[0],
  stock: item.stock,
  status:
    item.status.toLowerCase() === "healthy"
      ? "high"
      : item.status.toLowerCase() === "warning"
        ? "medium"
        : "low",
}));

export const procurementRecommendations = [
  {
    id: 1,
    product: "Copper Wire (Spools)",
    quantity: 500,
    supplier: "Global Metals Inc.",
    date: "Oct 12, 2026",
    risk: "High",
    cost: 12500,
    status: "pending",
  },
  {
    id: 2,
    product: "AC Motors (Type B)",
    quantity: 150,
    supplier: "TechDrives LLC",
    date: "Oct 15, 2026",
    risk: "High",
    cost: 45000,
    status: "pending",
  },
  {
    id: 3,
    product: "Circuit Boards (V2)",
    quantity: 200,
    supplier: "ElectroSys",
    date: "Oct 18, 2026",
    risk: "Medium",
    cost: 8400,
    status: "pending",
  },
  {
    id: 4,
    product: "Steel Sheets (2mm)",
    quantity: 1000,
    supplier: "Global Metals Inc.",
    date: "Oct 25, 2026",
    risk: "Low",
    cost: 32000,
    status: "pending",
  },
];

export const getAnalyticsTurnoverData = (timeframe) => {
  if (timeframe === "Last 30 Days") {
    return [
      { period: "Week 1", rate: 4.2 },
      { period: "Week 2", rate: 4.8 },
      { period: "Week 3", rate: 4.5 },
      { period: "Week 4", rate: 5.1 },
    ];
  } else if (timeframe === "This Quarter") {
    return [
      { period: "Jan", rate: 4.2 },
      { period: "Feb", rate: 4.5 },
      { period: "Mar", rate: 4.8 },
    ];
  }
  // YTD
  return [
    { period: "Jan", rate: 4.2 },
    { period: "Feb", rate: 4.5 },
    { period: "Mar", rate: 4.8 },
    { period: "Apr", rate: 5.1 },
    { period: "May", rate: 4.9 },
    { period: "Jun", rate: 5.3 },
    { period: "Jul", rate: 5.8 },
    { period: "Aug", rate: 6.2 },
    { period: "Sep", rate: 6.1 },
    { period: "Oct", rate: 6.5 },
  ];
};

export const getAnalyticsCostData = (timeframe) => {
  let multiplier = 1;
  if (timeframe === "This Quarter") multiplier = 3.5;
  if (timeframe === "Year to Date") multiplier = 8.2;

  return [
    { category: "Raw Materials", cost: 450000 * multiplier },
    { category: "Electronics", cost: 280000 * multiplier },
    { category: "Hardware", cost: 120000 * multiplier },
    { category: "Packaging", cost: 50000 * multiplier },
  ];
};
