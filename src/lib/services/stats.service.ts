import { connectToDatabase } from "@/lib/mongodb";
import { getRevenueRanges } from "@/lib/date-ranges";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";
import { RevenueEntryModel } from "@/models/RevenueEntry";
import { UserModel } from "@/models/User";

async function revenueBetween(start: Date, end: Date) {
  const [result] = await RevenueEntryModel.aggregate([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return result?.total ?? 0;
}

export async function getAdminStats() {
  await connectToDatabase();
  const ranges = getRevenueRanges();
  const [
    totalOrders,
    pendingOrders,
    inProgressOrders,
    deliveredOrders,
    cancelledOrders,
    returnRequests,
    today,
    yesterday,
    thisWeek,
    lastWeek,
    totalProducts,
    totalCustomers,
    recentOrders,
    lowStock,
  ] = await Promise.all([
    OrderModel.countDocuments(),
    OrderModel.countDocuments({ status: "PENDING" }),
    OrderModel.countDocuments({ status: { $in: ["CONFIRMED", "SHIPPED"] } }),
    OrderModel.countDocuments({ status: "DELIVERED" }),
    OrderModel.countDocuments({ status: { $in: ["CANCELLED", "REJECTED"] } }),
    OrderModel.countDocuments({ status: "RETURN_REQUESTED" }),
    revenueBetween(ranges.today.start, ranges.today.end),
    revenueBetween(ranges.yesterday.start, ranges.yesterday.end),
    revenueBetween(ranges.thisWeek.start, ranges.thisWeek.end),
    revenueBetween(ranges.lastWeek.start, ranges.lastWeek.end),
    ProductModel.countDocuments({ isActive: true }),
    UserModel.countDocuments({ role: "USER" }),
    OrderModel.find().sort({ createdAt: -1 }).limit(8).populate("user", "name email").lean(),
    ProductModel.find({ isActive: true, stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8).lean(),
  ]);
  return {
    orders: { totalOrders, pendingOrders, inProgressOrders, deliveredOrders, cancelledOrders, returnRequests },
    revenue: { today, yesterday, thisWeek, lastWeek },
    totalProducts,
    totalCustomers,
    recentOrders,
    lowStock,
  };
}
