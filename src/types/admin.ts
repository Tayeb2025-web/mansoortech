import type { Product } from "@/lib/products";

export type Role =
  | "admin"
  | "manager"
  | "inventory"
  | "accountant"
  | "support"
  | "content"
  | "analyst";
export type Session = { name: string; role: Role; expires: number };
export type AdminProduct = Product & {
  sku: string;
  status: "published" | "draft" | "archived";
  cost: number;
  stock: number;
  minStock: number;
  gallery: string[];
  warrantyId: string;
  modelId?: string;
  availableCount?: number;
  updatedAt: string;
};
export type Device = {
  id: string;
  productId: string;
  serial: string;
  status: "testing" | "ready" | "repair" | "reserved" | "sold" | "damaged";
  grade: string;
  battery: number;
  cycles: number;
  warehouse: string;
  checks: string;
  notes: string;
  cost: number;
  orderId: string;
  updatedAt: string;
};
export type OrderStatus =
  | "new"
  | "confirmed"
  | "preparing"
  | "ready"
  | "shipped"
  | "delivered"
  | "completed"
  | "cancelled";
export type OrderItem = {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  cost: number;
  condition: string;
  specs: string;
  image: string;
  deviceIds: string[];
  serials?: string[];
  costTotal?: number;
  warranty: string;
};
export type Order = {
  id: string;
  customerId: string;
  name: string;
  phone: string;
  city: string;
  address: string;
  method: "cash" | "hesabpay";
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  status: OrderStatus;
  notes: string;
  createdAt: string;
  history: { status: string; at: string; actor: string }[];
  key: string;
  requestHash?: string;
};
export type Payment = {
  id: string;
  orderId: string;
  amount: number;
  method: string;
  status: "pending" | "success" | "failed";
  reference: string;
  createdAt: string;
};
export type Refund = {
  id: string;
  orderId: string;
  paymentId: string;
  returnId: string;
  amount: number;
  reason: string;
  createdAt: string;
};
export type Invoice = {
  id: string;
  orderId: string;
  order: Order;
  storeName: string;
  contact: string;
  createdAt: string;
};
export type EntityValue = string | number | boolean;
export type Entity = {
  id: string;
  updatedAt: string;
  [key: string]: EntityValue;
};
export type Movement = {
  id: string;
  productId: string;
  type: string;
  quantity: number;
  reference: string;
  actor: string;
  notes: string;
  at: string;
};
export type Audit = {
  id: string;
  actor: string;
  role: string;
  action: string;
  module: string;
  record: string;
  before: string;
  after: string;
  at: string;
};
export type Settings = {
  storeName: string;
  tagline: string;
  contact: string;
  address: string;
  timezone: "Asia/Kabul";
  currency: "AFN";
  shipping: number;
  lowStock: number;
  reservationHours: number;
  darkMode: boolean;
  numerals: "fa" | "en";
};
export type Database = {
  version: number;
  revision: number;
  products: AdminProduct[];
  devices: Device[];
  orders: Order[];
  payments: Payment[];
  refunds: Refund[];
  invoices: Invoice[];
  entities: Record<string, Entity[]>;
  movements: Movement[];
  audit: Audit[];
  settings: Settings;
};
export type AdminState = Database & { session: Session };
export type Command = {
  action: string;
  module?: string;
  id?: string;
  data?: Record<string, unknown>;
  key?: string;
};
