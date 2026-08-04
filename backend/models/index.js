import Item from "./item.js";
import Product from "./product.js";
import MainProduct from "./main_product.js";
import ProductStock from "./product_stock.js";
import StockReport from "./stock_report.js";
import SellerRequest from "./seller_request.js";
import Division from "./division.js";
import District from "./district.js";
import Upazilla from "./upazilla.js";
import Union from "./union.js";
import User from "./user.js";
import Seller from "./seller.js";
import Brand from "./brand.js";
import BrandTranslation from "./brand_translation.js";
import Order from "./order.js";
import OrderDetail from "./order_detail.js";
import Shop from "./shop.js";
import Address from "./address.js";
import ReviewReply from "./review_reply.js";
import Category from "./category.js";
import CategoryTranslation from "./category_translation.js";
import ProductTranslation from "./product_translation.js";
import FlashDeal from "./flash_deal.js";
import FlashDealProduct from "./flash_deal_product.js";
import Review from "./review.js";
import BankDetail from "./bank_detail.js";
import SellerPackage from "./seller_package.js";
import AreaValue from "./area_value.js";
import Area from "./area.js";
import Coupon from "./coupon.js";
import Page from "./page.js";
import PageTranslation from "./page_translation.js";
import Blog from "./blog.js";
import Wishlist from "./wishlist.js";
import Ticket from "./ticket.js";
import TicketReply from "./ticket_reply.js";
import SellerPackagePayment from "./seller_package_payment.js";
import EmailTemplate from "./email_template.js";
import PaymentMethod from "./PaymentMethod.js";
import SellerWithdrawRequest from './SellerWithdrawRequest.js';
import Setting from './setting.js';
import Payment from './Payment.js';
import Country from './Country.js';
import State from './State.js';
import City from './City.js';
import Color from './color.js';
import SellerPackagePaymentHistory from './SellerPackagePaymentHistory.js';
import CouponUsage from './coupon_usage.js';
import Warehouse from "./warehouse.js";
import Rider from "./riders.js";
import RiderAssign from "./rider_assign.js";
import RiderRating from './rider_rating.js';
import AssignDeliveryRider from './assign_delivery_rider.js';
import Role from "./role.js";
import Permission from "./permission.js";
import RolePermission from "./role_permission.js";

const models = {
  Item,
  Product,
  MainProduct,
  ProductStock,
  StockReport,
  SellerRequest,
  Division,
  District,
  Upazilla,
  Union,
  User,
  Seller,
  Brand,
  BrandTranslation,
  Order,
  OrderDetail,
  Shop,
  Address,
  ReviewReply,
  Category,
  CategoryTranslation,
  ProductTranslation,
  FlashDealProduct,
  FlashDeal,
  Review,
  BankDetail,
  SellerPackage,
  AreaValue,
  Area,
  Coupon,
  Blog,
  Page,
  PageTranslation,
  Wishlist,
  TicketReply,
  Ticket,
  SellerPackagePayment,
  EmailTemplate,
  PaymentMethod,
  Setting,
  SellerWithdrawRequest,
  Payment,
  Country,
  State,
  City,
  SellerPackagePaymentHistory,
  CouponUsage,
  Color,
  Warehouse,
  Rider,
  RiderAssign,
  RiderRating,
  AssignDeliveryRider,
  Role,
  Permission,
  RolePermission
};

// Run associations if defined
Object.values(models).forEach((model) => {
  if (typeof model.associate === "function") {
    model.associate(models);
  }
});

export default models;
