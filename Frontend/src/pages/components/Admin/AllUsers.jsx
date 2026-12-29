import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AiOutlineDelete } from "react-icons/ai";
import { HiOutlineUserGroup } from "react-icons/hi";
import axios from "axios";
import { toast } from "react-toastify";
import { getAllUsers } from "../../../redux/actions/user";
import { server } from "../../../server";
import { getApiErrorMessage } from "../../../utils/apiError";
import { Badge, EmptyState } from "../../../components/ui";
import {
  Avatar,
  ConfirmDialog,
  DataTable,
  IconAction,
} from "../../../components/Shop/dashboardUi";
import { formatDate } from "../../../components/Shop/dashboardFormat";

const AllUsers = () => {
  const dispatch = useDispatch();
  const { users, usersLoading } = useSelector((state) => state.user);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    dispatch(getAllUsers());
  }, [dispatch]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const { data } = await axios.delete(
        `${server}/user/delete-user/${pendingDelete.id}`,
        { withCredentials: true },
      );
      toast.success(data?.message || "User deleted.");
      setPendingDelete(null);
      dispatch(getAllUsers());
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not delete that user."));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      field: "name",
      headerName: "User",
      minWidth: 220,
      flex: 1.3,
      renderCell: (params) => (
        <div className="flex items-center gap-3 py-2 min-w-0">
          <Avatar src={params.row.avatar} name={params.value} size={36} />
          <div className="min-w-0">
            <p className="font-medium text-ink-800 truncate">
              {params.value || "Unnamed user"}
            </p>
            <p className="text-xs text-ink-500 truncate">{params.row.email}</p>
          </div>
        </div>
      ),
    },
    {
      field: "role",
      headerName: "Role",
      minWidth: 120,
      flex: 0.5,
      renderCell: (params) => (
        <Badge tone={params.value === "Admin" ? "brand" : "neutral"}>
          {params.value || "user"}
        </Badge>
      ),
    },
    { field: "joinedAt", headerName: "Joined", minWidth: 130, flex: 0.6 },
    {
      field: "actions",
      headerName: "",
      minWidth: 80,
      flex: 0.3,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <IconAction
          label={`Delete ${params.row.name || "user"}`}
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

  const rows = (Array.isArray(users) ? users : [])
    .map((item) => ({
      id: item?._id,
      name: item?.name,
      email: item?.email || "—",
      avatar: item?.avatar?.url,
      role: item?.role,
      joinedAt: formatDate(item?.createdAt),
    }))
    .filter((row) => row.id);

  return (
    <>
      <DataTable
        title="All users"
        subtitle={`${rows.length} registered account${rows.length === 1 ? "" : "s"}`}
        ariaLabel="Platform users"
        rows={rows}
        columns={columns}
        loading={usersLoading && rows.length === 0}
        minWidth={760}
        emptyState={
          <EmptyState
            icon={<HiOutlineUserGroup size={26} />}
            title="No users yet"
            description="Customer accounts will be listed here once people sign up."
          />
        }
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this user?"
        description={`"${pendingDelete?.name || "This user"}" will lose access immediately. This cannot be undone.`}
        confirmLabel="Delete user"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
};

export default AllUsers;
