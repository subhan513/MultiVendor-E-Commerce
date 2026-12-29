import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { AiOutlineArrowRight, AiOutlineMoneyCollect } from "react-icons/ai";
import { FiPackage, FiShoppingBag } from "react-icons/fi";
import { CiMoneyBill } from "react-icons/ci";
import { getAllSellerOrders } from "../../redux/actions/order";
import { getAllProductsShop } from "../../redux/actions/product";
import { Button, EmptyState } from "../ui";
import {
  DataTable,
  IconAction,
  StatCard,
  StatusBadge,
} from "./dashboardUi";
import { formatCurrency, formatDate } from "./dashboardFormat";

const DashboardHero = () => {
  const dispatch = useDispatch();
  const { ShopOrders, ShopLoading } = useSelector((state) => state.order);
  const { seller } = useSelector((state) => state.seller);
  const { products, isLoading } = useSelector((state) => state.product);

  const sellerId = seller?._id;

  // Every dashboard page loads its own data, so a direct visit or a refresh
  // shows real numbers instead of zeros.
  useEffect(() => {
    if (!sellerId) return;
    dispatch(getAllSellerOrders(sellerId));
    dispatch(getAllProductsShop(sellerId));
  }, [dispatch, sellerId]);

  const orders = useMemo(
    () => (Array.isArray(ShopOrders) ? ShopOrders : []),
    [ShopOrders],
  );
  const productList = Array.isArray(products) ? products : [];

  const deliveredCount = useMemo(
    () => orders.filter((item) => item?.status === "Delivered").length,
    [orders],
  );

  const transactions = Array.isArray(seller?.transections)
    ? seller.transections
    : [];
  const pendingWithdrawals = transactions.filter(
    (item) => String(item?.status || "").toLowerCase() !== "succeed",
  );
  const paidOut = transactions
    .filter((item) => String(item?.status || "").toLowerCase() === "succeed")
    .reduce((acc, item) => acc + (Number(item?.amount) || 0), 0);

  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 150,
      flex: 0.8,
      renderCell: (params) => (
        <span className="font-mono text-xs text-ink-500">
          #{String(params.value || "").slice(-8)}
        </span>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 150,
      flex: 0.8,
      renderCell: (params) => <StatusBadge status={params.value} />,
    },
    {
      field: "itemsQty",
      headerName: "Items",
      minWidth: 90,
      flex: 0.4,
      align: "right",
      headerAlign: "right",
    },
    {
      field: "total",
      headerName: "Total",
      minWidth: 120,
      flex: 0.6,
      align: "right",
      headerAlign: "right",
    },
    {
      field: "placedOn",
      headerName: "Placed on",
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: "actions",
      headerName: "",
      minWidth: 80,
      flex: 0.3,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <IconAction label="Open order" to={`/order/${params.id}`}>
          <AiOutlineArrowRight size={18} />
        </IconAction>
      ),
    },
  ];

  const rows = useMemo(
    () =>
      [...orders]
        .sort(
          (a, b) =>
            new Date(b?.createdAt || 0).getTime() -
            new Date(a?.createdAt || 0).getTime(),
        )
        .map((item) => ({
          id: item?._id,
          itemsQty: Array.isArray(item?.cart)
            ? item.cart.reduce((acc, line) => acc + (Number(line?.qty) || 0), 0)
            : 0,
          total: formatCurrency(item?.totalPrice),
          status: item?.status,
          placedOn: formatDate(item?.createdAt),
        }))
        .filter((row) => row.id),
    [orders],
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={<AiOutlineMoneyCollect size={22} />}
          label="Account balance"
          value={formatCurrency(seller?.availableBalance)}
          hint="After the 10% service charge"
          to="/dashboard-withdraw-money"
          linkLabel="Withdraw money"
          tone="success"
          loading={!seller}
        />
        <StatCard
          icon={<FiShoppingBag size={20} />}
          label="Total orders"
          value={orders.length}
          hint={`${deliveredCount} delivered`}
          to="/dashboard-orders"
          linkLabel="View orders"
          loading={ShopLoading}
        />
        <StatCard
          icon={<FiPackage size={20} />}
          label="Total products"
          value={productList.length}
          hint="Live in your catalogue"
          to="/dashboard-products"
          linkLabel="View products"
          tone="brand"
          loading={isLoading}
        />
        <StatCard
          icon={<CiMoneyBill size={22} />}
          label="Pending withdrawals"
          value={pendingWithdrawals.length}
          hint={`${formatCurrency(paidOut)} paid out so far`}
          to="/dashboard-withdraw-money"
          linkLabel="Manage payouts"
          tone="warning"
          loading={!seller}
        />
      </div>

      <DataTable
        title="Recent orders"
        subtitle="Newest first"
        ariaLabel="Recent shop orders"
        toolbar={
          <Button to="/dashboard-orders" variant="secondary" size="sm">
            All orders
          </Button>
        }
        rows={rows}
        columns={columns}
        loading={ShopLoading && rows.length === 0}
        height={480}
        emptyState={
          <EmptyState
            icon={<FiShoppingBag size={26} />}
            title="No orders yet"
            description="Once a customer buys from your shop, their order shows up here."
            action={
              <Button to="/dashboard-create-product">Add a product</Button>
            }
          />
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          {
            to: "/dashboard-create-product",
            title: "Create a product",
            body: "Add photos, pricing and stock in one go.",
          },
          {
            to: "/dashboard-create-event",
            title: "Launch an event",
            body: "Run a time-boxed promotion on any product.",
          },
          {
            to: "/dashboard-coupons",
            title: "Issue a discount code",
            body: "Reward repeat customers with a coupon.",
          },
        ].map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="bg-white rounded-2xl border border-ink-200/70 shadow-card p-5 transition hover:shadow-lift hover:-translate-y-0.5"
          >
            <h3 className="font-semibold text-ink-900">{card.title}</h3>
            <p className="text-sm text-ink-500 mt-1">{card.body}</p>
            <span className="inline-block mt-3 text-[13px] font-semibold text-brand-600">
              Get started &rarr;
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DashboardHero;
