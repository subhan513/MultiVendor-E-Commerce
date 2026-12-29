import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AiOutlineDelete, AiOutlineEye } from "react-icons/ai";
import { MdOutlineLocalOffer } from "react-icons/md";
import { toast } from "react-toastify";
import { deleteevent, getAllevents } from "../../redux/actions/event";
import { getApiErrorMessage } from "../../utils/apiError";
import { Badge, Button, EmptyState } from "../ui";
import {
  ConfirmDialog,
  DataTable,
  IconAction,
  Thumb,
} from "./dashboardUi";
import { formatCurrency, formatDate } from "./dashboardFormat";

const AllEvents = () => {
  const dispatch = useDispatch();
  const { events, isLoading } = useSelector((state) => state.events);
  const { seller } = useSelector((state) => state.seller);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const sellerId = seller?._id;

  useEffect(() => {
    if (!sellerId) return;
    dispatch(getAllevents(sellerId));
  }, [dispatch, sellerId]);

  const eventList = useMemo(
    () => (Array.isArray(events) ? events : []),
    [events],
  );

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await dispatch(deleteevent(pendingDelete.id));
      toast.success("Event deleted.");
      if (sellerId) dispatch(getAllevents(sellerId));
      setPendingDelete(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not delete that event."));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      field: "name",
      headerName: "Event",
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
            {params.value || "Untitled event"}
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
          {params.value > 0 ? `${params.value} left` : "Sold out"}
        </Badge>
      ),
    },
    {
      field: "window",
      headerName: "Runs",
      minWidth: 200,
      flex: 1,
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
          <IconAction
            label="Preview event"
            to={`/product/${params.id}?isEvents=true`}
          >
            <AiOutlineEye size={18} />
          </IconAction>
          <IconAction
            label={`Delete ${params.row.name || "event"}`}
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

  const rows = eventList
    .map((item) => ({
      id: item?._id,
      name: item?.name,
      image: item?.images?.[0]?.url,
      price: formatCurrency(item?.discountPrice),
      stock: Number(item?.stock) || 0,
      window: `${formatDate(item?.start_Date || item?.startDate)} – ${formatDate(
        item?.Finish_Date || item?.endDate,
      )}`,
    }))
    .filter((row) => row.id);

  return (
    <>
      <DataTable
        title="All events"
        subtitle={`${rows.length} event${rows.length === 1 ? "" : "s"} created`}
        ariaLabel="Shop events"
        toolbar={
          <Button to="/dashboard-create-event" size="sm">
            Create event
          </Button>
        }
        rows={rows}
        columns={columns}
        loading={isLoading && rows.length === 0}
        minWidth={900}
        emptyState={
          <EmptyState
            icon={<MdOutlineLocalOffer size={26} />}
            title="No events yet"
            description="Events are time-boxed promotions. Create one to highlight a product on the storefront."
            action={
              <Button to="/dashboard-create-event">
                Create your first event
              </Button>
            }
          />
        }
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this event?"
        description={`"${pendingDelete?.name || "This event"}" will stop running and be removed from your shop. This cannot be undone.`}
        confirmLabel="Delete event"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
};

export default AllEvents;
