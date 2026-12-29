import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { AiOutlineDelete, AiOutlineGift } from "react-icons/ai";
import { toast } from "react-toastify";
import { getAllProductsShop } from "../../redux/actions/product";
import { server } from "../../server";
import { getApiErrorMessage } from "../../utils/apiError";
import { Badge, Button, EmptyState, Input, Modal, Select } from "../ui";
import {
  ConfirmDialog,
  DataTable,
  IconAction,
} from "./dashboardUi";
import { formatDate } from "./dashboardFormat";

const EMPTY_FORM = {
  name: "",
  value: "",
  MinAmount: "",
  MaxAmount: "",
  SelectedProducts: "",
};

const AllCoupons = () => {
  const dispatch = useDispatch();
  const { products } = useSelector((state) => state.product);
  const { seller } = useSelector((state) => state.seller);

  const [open, setOpen] = useState(false);
  const [coupons, setCoupons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const sellerId = seller?._id;
  const productList = Array.isArray(products) ? products : [];

  const loadCoupons = useCallback(async () => {
    if (!sellerId) return;
    setIsLoading(true);
    try {
      const { data } = await axios.get(
        `${server}/coupon/get-all-coupons/${sellerId}`,
        { withCredentials: true },
      );
      setCoupons(Array.isArray(data?.couponCodes) ? data.couponCodes : []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not load your coupons."));
      setCoupons([]);
    } finally {
      setIsLoading(false);
    }
  }, [sellerId]);

  useEffect(() => {
    if (!sellerId) return;
    dispatch(getAllProductsShop(sellerId));
  }, [dispatch, sellerId]);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Give the coupon a code name.";

    const value = Number(form.value);
    if (!form.value.toString().trim()) {
      next.value = "Enter a discount percentage.";
    } else if (!Number.isFinite(value) || value <= 0 || value > 100) {
      next.value = "Use a percentage between 1 and 100.";
    }

    const min = form.MinAmount === "" ? null : Number(form.MinAmount);
    const max = form.MaxAmount === "" ? null : Number(form.MaxAmount);
    if (min !== null && (!Number.isFinite(min) || min < 0)) {
      next.MinAmount = "Enter a valid amount.";
    }
    if (max !== null && (!Number.isFinite(max) || max < 0)) {
      next.MaxAmount = "Enter a valid amount.";
    }
    if (min !== null && max !== null && max < min) {
      next.MaxAmount = "Max amount must be higher than the min amount.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!validate()) return;
    if (!seller) {
      toast.error("Your seller session expired. Please sign in again.");
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(
        `${server}/coupon/create-coupon-code`,
        {
          name: form.name.trim(),
          value: Number(form.value),
          MinAmount: form.MinAmount === "" ? undefined : Number(form.MinAmount),
          MaxAmount: form.MaxAmount === "" ? undefined : Number(form.MaxAmount),
          SelectedProducts: form.SelectedProducts || undefined,
          shop: seller,
        },
        { withCredentials: true },
      );
      toast.success("Coupon code created.");
      setForm(EMPTY_FORM);
      setOpen(false);
      loadCoupons();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not create that coupon."));
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await axios.delete(`${server}/coupon/delete-coupon/${pendingDelete.id}`, {
        withCredentials: true,
      });
      toast.success("Coupon code deleted.");
      setPendingDelete(null);
      loadCoupons();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not delete that coupon."));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      field: "name",
      headerName: "Code",
      minWidth: 180,
      flex: 1.2,
      renderCell: (params) => (
        <span className="font-mono font-semibold text-ink-800 uppercase">
          {params.value}
        </span>
      ),
    },
    {
      field: "discount",
      headerName: "Discount",
      minWidth: 120,
      flex: 0.6,
      renderCell: (params) => <Badge tone="brand">{params.value}</Badge>,
    },
    { field: "range", headerName: "Order value", minWidth: 180, flex: 1 },
    { field: "product", headerName: "Applies to", minWidth: 170, flex: 1 },
    { field: "created", headerName: "Created", minWidth: 130, flex: 0.7 },
    {
      field: "actions",
      headerName: "",
      minWidth: 80,
      flex: 0.3,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <IconAction
          label={`Delete coupon ${params.row.name}`}
          tone="danger"
          onClick={() =>
            setPendingDelete({ id: params.id, name: params.row.name })
          }
        >
          <AiOutlineDelete size={18} />
        </IconAction>
      ),
    },
  ];

  const rows = coupons
    .map((item) => ({
      id: item?._id,
      name: item?.name || "—",
      discount: `${Number(item?.value) || 0}% off`,
      range:
        item?.MinAmount || item?.MaxAmount
          ? `$${Number(item?.MinAmount) || 0} – $${Number(item?.MaxAmount) || 0}`
          : "Any order",
      product: item?.SelectedProducts || "All products",
      created: formatDate(item?.createdAt),
    }))
    .filter((row) => row.id);

  return (
    <>
      <DataTable
        title="Discount codes"
        subtitle={`${rows.length} active code${rows.length === 1 ? "" : "s"}`}
        ariaLabel="Shop discount codes"
        toolbar={
          <Button size="sm" onClick={() => setOpen(true)}>
            Create a coupon
          </Button>
        }
        rows={rows}
        columns={columns}
        loading={isLoading && rows.length === 0}
        minWidth={900}
        emptyState={
          <EmptyState
            icon={<AiOutlineGift size={26} />}
            title="No discount codes yet"
            description="Create a coupon to give customers a percentage off at checkout."
            action={
              <Button onClick={() => setOpen(true)}>
                Create your first coupon
              </Button>
            }
          />
        }
      />

      <Modal
        open={open}
        onClose={() => (submitting ? null : setOpen(false))}
        title="Create coupon code"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Coupon code"
            required
            value={form.name}
            error={errors.name}
            placeholder="e.g. WELCOME10"
            onChange={(event) => setField("name", event.target.value)}
          />
          <Input
            label="Discount percentage"
            required
            type="number"
            min="1"
            max="100"
            value={form.value}
            error={errors.value}
            placeholder="10"
            hint="Percentage taken off the order total."
            onChange={(event) => setField("value", event.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Min order amount"
              type="number"
              min="0"
              value={form.MinAmount}
              error={errors.MinAmount}
              placeholder="0"
              onChange={(event) => setField("MinAmount", event.target.value)}
            />
            <Input
              label="Max order amount"
              type="number"
              min="0"
              value={form.MaxAmount}
              error={errors.MaxAmount}
              placeholder="0"
              onChange={(event) => setField("MaxAmount", event.target.value)}
            />
          </div>
          <Select
            label="Applies to product"
            value={form.SelectedProducts}
            onChange={(event) =>
              setField("SelectedProducts", event.target.value)
            }
          >
            <option value="">All products</option>
            {productList.map((item) => (
              <option key={item?._id} value={item?.name}>
                {item?.name}
              </option>
            ))}
          </Select>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => setOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create coupon
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this coupon?"
        description={`Customers will no longer be able to use "${pendingDelete?.name || "this code"}".`}
        confirmLabel="Delete coupon"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
};

export default AllCoupons;
