import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { BsPencil } from "react-icons/bs";
import { CiMoneyBill } from "react-icons/ci";
import { toast } from "react-toastify";
import { server } from "../../../server";
import { getApiErrorMessage } from "../../../utils/apiError";
import { Button, EmptyState, Modal, Select } from "../../../components/ui";
import {
  DataTable,
  IconAction,
  StatCard,
  StatusBadge,
} from "../../../components/Shop/dashboardUi";
import { formatCurrency, formatDate } from "../../../components/Shop/dashboardFormat";

const PENDING = "Processing";
const APPROVED = "succeed";

const AllWithdraw = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [withdrawStatus, setWithdrawStatus] = useState(APPROVED);
  const [submitting, setSubmitting] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${server}/withdraw/get-all-withdraw-request`,
        { withCredentials: true },
      );
      setData(Array.isArray(response.data?.withdraws) ? response.data.withdraws : []);
    } catch (error) {
      setData([]);
      toast.error(
        getApiErrorMessage(error, "Could not load the withdrawal requests."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleSubmit = async () => {
    if (!selected || submitting) return;

    setSubmitting(true);
    try {
      await axios.put(
        `${server}/withdraw/update-withdraw-request/${selected.id}`,
        { sellerId: selected.shopId },
        { withCredentials: true },
      );
      toast.success(
        `Withdrawal of ${selected.amount} for ${selected.name} marked as ${APPROVED}.`,
      );
      setSelected(null);
      // The API answers with the single updated request, not the list — so
      // refetch rather than overwriting the table with `undefined`.
      loadRequests();
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Could not update that withdrawal request."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      field: "id",
      headerName: "Request",
      minWidth: 140,
      flex: 0.7,
      renderCell: (params) => (
        <span className="font-mono text-xs text-ink-500">
          #{String(params.value || "").slice(-8)}
        </span>
      ),
    },
    { field: "name", headerName: "Shop", minWidth: 170, flex: 1 },
    {
      field: "amount",
      headerName: "Amount",
      minWidth: 120,
      flex: 0.6,
      align: "right",
      headerAlign: "right",
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 140,
      flex: 0.7,
      renderCell: (params) => <StatusBadge status={params.value} />,
    },
    { field: "createdAt", headerName: "Requested", minWidth: 140, flex: 0.7 },
    {
      field: "actions",
      headerName: "Update",
      minWidth: 100,
      flex: 0.4,
      sortable: false,
      filterable: false,
      renderCell: (params) =>
        params.row.status === PENDING ? (
          <IconAction
            label={`Approve withdrawal for ${params.row.name}`}
            onClick={() => {
              setWithdrawStatus(APPROVED);
              setSelected(params.row);
            }}
          >
            <BsPencil size={16} />
          </IconAction>
        ) : (
          <span className="text-xs text-ink-400">Done</span>
        ),
    },
  ];

  const rows = data
    .map((item) => ({
      id: item?._id,
      shopId: item?.seller?._id || "",
      name: item?.seller?.name || "Unknown shop",
      amount: formatCurrency(item?.amount),
      status: item?.status || PENDING,
      createdAt: formatDate(item?.createdAt),
    }))
    .filter((row) => row.id);

  const pendingCount = rows.filter((row) => row.status === PENDING).length;
  const pendingTotal = data
    .filter((item) => (item?.status || PENDING) === PENDING)
    .reduce((acc, item) => acc + (Number(item?.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          icon={<CiMoneyBill size={22} />}
          label="Pending requests"
          value={pendingCount}
          hint={`${formatCurrency(pendingTotal)} awaiting approval`}
          tone="warning"
          loading={loading}
        />
        <StatCard
          icon={<CiMoneyBill size={22} />}
          label="Total requests"
          value={rows.length}
          hint="All time"
          tone="brand"
          loading={loading}
        />
      </div>

      <DataTable
        title="Withdrawal requests"
        subtitle="Approve a request to release funds to the seller's bank"
        ariaLabel="Seller withdrawal requests"
        toolbar={
          <Button variant="secondary" size="sm" onClick={loadRequests}>
            Refresh
          </Button>
        }
        rows={rows}
        columns={columns}
        loading={loading && rows.length === 0}
        minWidth={880}
        emptyState={
          <EmptyState
            icon={<CiMoneyBill size={26} />}
            title="No withdrawal requests"
            description="When a seller requests a payout it will appear here for approval."
          />
        }
      />

      <Modal
        open={Boolean(selected)}
        onClose={() => (submitting ? null : setSelected(null))}
        title="Update withdrawal status"
      >
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">Shop</dt>
            <dd className="font-medium text-ink-800">{selected?.name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">Amount</dt>
            <dd className="font-medium text-ink-800">{selected?.amount}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">Current status</dt>
            <dd>
              <StatusBadge status={selected?.status} />
            </dd>
          </div>
        </dl>

        <div className="mt-5">
          <Select
            label="New status"
            value={withdrawStatus}
            onChange={(event) => setWithdrawStatus(event.target.value)}
          >
            <option value={APPROVED}>Succeed — release the payout</option>
          </Select>
          <p className="mt-2 text-xs text-ink-500">
            The seller is emailed automatically and the payout is recorded in
            their transaction history.
          </p>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => setSelected(null)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={submitting}>
            Update status
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default AllWithdraw;
