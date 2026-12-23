import React from "react";
import {
  IconBuying,
  IconClient,
  IconLedger,
  IconMaking,
  IconOrders,
  IconPeople,
  IconPortal,
  IconReport,
  IconStocks,
  IconAccounts,
  IconPayables,
  IconReceives,
  IconTaxation,
  IconExpenses,
  IconContacts,
  IconPipeline,
  IconFollowUp,
  IconSupports,
  IconProducts,
  IconTracking,
  IconStorage,
  IconStockLog,
  IconEstimate,
  IconSalesOrd,
  IconInvoices,
  IconReturnIn,
  IconSupplier,
  IconRequests,
  IconPurchase,
  IconReceipts,
  IconEmployee,
  IconPresence,
  IconLeaveReq,
  IconPayrolls,
  IconMaterial,
  IconPlanning,
  IconWorkOrdr,
  IconQualityC,
  IconFinancal,
  IconSaleStat,
  IconStockVal,
  IconStaffKPI,
} from "../component/Icons";
import { ScreenGroup } from "./type";

export const SCREEN_DATA: ScreenGroup[] = [
  { name: "Portal", subScreens: [] },
  {
    name: "Ledger",
    subScreens: ["Accounts", "Payables", "Receives", "Taxation", "Expenses"],
  },
  {
    name: "Client",
    subScreens: ["Contacts", "Pipeline", "FollowUp", "Supports"],
  },
  {
    name: "Stocks",
    subScreens: ["Products", "Tracking", "Storage", "StockLog"],
  },
  {
    name: "Orders",
    subScreens: ["Estimate", "SalesOrd", "Invoices", "ReturnIn"],
  },
  {
    name: "Buying",
    subScreens: ["Supplier", "Requests", "Purchase", "Receipts"],
  },
  {
    name: "People",
    subScreens: ["Employee", "Presence", "LeaveReq", "Payrolls"],
  },
  {
    name: "Making",
    subScreens: ["Material", "Planning", "WorkOrdr", "QualityC"],
  },
  {
    name: "Report",
    subScreens: ["Financal", "SaleStat", "StockVal", "StaffKPI"],
  },
];

export const SCREEN_ICONS: Record<string, React.ReactNode> = {
  Portal: <IconPortal />,
  Ledger: <IconLedger />,
  Client: <IconClient />,
  Stocks: <IconStocks />,
  Orders: <IconOrders />,
  Buying: <IconBuying />,
  People: <IconPeople />,
  Making: <IconMaking />,
  Report: <IconReport />,
};

export const SUBSCREEN_ICONS: Record<string, React.ReactNode> = {
  // Ledger
  Accounts: <IconAccounts />,
  Payables: <IconPayables />,
  Receives: <IconReceives />,
  Taxation: <IconTaxation />,
  Expenses: <IconExpenses />,
  // Client
  Contacts: <IconContacts />,
  Pipeline: <IconPipeline />,
  FollowUp: <IconFollowUp />,
  Supports: <IconSupports />,
  // Stocks
  Products: <IconProducts />,
  Tracking: <IconTracking />,
  Storage: <IconStorage />,
  StockLog: <IconStockLog />,
  // Orders
  Estimate: <IconEstimate />,
  SalesOrd: <IconSalesOrd />,
  Invoices: <IconInvoices />,
  ReturnIn: <IconReturnIn />,
  // Buying
  Supplier: <IconSupplier />,
  Requests: <IconRequests />,
  Purchase: <IconPurchase />,
  Receipts: <IconReceipts />,
  // People
  Employee: <IconEmployee />,
  Presence: <IconPresence />,
  LeaveReq: <IconLeaveReq />,
  Payrolls: <IconPayrolls />,
  // Making
  Material: <IconMaterial />,
  Planning: <IconPlanning />,
  WorkOrdr: <IconWorkOrdr />,
  QualityC: <IconQualityC />,
  // Report
  Financal: <IconFinancal />,
  SaleStat: <IconSaleStat />,
  StockVal: <IconStockVal />,
  StaffKPI: <IconStaffKPI />,
};
