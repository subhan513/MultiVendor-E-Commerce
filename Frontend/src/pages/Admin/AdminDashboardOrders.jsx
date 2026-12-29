import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiShoppingBag } from "react-icons/fi";
import AdminLayout from "../components/Admin/Layout/AdminLayout.jsx";
import { getAllOrdersOfAdmin } from "../../redux/actions/order";
import { EmptyState } from "../../components/ui";
import {
  DataTable,
  StatusBadge,
} from "../../components/Shop/dashboardUi";
import { formatCurrency, formatDate } from "../../components/Shop/dashboardFormat";

const AdminDashboardOrders = () => {
  const dispatch = useDispatch();
  const { adminOrders, adminOrderLoading } = useSelector(
    (state) => state.order,
  );

  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
  }, [dispatch]);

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
      field: "customer",
      headerName: "Customer",
      minWidth: 170,
      flex: 1,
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
      minWidth: 140,
      flex: 0.7,
    },
  ];

  const rows = useMemo(() => {
    const orders = Array.isArray(adminOrders) ? adminOrders : [];
    return orders
      .map((item) => ({
        id: item?._id,
        customer: item?.user?.name || "Guest",
        itemsQty: Array.isArray(item?.cart)
          ? item.cart.reduce((acc, line) => acc + (Number(line?.qty) || 0), 0)
          : 0,
        total: formatCurrency(item?.totalPrice),
        status: item?.status,
        createdAt: formatDate(item?.createdAt),
      }))
      .filter((row) => row.id);
  }, [adminOrders]);

  return (
    <AdminLayout
      active={2}
      title="Orders"
      subtitle="Every order placed across the marketplace."
    >
      <DataTable
        title="All orders"
        subtitle={`${rows.length} order${rows.length === 1 ? "" : "s"} in total`}
        ariaLabel="Marketplace orders"
        rows={rows}
        columns={columns}
        loading={adminOrderLoading && rows.length === 0}
        minWidth={900}
        emptyState={
          <EmptyState
            icon={<FiShoppingBag size={26} />}
            title="No orders yet"
            description="Once customers start buying, their orders appear here."
          />
        }
      />
    </AdminLayout>
  );
};

export default AdminDashboardOrders;
