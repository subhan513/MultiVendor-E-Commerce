import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AiOutlineCheckCircle,
  AiOutlineCloseCircle,
  AiOutlineDelete,
  AiOutlineEye,
} from "react-icons/ai";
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
import { verificationState } from "../../../static/refurbished";

const AllSellers = () => {
  const dispatch = useDispatch();
  const { sellers, isLoading } = useSelector((state) => state.seller);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  // Id of the shop whose verification call is in flight, so only that row's
  // buttons show a busy state rather than the whole table locking up.
  const [verifyingId, setVerifyingId] = useState(null);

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

  // Granting or withdrawing the Verified Refurbisher badge. This is the
  // platform's half of the trust bargain: a grade only means something if the
  // seller behind it has been reviewed by a person.
  const setVerification = async (id, verificationStatus, shopName) => {
    if (verifyingId) return;
    setVerifyingId(id);
    try {
      const { data } = await axios.put(
        `${server}/shop/verify-seller/${id}`,
        { verificationStatus },
        { withCredentials: true },
      );
      toast.success(
        data?.message ||
          `${shopName || "Seller"} marked as ${verificationStatus}.`,
      );
      dispatch(getAllSellers());
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Could not update that seller's status."),
      );
    } finally {
      setVerifyingId(null);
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
    {
      field: "verificationStatus",
      headerName: "Refurbisher status",
      minWidth: 170,
      flex: 0.8,
      renderCell: (params) => {
        const state = verificationState(params.value);
        return (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${state.badgeClass}`}
            title={state.description}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${state.dotClass}`} />
            {state.short}
          </span>
        );
      },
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
      minWidth: 180,
      flex: 0.7,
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
          {params.row.verificationStatus !== "verified" && (
            <IconAction
              label={`Verify ${params.row.name || "shop"} as a refurbisher`}
              tone="success"
              disabled={verifyingId === params.id}
              onClick={() =>
                setVerification(params.id, "verified", params.row.name)
              }
            >
              <AiOutlineCheckCircle size={18} />
            </IconAction>
          )}
          {params.row.verificationStatus !== "rejected" && (
            <IconAction
              label={`Withdraw verification from ${params.row.name || "shop"}`}
              tone="danger"
              disabled={verifyingId === params.id}
              onClick={() =>
                setVerification(params.id, "rejected", params.row.name)
              }
            >
              <AiOutlineCloseCircle size={18} />
            </IconAction>
          )}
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
      verificationStatus: item?.verificationStatus || "pending",
    }))
    .filter((row) => row.id);

  const verifiedCount = rows.filter(
    (row) => row.verificationStatus === "verified",
  ).length;

  return (
    <>
      <DataTable
        title="All sellers"
        subtitle={`${rows.length} shop${rows.length === 1 ? "" : "s"} on the platform · ${verifiedCount} verified`}
        ariaLabel="Platform sellers"
        rows={rows}
        columns={columns}
        loading={isLoading && rows.length === 0}
        minWidth={1120}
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
