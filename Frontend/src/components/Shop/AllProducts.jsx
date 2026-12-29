import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AiOutlineDelete, AiOutlineEye } from "react-icons/ai";
import { FiPackage } from "react-icons/fi";
import { toast } from "react-toastify";
import {
  deleteProduct,
  getAllProductsShop,
} from "../../redux/actions/product";
import { getApiErrorMessage } from "../../utils/apiError";
import {
  conditionGrade,
  listingTypeMeta,
  warrantyLabel,
} from "../../static/refurbished";
import { Badge, Button, EmptyState, cx } from "../ui";
import {
  ConfirmDialog,
  DataTable,
  IconAction,
  Thumb,
} from "./dashboardUi";
import { formatCurrency } from "./dashboardFormat";

const AllProducts = () => {
  const dispatch = useDispatch();
  const { products, isLoading } = useSelector((state) => state.product);
  const { seller } = useSelector((state) => state.seller);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const sellerId = seller?._id;

  useEffect(() => {
    if (!sellerId) return;
    dispatch(getAllProductsShop(sellerId));
  }, [dispatch, sellerId]);

  const productList = useMemo(
    () => (Array.isArray(products) ? products : []),
    [products],
  );

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await dispatch(deleteProduct(pendingDelete.id));
      toast.success("Product deleted.");
      if (sellerId) dispatch(getAllProductsShop(sellerId));
      setPendingDelete(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not delete that product."));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      field: "name",
      headerName: "Product",
      minWidth: 240,
      flex: 1.6,
      renderCell: (params) => (
        <div className="flex items-center gap-3 py-2">
          <Thumb
            src={params.row.image}
            alt={params.value}
            className="w-10 h-10"
          />
          <span className="truncate font-medium text-ink-800">
            {params.value || "Untitled product"}
          </span>
        </div>
      ),
    },
    {
      field: "condition",
      headerName: "Condition",
      minWidth: 170,
      flex: 0.9,
      renderCell: (params) => {
        // Listings created before grading existed carry no `condition` — they
        // must read as ungraded rather than crash or imply a grade.
        const grade = conditionGrade(params.value);
        // A new listing has no grade by design, not by omission, so it reads
        // as "Brand new". "Not graded" is kept for a refurbished listing that
        // genuinely never got one.
        const newStock = params.row.listingType !== "refurbished";
        const pill = cx(
          "inline-flex w-fit items-center gap-1 px-2 py-0.5 rounded-full",
          "text-[11px] font-semibold ring-1 ring-inset",
        );
        return (
          <div className="flex flex-col justify-center gap-0.5 py-2 leading-tight">
            {grade ? (
              <span className={cx(pill, grade.badgeClass)}>
                {`${grade.label} (${grade.short})`}
              </span>
            ) : newStock ? (
              <span className={cx(pill, listingTypeMeta("new").badgeClass)}>
                Brand new
              </span>
            ) : (
              <span className="text-xs font-medium text-ink-400">
                Not graded
              </span>
            )}
            <span className="text-[11px] text-ink-500">
              {warrantyLabel(params.row.warrantyMonths)}
            </span>
          </div>
        );
      },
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
      minWidth: 110,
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
      headerName: "Actions",
      minWidth: 120,
      flex: 0.5,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <div className="flex items-center gap-1">
          <IconAction label="Preview product" to={`/product/${params.id}`}>
            <AiOutlineEye size={18} />
          </IconAction>
          <IconAction
            label={`Delete ${params.row.name || "product"}`}
            tone="danger"
            onClick={() =>
              setPendingDelete({ id: params.id, name: params.row.name })
            }
          >
            <AiOutlineDelete size={18} />
          </IconAction>
        </div>
      ),
    },
  ];

  const rows = productList
    .map((item) => ({
      id: item?._id,
      name: item?.name,
      image: item?.images?.[0]?.url,
      condition: item?.condition || "",
      listingType: item?.listingType || "new",
      warrantyMonths: item?.warrantyMonths,
      price: formatCurrency(item?.discountPrice),
      stock: Number(item?.stock) || 0,
      sold: Number(item?.sold_out) || 0,
    }))
    .filter((row) => row.id);

  return (
    <>
      <DataTable
        title="All products"
        subtitle={`${rows.length} product${rows.length === 1 ? "" : "s"} in your catalogue`}
        ariaLabel="Shop products"
        toolbar={
          <Button to="/dashboard-create-product" size="sm">
            Create product
          </Button>
        }
        rows={rows}
        columns={columns}
        loading={isLoading && rows.length === 0}
        minWidth={990}
        emptyState={
          <EmptyState
            icon={<FiPackage size={26} />}
            title="No products yet"
            description="Create your first product and it will appear here right away."
            action={
              <Button to="/dashboard-create-product">
                Create your first product
              </Button>
            }
          />
        }
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this product?"
        description={`"${pendingDelete?.name || "This product"}" will be removed from your shop permanently. This cannot be undone.`}
        confirmLabel="Delete product"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
};

export default AllProducts;
