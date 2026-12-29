import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AiOutlineMoneyCollect } from "react-icons/ai";
import { FiShoppingBag } from "react-icons/fi";
import { HiOutlineUserGroup } from "react-icons/hi";
import { BsShop } from "react-icons/bs";
import { getAllOrdersOfAdmin } from "../../../redux/actions/order";
import { getAllSellers } from "../../../redux/actions/sellers";
import { getAllUsers } from "../../../redux/actions/user";
import { Button, EmptyState } from "../../../components/ui";
import {
  DataTable,
  StatCard,
  StatusBadge,
} from "../../../components/Shop/dashboardUi";
import { formatCurrency, formatDate } from "../../../components/Shop/dashboardFormat";

const PLATFORM_FEE = 0.1;

const AdminDashboardMain = () => {
  const dispatch = useDispatch();
  const { adminOrders, adminOrderLoading } = useSelector(
    (state) => state.order,
  );
  const { sellers, isLoading: sellersLoading } = useSelector(
    (state) => state.seller,
  );
  const { users, usersLoading } = useSelector((state) => state.user);

  // The overview used to dispatch `getAllSellerOrders()` with no shop id,
  // which 404s; it needs the admin endpoints plus sellers and users.
  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
    dispatch(getAllSellers());
    dispatch(getAllUsers());
  }, [dispatch]);

  const orders = Array.isArray(adminOrders) ? adminOrders : [];
  const sellerList = Array.isArray(sellers) ? sellers : [];
  const userList = Array.isArray(users) ? users : [];

  const adminEarning = orders.reduce(
    (acc, item) => acc + (Number(item?.totalPrice) || 0) * PLATFORM_FEE,
    0,
  );
  const grossVolume = orders.reduce(
    (acc, item) => acc + (Number(item?.totalPrice) || 0),
    0,
  );

  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 140,
      flex: 0.7,
      renderCell: (params) => (
        <span className="font-mono text-xs text-ink-500">
          #{String(params.value || "").slice(-8)}
        </span>
      ),
    },
    {
      field: "shop",
      headerName: "Shop",
      minWidth: 150,
      flex: 0.9,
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
      field: "createdAt",
      headerName: "Order date",
      minWidth: 130,
      flex: 0.7,
    },
  ];

  const rows = [...orders]
    .sort(
          (a, b) =>
          new Date(b?.createdAt || 0).getTime() -
        new Date(a?.createdAt || 0).getTime(),
    )
    .map((item) => ({
      id: item?._id,
      shop: item?.cart?.[0]?.shopId
        ? String(item.cart[0].shopId).slice(-6)
        : "—",
      itemsQty: Array.isArray(item?.cart)
        ? item.cart.reduce((acc, line) => acc + (Number(line?.qty) || 0), 0)
        : 0,
      total: formatCurrency(item?.totalPrice),
      status: item?.status,
      createdAt: formatDate(item?.createdAt),
    }))
    .filter((row) => row.id);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={<AiOutlineMoneyCollect size={22} />}
          label="Platform earnings"
          value={formatCurrency(adminEarning)}
          hint={`10% of ${formatCurrency(grossVolume)} gross volume`}
          tone="success"
          loading={adminOrderLoading}
        />
        <StatCard
          icon={<FiShoppingBag size={20} />}
          label="All orders"
          value={orders.length}
          hint="Across every shop"
          to="/admin-orders"
          linkLabel="View orders"
          loading={adminOrderLoading}
        />
        <StatCard
          icon={<BsShop size={20} />}
          label="All sellers"
          value={sellerList.length}
          hint="Registered shops"
          to="/admin-sellers"
          linkLabel="View sellers"
          tone="brand"
          loading={sellersLoading}
        />
        <StatCard
          icon={<HiOutlineUserGroup size={20} />}
          label="All users"
          value={userList.length}
          hint="Customer accounts"
          to="/admin-users"
          linkLabel="View users"
          tone="warning"
          loading={usersLoading}
        />
      </div>

      <DataTable
        title="Latest orders"
        subtitle="Newest first, across the whole marketplace"
        ariaLabel="Latest marketplace orders"
        toolbar={
          <Button to="/admin-orders" variant="secondary" size="sm">
            All orders
          </Button>
        }
        rows={rows}
        columns={columns}
        loading={adminOrderLoading && rows.length === 0}
        minWidth={880}
        emptyState={
          <EmptyState
            icon={<FiShoppingBag size={26} />}
            title="No orders yet"
            description="Orders placed in any shop on the platform will be listed here."
          />
        }
      />
    </div>
  );
};

export default AdminDashboardMain;
