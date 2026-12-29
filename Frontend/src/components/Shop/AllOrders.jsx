import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AiOutlineArrowRight } from "react-icons/ai";
import { FiShoppingBag } from "react-icons/fi";
import { getAllSellerOrders } from "../../redux/actions/order";
import { Button, EmptyState } from "../ui";
import {
  DataTable,
  IconAction,
  StatusBadge,
} from "./dashboardUi";
import { formatCurrency, formatDate } from "./dashboardFormat";

const AllOrders = () => {
  const dispatch = useDispatch();
  const { ShopOrders, ShopLoading } = useSelector((state) => state.order);
  const { seller } = useSelector((state) => state.seller);

  const sellerId = seller?._id;

  useEffect(() => {
    if (!sellerId) return;
    dispatch(getAllSellerOrders(sellerId));
  }, [dispatch, sellerId]);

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
      field: "customer",
      headerName: "Customer",
      minWidth: 160,
      flex: 0.9,
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 160,
      flex: 0.9,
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
        <IconAction label="Open order details" to={`/order/${params.id}`}>
          <AiOutlineArrowRight size={18} />
        </IconAction>
      ),
    },
  ];

  const rows = useMemo(() => {
    const orders = Array.isArray(ShopOrders) ? ShopOrders : [];
    return orders
      .map((item) => ({
        id: item?._id,
        customer: item?.user?.name || "Guest",
        itemsQty: Array.isArray(item?.cart)
          ? item.cart.reduce((acc, line) => acc + (Number(line?.qty) || 0), 0)
          : 0,
        total: formatCurrency(item?.totalPrice),
        status: item?.status,
        placedOn: formatDate(item?.createdAt),
      }))
      .filter((row) => row.id);
  }, [ShopOrders]);

  return (
    <DataTable
      title="All orders"
      subtitle={`${rows.length} order${rows.length === 1 ? "" : "s"} received`}
      ariaLabel="Shop orders"
      rows={rows}
      columns={columns}
      loading={ShopLoading && rows.length === 0}
      minWidth={900}
      emptyState={
        <EmptyState
          icon={<FiShoppingBag size={26} />}
          title="No orders yet"
          description="Orders placed in your shop will show up here with their status and totals."
          action={<Button to="/dashboard-products">Review your products</Button>}
        />
      }
    />
  );
};

export default AllOrders;
