import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AiOutlineDelete, AiOutlineEye } from "react-icons/ai";
import { BsShop } from "react-icons/bs";
import axios from "axios";
import { toast } from "react-toastify";
import { server } from "../../../server";
import { getAllSellers } from "../../../redux/actions/sellers";
import { getApiErrorMessage } from "../../../utils/apiError";
import { EmptyState } from "../../../components/ui";
import {
  Avatar,
  ConfirmDialog,
  DataTable,
  IconAction,
} from "../../../components/Shop/dashboardUi";
import { formatCurrency, formatDate } from "../../../components/Shop/dashboardFormat";

const AllSellers = () => {
  const dispatch = useDispatch();
  const { sellers, isLoading } = useSelector((state) => state.seller);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    dispatch(getAllSellers());
  }, [dispatch]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const { data } = await axios.delete(
        `${server}/shop/delete-seller/${pendingDelete.id}`,
        { withCredentials: true },
      );
      // This endpoint answers `{ success: true }` with no message, which used
      // to render an empty toast — hence "nothing happens" reports.
      toast.success(data?.message || "Seller deleted.");
      setPendingDelete(null);
      dispatch(getAllSellers());
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not delete that seller."));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      field: "name",
      headerName: "Shop",
      minWidth: 220,
      flex: 1.3,
      renderCell: (params) => (
        <div className="flex items-center gap-3 py-2 min-w-0">
          <Avatar src={params.row.avatar} name={params.value} size={36} />
          <div className="min-w-0">
            <p className="font-medium text-ink-800 truncate">
              {params.value || "Unnamed shop"}
            </p>
            <p className="text-xs text-ink-500 truncate">{params.row.email}</p>
          </div>
        </div>
      ),
    },
    { field: "address", headerName: "Address", minWidth: 180, flex: 1 },
    {
      field: "balance",
      headerName: "Balance",
      minWidth: 120,
      flex: 0.6,
      align: "right",
      headerAlign: "right",
    },
    { field: "joinedAt", headerName: "Joined", minWidth: 130, flex: 0.6 },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 120,
      flex: 0.5,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <div className="flex items-center gap-1">
          <IconAction
            label={`Preview ${params.row.name || "shop"}`}
            to={`/shop/preview/${params.id}`}
          >
            <AiOutlineEye size={18} />
          </IconAction>
          <IconAction
            label={`Delete ${params.row.name || "shop"}`}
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

  const rows = (Array.isArray(sellers) ? sellers : [])
    .map((item) => ({
      id: item?._id,
      name: item?.name,
      email: item?.email || "—",
      avatar: item?.avatar?.url,
      address: item?.address || "—",
      balance: formatCurrency(item?.availableBalance),
      joinedAt: formatDate(item?.createdAt),
    }))
    .filter((row) => row.id);

  return (
    <>
      <DataTable
        title="All sellers"
        subtitle={`${rows.length} shop${rows.length === 1 ? "" : "s"} on the platform`}
        ariaLabel="Platform sellers"
        rows={rows}
        columns={columns}
        loading={isLoading && rows.length === 0}
        minWidth={900}
        emptyState={
          <EmptyState
            icon={<BsShop size={26} />}
            title="No sellers yet"
            description="Shops appear here once sellers register and activate their account."
          />
        }
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this seller?"
        description={`"${pendingDelete?.name || "This shop"}" and its access will be removed. This cannot be undone.`}
        confirmLabel="Delete seller"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
};

export default AllSellers;
