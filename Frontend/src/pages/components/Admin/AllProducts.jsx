import React, { useCallback, useEffect, useState } from "react";
import { AiOutlineEye } from "react-icons/ai";
import { BsHandbag } from "react-icons/bs";
import axios from "axios";
import { toast } from "react-toastify";
import { server } from "../../../server";
import { getApiErrorMessage } from "../../../utils/apiError";
import { Badge, Button, EmptyState } from "../../../components/ui";
import {
  DataTable,
  IconAction,
  Thumb,
} from "../../../components/Shop/dashboardUi";
import { formatCurrency } from "../../../components/Shop/dashboardFormat";

const AllProducts = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${server}/product/admin-all-products`, {
        withCredentials: true,
      });
      setData(Array.isArray(response.data?.products) ? response.data.products : []);
    } catch (error) {
      setData([]);
      toast.error(getApiErrorMessage(error, "Could not load the products."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const columns = [
    {
      field: "name",
      headerName: "Product",
      minWidth: 240,
      flex: 1.6,
      renderCell: (params) => (
        <div className="flex items-center gap-3 py-2 min-w-0">
          <Thumb src={params.row.image} alt={params.value} className="w-10 h-10" />
          <span className="truncate font-medium text-ink-800">
            {params.value || "Untitled product"}
          </span>
        </div>
      ),
    },
    {
      field: "price",
      headerName: "Price",
      minWidth: 110,
      flex: 0.6,
      align: "right",
      headerAlign: "right",
    },
    {
      field: "stock",
      headerName: "Stock",
      minWidth: 120,
      flex: 0.5,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Badge tone={params.value > 0 ? "success" : "danger"}>
          {params.value > 0 ? `${params.value} left` : "Out of stock"}
        </Badge>
      ),
    },
    {
      field: "sold",
      headerName: "Sold",
      minWidth: 90,
      flex: 0.4,
      align: "right",
      headerAlign: "right",
    },
    {
      field: "actions",
      headerName: "",
      minWidth: 80,
      flex: 0.3,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <IconAction label="Preview product" to={`/product/${params.id}`}>
          <AiOutlineEye size={18} />
        </IconAction>
      ),
    },
  ];

  const rows = data
    .map((item) => ({
      id: item?._id,
      name: item?.name,
      image: item?.images?.[0]?.url,
      price: formatCurrency(item?.discountPrice),
      stock: Number(item?.stock) || 0,
      sold: Number(item?.sold_out) || 0,
    }))
    .filter((row) => row.id);

  return (
    <DataTable
      title="All products"
      subtitle={`${rows.length} product${rows.length === 1 ? "" : "s"} across every shop`}
      ariaLabel="Platform products"
      toolbar={
        <Button variant="secondary" size="sm" onClick={loadProducts}>
          Refresh
        </Button>
      }
      rows={rows}
      columns={columns}
      loading={loading && rows.length === 0}
      minWidth={820}
      emptyState={
        <EmptyState
          icon={<BsHandbag size={26} />}
          title="No products yet"
          description="Products listed by sellers will be listed here."
        />
      }
    />
  );
};

export default AllProducts;
