import React, { useCallback, useEffect, useState } from "react";
import { AiOutlineEye } from "react-icons/ai";
import { MdOutlineLocalOffer } from "react-icons/md";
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
import { formatCurrency, formatDate } from "../../../components/Shop/dashboardFormat";

const AllEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${server}/event/admin-all-events`, {
        withCredentials: true,
      });
      setEvents(Array.isArray(response.data?.events) ? response.data.events : []);
    } catch (error) {
      setEvents([]);
      toast.error(getApiErrorMessage(error, "Could not load the events."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const columns = [
    {
      field: "name",
      headerName: "Event",
      minWidth: 240,
      flex: 1.6,
      renderCell: (params) => (
        <div className="flex items-center gap-3 py-2 min-w-0">
          <Thumb src={params.row.image} alt={params.value} className="w-10 h-10" />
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
    { field: "window", headerName: "Runs", minWidth: 200, flex: 1 },
    {
      field: "actions",
      headerName: "",
      minWidth: 80,
      flex: 0.3,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <IconAction
          label="Preview event"
          to={`/product/${params.id}?isEvents=true`}
        >
          <AiOutlineEye size={18} />
        </IconAction>
      ),
    },
  ];

  const rows = events
    .map((item) => ({
      id: item?._id,
      name: item?.name,
      image: item?.images?.[0]?.url,
      price: formatCurrency(item?.discountPrice),
      stock: Number(item?.stock) || 0,
      window: `${formatDate(item?.startDate)} – ${formatDate(item?.endDate)}`,
    }))
    .filter((row) => row.id);

  return (
    <DataTable
      title="All events"
      subtitle={`${rows.length} event${rows.length === 1 ? "" : "s"} across every shop`}
      ariaLabel="Platform events"
      toolbar={
        <Button variant="secondary" size="sm" onClick={loadEvents}>
          Refresh
        </Button>
      }
      rows={rows}
      columns={columns}
      loading={loading && rows.length === 0}
      minWidth={880}
      emptyState={
        <EmptyState
          icon={<MdOutlineLocalOffer size={26} />}
          title="No events yet"
          description="Promotions created by sellers will be listed here."
        />
      }
    />
  );
};

export default AllEvents;
