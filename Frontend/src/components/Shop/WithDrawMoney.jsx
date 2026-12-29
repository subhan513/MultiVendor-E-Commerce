import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { AiOutlineDelete, AiOutlineMoneyCollect } from "react-icons/ai";
import { CiMoneyBill } from "react-icons/ci";
import { toast } from "react-toastify";
import { server } from "../../server";
import { loadSeller } from "../../redux/actions/user";
import { getAllSellerOrders } from "../../redux/actions/order";
import { getApiErrorMessage } from "../../utils/apiError";
import { Button, Card, EmptyState, Input, Modal } from "../ui";
import {
  ConfirmDialog,
  DataTable,
  StatCard,
  StatusBadge,
} from "./dashboardUi";
import { formatCurrency, formatDate } from "./dashboardFormat";

const MIN_WITHDRAW = 50;

const EMPTY_BANK = {
  bankName: "",
  bankCountry: "",
  bankSwiftCode: "",
  bankAccountNumber: "",
  bankHolderName: "",
  bankAddress: "",
};

const maskAccount = (value) => {
  const digits = String(value ?? "");
  if (digits.length <= 3) return digits || "—";
  return `${"•".repeat(Math.max(0, digits.length - 3))}${digits.slice(-3)}`;
};

const WithDrawMoney = () => {
  const dispatch = useDispatch();
  const { seller, loading } = useSelector((state) => state.seller);

  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [methodOpen, setMethodOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [savingMethod, setSavingMethod] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [amountError, setAmountError] = useState("");
  const [bankInfo, setBankInfo] = useState(EMPTY_BANK);
  const [bankErrors, setBankErrors] = useState({});

  const sellerId = seller?._id;
  const availableBalance = Number(seller?.availableBalance) || 0;
  const withdrawMethod = seller?.withDrawMethod || null;

  useEffect(() => {
    if (!sellerId) return;
    dispatch(getAllSellerOrders(sellerId));
  }, [dispatch, sellerId]);

  const transactions = useMemo(
    () => (Array.isArray(seller?.transections) ? seller.transections : []),
    [seller],
  );

  const setBankField = (key, value) => {
    setBankInfo((prev) => ({ ...prev, [key]: value }));
    setBankErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateBank = () => {
    const next = {};
    if (!bankInfo.bankName.trim()) next.bankName = "Bank name is required.";
    if (!bankInfo.bankCountry.trim()) next.bankCountry = "Country is required.";
    if (!bankInfo.bankHolderName.trim()) {
      next.bankHolderName = "Account holder name is required.";
    }
    if (!bankInfo.bankAddress.trim()) next.bankAddress = "Address is required.";

    const swift = bankInfo.bankSwiftCode.trim();
    if (!swift) {
      next.bankSwiftCode = "SWIFT / BIC code is required.";
    } else if (swift.length < 6) {
      next.bankSwiftCode = "That SWIFT code looks too short.";
    }

    const account = bankInfo.bankAccountNumber.trim();
    if (!account) {
      next.bankAccountNumber = "Account number is required.";
    } else if (!/^\d{6,20}$/.test(account)) {
      next.bankAccountNumber = "Use between 6 and 20 digits.";
    }

    setBankErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSaveMethod = async (event) => {
    event.preventDefault();
    if (savingMethod) return;
    if (!validateBank()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSavingMethod(true);
    try {
      const { data } = await axios.put(
        `${server}/shop/update-payment-methods`,
        {
          withDrawMethod: {
            bankName: bankInfo.bankName.trim(),
            bankCountry: bankInfo.bankCountry.trim(),
            bankSwiftCode: bankInfo.bankSwiftCode.trim(),
            bankAccountNumber: bankInfo.bankAccountNumber.trim(),
            bankHolderName: bankInfo.bankHolderName.trim(),
            bankAddress: bankInfo.bankAddress.trim(),
          },
        },
        { withCredentials: true },
      );
      toast.success(data?.message || "Payout method saved.");
      setBankInfo(EMPTY_BANK);
      setMethodOpen(false);
      dispatch(loadSeller());
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save that payout method."));
    } finally {
      setSavingMethod(false);
    }
  };

  const handleDeleteMethod = async () => {
    setDeleting(true);
    try {
      const { data } = await axios.delete(
        `${server}/shop/delete-withdraw-method`,
        { withCredentials: true },
      );
      toast.success(data?.message || "Payout method removed.");
      setConfirmDelete(false);
      dispatch(loadSeller());
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not remove that method."));
    } finally {
      setDeleting(false);
    }
  };

  const handleWithdraw = async () => {
    if (withdrawing) return;

    const amount = Number(withdrawAmount);
    if (!withdrawAmount.toString().trim() || !Number.isFinite(amount)) {
      setAmountError("Enter the amount you want to withdraw.");
      return;
    }
    if (amount < MIN_WITHDRAW) {
      setAmountError(`The minimum withdrawal is ${formatCurrency(MIN_WITHDRAW)}.`);
      return;
    }
    if (amount > availableBalance) {
      setAmountError(
        `You can withdraw up to ${formatCurrency(availableBalance)}.`,
      );
      return;
    }

    setAmountError("");
    setWithdrawing(true);
    try {
      await axios.post(
        `${server}/withdraw/create-withdraw-request`,
        { amount },
        { withCredentials: true },
      );
      toast.success(
        `Withdrawal request for ${formatCurrency(amount)} submitted.`,
      );
      setWithdrawAmount("");
      setWithdrawOpen(false);
      dispatch(loadSeller());
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Could not submit that withdrawal request."),
      );
    } finally {
      setWithdrawing(false);
    }
  };

  const columns = [
    {
      field: "id",
      headerName: "Reference",
      minWidth: 150,
      flex: 0.8,
      renderCell: (params) => (
        <span className="font-mono text-xs text-ink-500">
          #{String(params.value || "").slice(-8)}
        </span>
      ),
    },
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
    { field: "updated", headerName: "Updated", minWidth: 140, flex: 0.7 },
  ];

  const rows = transactions
    .map((item, index) => ({
      id: item?._id || `transaction-${index}`,
      amount: formatCurrency(item?.amount),
      status: item?.status || "Processing",
      updated: formatDate(item?.updatedAt || item?.createdAt),
    }))
    .filter((row) => row.id);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          icon={<AiOutlineMoneyCollect size={22} />}
          label="Available balance"
          value={formatCurrency(availableBalance)}
          hint="After the 10% platform service charge"
          tone="success"
          loading={!seller && loading}
        />
        <StatCard
          icon={<CiMoneyBill size={22} />}
          label="Payout method"
          value={withdrawMethod?.bankName || "Not set"}
          hint={
            withdrawMethod
              ? `Account ${maskAccount(withdrawMethod.bankAccountNumber)}`
              : "Add a bank account to withdraw"
          }
          tone={withdrawMethod ? "brand" : "warning"}
          loading={!seller && loading}
        />
        <Card className="p-5 flex flex-col justify-center gap-3">
          <p className="text-sm text-ink-500">
            Withdrawals are reviewed by the platform. Minimum{" "}
            {formatCurrency(MIN_WITHDRAW)} per request.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setWithdrawOpen(true)}
              disabled={!withdrawMethod || availableBalance < MIN_WITHDRAW}
            >
              Withdraw money
            </Button>
            {withdrawMethod ? (
              <Button variant="secondary" onClick={() => setConfirmDelete(true)}>
                Remove method
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setMethodOpen(true)}>
                Add payout method
              </Button>
            )}
          </div>
          {withdrawMethod && availableBalance < MIN_WITHDRAW && (
            <p className="text-xs text-ink-400">
              You need at least {formatCurrency(MIN_WITHDRAW)} to request a
              payout.
            </p>
          )}
        </Card>
      </div>

      {withdrawMethod && (
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-base font-semibold text-ink-900">
                {withdrawMethod.bankName || "Bank account"}
              </h2>
              <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-2 text-sm">
                <div className="flex justify-between gap-6">
                  <dt className="text-ink-500">Account number</dt>
                  <dd className="font-mono text-ink-800">
                    {maskAccount(withdrawMethod.bankAccountNumber)}
                  </dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-ink-500">Holder</dt>
                  <dd className="text-ink-800">
                    {withdrawMethod.bankHolderName || "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-ink-500">Country</dt>
                  <dd className="text-ink-800">
                    {withdrawMethod.bankCountry || "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-ink-500">SWIFT</dt>
                  <dd className="font-mono text-ink-800">
                    {withdrawMethod.bankSwiftCode || "—"}
                  </dd>
                </div>
              </dl>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              aria-label="Remove payout method"
              leftIcon={<AiOutlineDelete size={18} aria-hidden="true" />}
            >
              Remove
            </Button>
          </div>
        </Card>
      )}

      <DataTable
        title="Payout history"
        subtitle="Withdrawals processed by the platform"
        ariaLabel="Payout history"
        rows={rows}
        columns={columns}
        height={420}
        minWidth={640}
        emptyState={
          <EmptyState
            icon={<CiMoneyBill size={26} />}
            title="No payouts yet"
            description={
              withdrawMethod
                ? "Once you request a withdrawal it will be listed here with its status."
                : "Add a payout method to request your first withdrawal."
            }
            action={
              withdrawMethod ? (
                <Button
                  onClick={() => setWithdrawOpen(true)}
                  disabled={availableBalance < MIN_WITHDRAW}
                >
                  Withdraw money
                </Button>
              ) : (
                <Button onClick={() => setMethodOpen(true)}>
                  Add payout method
                </Button>
              )
            }
          />
        }
      />

      {/* Withdraw amount */}
      <Modal
        open={withdrawOpen}
        onClose={() => (withdrawing ? null : setWithdrawOpen(false))}
        title="Withdraw money"
      >
        <p className="text-sm text-ink-600">
          Sending to {withdrawMethod?.bankName || "your bank"} ·{" "}
          <span className="font-mono">
            {maskAccount(withdrawMethod?.bankAccountNumber)}
          </span>
        </p>
        <div className="mt-4">
          <Input
            label="Amount"
            type="number"
            min={MIN_WITHDRAW}
            step="0.01"
            value={withdrawAmount}
            error={amountError}
            hint={`Available: ${formatCurrency(availableBalance)} · minimum ${formatCurrency(MIN_WITHDRAW)}`}
            placeholder="50.00"
            onChange={(event) => {
              setWithdrawAmount(event.target.value);
              setAmountError("");
            }}
          />
        </div>
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => setWithdrawOpen(false)}
            disabled={withdrawing}
          >
            Cancel
          </Button>
          <Button onClick={handleWithdraw} loading={withdrawing}>
            Request withdrawal
          </Button>
        </div>
      </Modal>

      {/* Add payout method */}
      <Modal
        open={methodOpen}
        onClose={() => (savingMethod ? null : setMethodOpen(false))}
        title="Add payout method"
      >
        <form onSubmit={handleSaveMethod} className="space-y-4" noValidate>
          <Input
            label="Bank name"
            required
            value={bankInfo.bankName}
            error={bankErrors.bankName}
            onChange={(event) => setBankField("bankName", event.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Bank country"
              required
              value={bankInfo.bankCountry}
              error={bankErrors.bankCountry}
              onChange={(event) =>
                setBankField("bankCountry", event.target.value)
              }
            />
            <Input
              label="SWIFT / BIC code"
              required
              value={bankInfo.bankSwiftCode}
              error={bankErrors.bankSwiftCode}
              onChange={(event) =>
                setBankField("bankSwiftCode", event.target.value)
              }
            />
          </div>
          <Input
            label="Account number"
            required
            inputMode="numeric"
            value={bankInfo.bankAccountNumber}
            error={bankErrors.bankAccountNumber}
            onChange={(event) =>
              setBankField("bankAccountNumber", event.target.value)
            }
          />
          <Input
            label="Account holder name"
            required
            value={bankInfo.bankHolderName}
            error={bankErrors.bankHolderName}
            onChange={(event) =>
              setBankField("bankHolderName", event.target.value)
            }
          />
          <Input
            label="Bank address"
            required
            value={bankInfo.bankAddress}
            error={bankErrors.bankAddress}
            onChange={(event) => setBankField("bankAddress", event.target.value)}
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => setMethodOpen(false)}
              disabled={savingMethod}
            >
              Cancel
            </Button>
            <Button type="submit" loading={savingMethod}>
              Save method
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Remove payout method?"
        description="You will need to add bank details again before your next withdrawal."
        confirmLabel="Remove method"
        loading={deleting}
        onConfirm={handleDeleteMethod}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  );
};

export default WithDrawMoney;
