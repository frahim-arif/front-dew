
"use client";

import { useEffect, useMemo, useState } from "react";
import PrescriptionModal from "../../Components/PrescriptionModal";
import ReportModal from "../../Components/ReportModal";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://backend-dew-c2to.onrender.com/api";

const STATUS_OPTIONS = [
  "All",
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const STATUS_STYLE = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Completed: "bg-sky-50 text-sky-700 ring-sky-200",
  Cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
};

const PAYMENT_STYLE = {
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Failed: "bg-rose-50 text-rose-700 ring-rose-200",
  Refunded: "bg-sky-50 text-sky-700 ring-sky-200",
};

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  age: "",
  gender: "",
  address: "",
  department: "",
  date: "",
  time: "",
  doctorId: "",
  doctor: "",
  message: "",
};

const EMPTY_CONFIRM = {
  date: "",
  time: "",
  doctorId: "",
  doctor: "",
  department: "",
  appointmentFee: "500",
  confirmationRemark: "",
};

function Icon({ name, className = "h-4 w-4" }) {
  const paths = {
    refresh: <><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 3v6h-6" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />,
    calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
    doctor: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
    eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
    edit: <><path d="m16 4 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15z" /><path d="M13 6 18 11" /></>,
    pill: <><path d="m10.5 20.5-7-7a4.9 4.9 0 0 1 7-7l7 7a4.9 4.9 0 0 1-7 7z" /><path d="m8.5 8.5 7 7" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M16 13H8M16 17H8" /></>,
    check: <path d="m5 12 5 5 9-10" />,
    checks: <path d="m2 12 5 5L17 6M12 17l1 1L22 7" />,
    x: <path d="M18 6 6 18M6 6l12 12" />,
    trash: <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />,
    inbox: <><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z" /></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function StatusPill({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${STATUS_STYLE[status] || "bg-slate-50 text-slate-700 ring-slate-200"}`}>
      {status || "Pending"}
    </span>
  );
}

function PaymentPill({ status }) {
  const value = status || "Pending";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${PAYMENT_STYLE[value] || PAYMENT_STYLE.Pending}`}>
      {value}
    </span>
  );
}

function Avatar({ name }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#9ff7e1] to-[#2dd4bf] text-sm font-extrabold text-[#04222a]">
      {(name || "?").trim().charAt(0).toUpperCase()}
    </div>
  );
}

function formatAmount(amount) {
  const value = Number(amount);
  return `₹${(Number.isFinite(value) ? value : 0).toLocaleString("en-IN")}`;
}

function formatDateTime(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function CopyButton({ value, onCopy }) {
  if (!value) return <span className="text-xs text-slate-400">Not available</span>;

  return (
    <div className="flex max-w-full items-center gap-2">
      <span title={value} className="min-w-0 break-all font-mono text-xs font-semibold text-slate-700">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onCopy(value)}
        className="shrink-0 rounded-lg bg-teal-50 px-2 py-1 text-xs font-bold text-teal-700 hover:bg-teal-100"
      >
        Copy
      </button>
    </div>
  );
}

function Field({ label, children, required = false }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-50";

function ModalShell({ title, subtitle, onClose, children, maxWidth = "max-w-3xl" }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`max-h-[92vh] w-full ${maxWidth} overflow-y-auto rounded-3xl bg-white shadow-2xl`}>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 rounded-t-3xl bg-[#04222a] p-5 text-white sm:p-6">
          <div>
            <h2 className="text-xl font-extrabold">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-white/60">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

function RowActions({
  item,
  actionLoading,
  onView,
  onEdit,
  onPrescription,
  onReport,
  onConfirm,
  onStatus,
  onDelete,
}) {
  const busy = actionLoading.startsWith(`${item._id}-`);

  const statusButton = (status, label, icon, tone) => (
    <button
      type="button"
      onClick={() => status === "Confirmed" ? onConfirm(item) : onStatus(item._id, status)}
      disabled={busy || item.status === status}
      title={item.status === status ? `Already ${status}` : label}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${tone}`}
    >
      <Icon name={icon} className="h-3.5 w-3.5" />
      {actionLoading === `${item._id}-${status}` ? "..." : label}
    </button>
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => onView(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#04222a] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#06303a]">
        <Icon name="eye" className="h-3.5 w-3.5" /> View
      </button>

      <button type="button" onClick={() => onEdit(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100">
        <Icon name="edit" className="h-3.5 w-3.5" /> Edit
      </button>

      <button type="button" onClick={() => onPrescription(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700 ring-1 ring-violet-200 hover:bg-violet-100">
        <Icon name="pill" className="h-3.5 w-3.5" /> Prescription
      </button>

      <button type="button" onClick={() => onReport(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700 ring-1 ring-teal-200 hover:bg-teal-100">
        <Icon name="file" className="h-3.5 w-3.5" /> Report
      </button>

      <div className="inline-flex flex-wrap items-center gap-0.5 rounded-xl bg-slate-100 p-1">
        {statusButton("Confirmed", "Confirm", "check", "text-emerald-700 hover:bg-white")}
        {statusButton("Completed", "Complete", "checks", "text-sky-700 hover:bg-white")}
        {statusButton("Cancelled", "Cancel", "x", "text-amber-700 hover:bg-white")}
      </div>

      <button
        type="button"
        onClick={() => onDelete(item._id)}
        disabled={busy}
        title="Delete appointment"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-50"
      >
        {actionLoading === `${item._id}-delete` ? "..." : <Icon name="trash" />}
      </button>
    </div>
  );
}

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [toast, setToast] = useState(null);

  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [prescriptionAppointment, setPrescriptionAppointment] = useState(null);
  const [reportAppointment, setReportAppointment] = useState(null);

  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [confirmForm, setConfirmForm] = useState(EMPTY_CONFIRM);

  const notify = (type, message) => setToast({ type, message });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const requestJson = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const data = await requestJson(`${API}/appointments`, {
        cache: "no-store",
      });
      setAppointments(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error("Fetch appointments error:", error);
      notify("error", error.message || "Unable to fetch appointments");
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const data = await requestJson(`${API}/doctors`, {
        cache: "no-store",
      });

      const list = Array.isArray(data.data)
        ? data.data
        : Array.isArray(data.doctors)
          ? data.doctors
          : [];

      setDoctors(list);
    } catch (error) {
      console.error("Fetch doctors error:", error);
      notify("error", "Doctor list load nahi ho saki.");
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
  }, []);

  const getDoctorName = (a) =>
    a?.doctorId?.name || a?.doctor || "No doctor selected";

  const getDoctorSpecialist = (a) =>
    a?.doctorId?.specialist || "";

  const getDoctorDepartment = (a) =>
    a?.doctorId?.department || a?.department || "N/A";

  const copyOrderId = async (value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      notify("success", "Payment information copied.");
    } catch (error) {
      console.error("Copy error:", error);
      notify("error", "Unable to copy. Please copy manually.");
    }
  };

  const filteredAppointments = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return appointments.filter((item) => {
      const searchableText = [
        item.name,
        item.phone,
        item.email,
        item.address,
        item.department,
        item.date,
        item.time,
        item.status,
        item.razorpayOrderId,
        item.razorpayPaymentId,
        item.paymentStatus,
        item.paymentAmount,
        item.paymentFailureReason,
        item.doctorId?.name,
        item.doctorId?.specialist,
        item.doctor,
      ]
        .filter((value) => value !== undefined && value !== null)
        .join(" ")
        .toLowerCase();

      return (
        (!keyword || searchableText.includes(keyword)) &&
        (statusFilter === "All" || item.status === statusFilter)
      );
    });
  }, [appointments, search, statusFilter]);

  const counts = useMemo(() => {
    const by = (status) =>
      appointments.filter((item) => item.status === status).length;

    return {
      All: appointments.length,
      Pending: by("Pending"),
      Confirmed: by("Confirmed"),
      Completed: by("Completed"),
      Cancelled: by("Cancelled"),
    };
  }, [appointments]);

  const updateLocalAppointment = (id, updated) => {
    setAppointments((prev) =>
      prev.map((item) => item._id === id ? { ...item, ...updated } : item)
    );

    setSelected((prev) =>
      prev?._id === id ? { ...prev, ...updated } : prev
    );

    setEditing((prev) =>
      prev?._id === id ? { ...prev, ...updated } : prev
    );

    setConfirming((prev) =>
      prev?._id === id ? { ...prev, ...updated } : prev
    );
  };

  const openEdit = (item) => {
    setEditing(item);
    setEditForm({
      name: item.name || "",
      phone: item.phone || "",
      email: item.email || "",
      age: item.age ?? "",
      gender: item.gender || "",
      address: item.address || "",
      department: item.department || item.doctorId?.department || "",
      date: item.date || "",
      time: item.time || "",
      doctorId: item.doctorId?._id || item.doctorId || "",
      doctor: item.doctorId?.name || item.doctor || "",
      message: item.message || "",
    });
  };

  const handleEditDoctor = (doctorId) => {
    const doctor = doctors.find((d) => d._id === doctorId);

    setEditForm((prev) => ({
      ...prev,
      doctorId,
      doctor: doctor?.name || "",
      department: doctor?.department || prev.department,
    }));
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;

    if (!editForm.name.trim() || !editForm.phone.trim() || !editForm.address.trim()) {
      notify("error", "Name, phone aur address required hain.");
      return;
    }

    if (!/^[0-9+\-\s]{7,15}$/.test(editForm.phone.trim())) {
      notify("error", "Valid phone number enter karein.");
      return;
    }

    try {
      setActionLoading(`${editing._id}-edit`);

      const payload = {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        email: editForm.email.trim(),
        age: editForm.age === "" ? undefined : Number(editForm.age),
        gender: editForm.gender,
        address: editForm.address.trim(),
        department: editForm.department.trim(),
        date: editForm.date,
        time: editForm.time,
        doctor: editForm.doctor,
        doctorId: editForm.doctorId || undefined,
        message: editForm.message.trim(),
      };

      const data = await requestJson(`${API}/appointments/${editing._id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      const updated = data.data || payload;
      updateLocalAppointment(editing._id, updated);
      setEditing(null);
      notify("success", "Appointment details updated successfully.");
    } catch (error) {
      console.error("Edit appointment error:", error);
      notify("error", error.message || "Appointment update failed.");
    } finally {
      setActionLoading("");
    }
  };

  const openConfirm = (item) => {
    setConfirming(item);
    setConfirmForm({
      date: item.date || "",
      time: item.time || "",
      doctorId: item.doctorId?._id || item.doctorId || "",
      doctor: item.doctorId?.name || item.doctor || "",
      department: item.department || item.doctorId?.department || "",
      appointmentFee: String(item.appointmentFee ?? item.paymentAmount ?? 500),
      confirmationRemark: item.confirmationRemark || "",
    });
  };

  const handleConfirmDoctor = (doctorId) => {
    const doctor = doctors.find((d) => d._id === doctorId);

    setConfirmForm((prev) => ({
      ...prev,
      doctorId,
      doctor: doctor?.name || "",
      department: doctor?.department || prev.department,
      appointmentFee: String(
        doctor?.opdFee ?? doctor?.appointmentFee ?? prev.appointmentFee
      ),
    }));
  };

  const submitConfirmation = async (e) => {
    e.preventDefault();
    if (!confirming) return;

    if (
      !confirmForm.date ||
      !confirmForm.time ||
      !confirmForm.doctorId ||
      !confirmForm.department.trim()
    ) {
      notify("error", "Date, time, doctor aur department required hain.");
      return;
    }

    const fee = Number(confirmForm.appointmentFee);

    if (!Number.isFinite(fee) || fee < 0) {
      notify("error", "Valid appointment fee enter karein.");
      return;
    }

    try {
      setActionLoading(`${confirming._id}-Confirmed`);

      const payload = {
        status: "Confirmed",
        date: confirmForm.date,
        time: confirmForm.time,
        doctor: confirmForm.doctor,
        doctorId: confirmForm.doctorId,
        department: confirmForm.department.trim(),
        appointmentFee: fee,
        confirmationRemark: confirmForm.confirmationRemark.trim(),
      };

      const data = await requestJson(
        `${API}/appointments/${confirming._id}/status`,
        {
          method: "PUT",
          body: JSON.stringify(payload),
        }
      );

      const updated = data.data || payload;
      updateLocalAppointment(confirming._id, {
        ...updated,
        status: "Confirmed",
      });

      setConfirming(null);
      notify("success", "Appointment confirmed successfully.");
    } catch (error) {
      console.error("Confirm appointment error:", error);
      notify("error", error.message || "Appointment confirmation failed.");
    } finally {
      setActionLoading("");
    }
  };

  const updateStatus = async (id, status) => {
    if (status === "Confirmed") {
      const item = appointments.find((a) => a._id === id);
      if (item) openConfirm(item);
      return;
    }

    const message =
      status === "Cancelled"
        ? "Kya aap is appointment ko cancel karna chahte hain?"
        : "Kya aap is appointment ko completed mark karna chahte hain?";

    if (!window.confirm(message)) return;

    try {
      setActionLoading(`${id}-${status}`);

      const data = await requestJson(`${API}/appointments/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });

      updateLocalAppointment(id, {
        ...(data.data || {}),
        status,
      });

      notify("success", `Appointment ${status.toLowerCase()} successfully.`);
    } catch (error) {
      console.error("Update status error:", error);
      notify("error", error.message || "Status update failed.");
    } finally {
      setActionLoading("");
    }
  };

  const deleteAppointment = async (id) => {
    const confirmed = window.confirm(
      "Kya aap is appointment ko permanently delete karna chahte hain?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(`${id}-delete`);

      await requestJson(`${API}/appointments/${id}`, {
        method: "DELETE",
      });

      setAppointments((prev) => prev.filter((item) => item._id !== id));

      if (selected?._id === id) setSelected(null);
      if (editing?._id === id) setEditing(null);
      if (confirming?._id === id) setConfirming(null);
      if (prescriptionAppointment?._id === id) setPrescriptionAppointment(null);
      if (reportAppointment?._id === id) setReportAppointment(null);

      notify("success", "Appointment deleted successfully.");
    } catch (error) {
      console.error("Delete appointment error:", error);
      notify("error", error.message || "Delete failed.");
    } finally {
      setActionLoading("");
    }
  };

  const actionProps = {
    actionLoading,
    onView: setSelected,
    onEdit: openEdit,
    onPrescription: setPrescriptionAppointment,
    onReport: setReportAppointment,
    onConfirm: openConfirm,
    onStatus: updateStatus,
    onDelete: deleteAppointment,
  };

  return (
    <>
      {/* TOAST */}
      {toast && (
        <div
          role="status"
          className={`fixed right-4 top-20 z-[80] flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-2xl ${
            toast.type === "error" ? "bg-rose-600" : "bg-[#04222a]"
          }`}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
            <Icon name={toast.type === "error" ? "x" : "check"} className="h-3.5 w-3.5" />
          </span>
          {toast.message}
        </div>
      )}

      {/* HEADER */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#04222a] md:text-4xl">
            Appointments
          </h1>
          <p className="mt-2 max-w-xl text-slate-500">
            Patient appointments, payment details, prescription aur reports manage karein.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAppointments}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#04222a] px-5 py-3 font-bold text-white shadow-lg hover:bg-[#06303a] disabled:opacity-60"
        >
          <Icon name="refresh" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* STATUS CARDS */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {STATUS_OPTIONS.map((status) => {
          const active = statusFilter === status;
          const dotColor = {
            All: "bg-teal-500",
            Pending: "bg-amber-500",
            Confirmed: "bg-emerald-500",
            Completed: "bg-sky-500",
            Cancelled: "bg-rose-500",
          }[status];

          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              aria-pressed={active}
              className={`rounded-2xl p-4 text-left transition ${
                active
                  ? "bg-[#04222a] text-white shadow-xl"
                  : "bg-white text-[#04222a] ring-1 ring-slate-200 hover:ring-teal-300"
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-semibold">
                <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                <span className={active ? "text-white/80" : "text-slate-500"}>
                  {status === "All" ? "Total" : status}
                </span>
              </span>
              <span className="mt-2 block text-3xl font-extrabold">{counts[status]}</span>
            </button>
          );
        })}
      </div>

      {/* SEARCH */}
      <div className="relative mb-6">
        <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-slate-400">
          <Icon name="search" className="h-5 w-5" />
        </span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search patient, phone, doctor, Order ID, Payment ID..."
          className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-14 pr-5 outline-none focus:border-teal-400 focus:ring-4 focus:ring-teal-100"
        />
      </div>

      {/* APPOINTMENT LIST */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-extrabold text-[#04222a]">Appointment list</h2>
          <p className="text-sm text-slate-500">
            Showing {filteredAppointments.length} of {appointments.length}
          </p>
        </div>

        {loading ? (
          <div className="p-14 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-teal-100 border-t-teal-600" />
            <p className="mt-4 text-slate-500">Loading appointments...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="p-14 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <Icon name="inbox" className="h-7 w-7" />
            </span>
            <p className="mt-4 font-bold text-[#04222a]">No appointments found</p>
            <p className="mt-1 text-sm text-slate-500">Search ya status filter badal kar dekhein.</p>
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[1750px] text-left">
                <thead className="bg-slate-50 text-sm text-slate-500">
                  <tr>
                    {["Patient", "Phone", "Department", "Date", "Order ID", "Payment ID", "Payment Status", "Amount", "Doctor", "Status", "Actions"].map((heading) => (
                      <th key={heading} className="px-5 py-3 font-semibold">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredAppointments.map((a) => (
                    <tr key={a._id} className="border-t border-slate-100 align-middle hover:bg-teal-50/40">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={a.name} />
                          <div className="min-w-0">
                            <p className="font-bold text-[#04222a]">{a.name}</p>
                            <p className="truncate text-xs text-slate-500">{a.email || "No email"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <a href={`tel:${a.phone}`} className="font-medium text-teal-700 hover:underline">{a.phone}</a>
                      </td>
                      <td className="px-5 py-4 text-slate-700">{getDoctorDepartment(a)}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                        {a.date}
                        {a.time && <p className="mt-1 text-xs text-slate-500">{a.time}</p>}
                      </td>
                      <td className="max-w-[220px] px-5 py-4">
                        <CopyButton value={a.razorpayOrderId} onCopy={copyOrderId} />
                      </td>
                      <td className="max-w-[220px] px-5 py-4">
                        <CopyButton value={a.razorpayPaymentId} onCopy={copyOrderId} />
                      </td>
                      <td className="px-5 py-4"><PaymentPill status={a.paymentStatus} /></td>
                      <td className="whitespace-nowrap px-5 py-4 font-extrabold text-[#04222a]">
                        {formatAmount(a.paymentAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-[#04222a]">{getDoctorName(a)}</p>
                        {getDoctorSpecialist(a) && <p className="mt-0.5 text-xs font-medium text-teal-700">{getDoctorSpecialist(a)}</p>}
                      </td>
                      <td className="px-5 py-4"><StatusPill status={a.status} /></td>
                      <td className="px-5 py-4"><RowActions item={a} {...actionProps} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="space-y-4 p-4 lg:hidden">
              {filteredAppointments.map((a) => (
                <div key={a._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={a.name} />
                      <div>
                        <h3 className="font-extrabold text-[#04222a]">{a.name}</h3>
                        <p className="text-sm text-slate-500">{a.email || "No email"}</p>
                      </div>
                    </div>
                    <StatusPill status={a.status} />
                  </div>

                  <div className="mt-4 grid gap-2 text-sm text-slate-700">
                    <p className="flex items-center gap-2"><Icon name="phone" className="h-4 w-4 text-teal-600" /><a href={`tel:${a.phone}`} className="font-medium text-teal-700">{a.phone}</a></p>
                    <p className="flex items-center gap-2"><Icon name="doctor" className="h-4 w-4 text-teal-600" />{getDoctorName(a)}</p>
                    <p className="flex items-center gap-2"><Icon name="calendar" className="h-4 w-4 text-teal-600" />{a.date} {a.time || ""}</p>
                    <p className="text-slate-500">{getDoctorDepartment(a)}</p>
                  </div>

                  <div className="mt-4 rounded-xl border border-teal-100 bg-teal-50/50 p-3">
                    <h4 className="mb-3 text-sm font-extrabold text-[#04222a]">Payment Details</h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="mb-1 text-xs font-semibold text-slate-500">Razorpay Order ID</p>
                        <CopyButton value={a.razorpayOrderId} onCopy={copyOrderId} />
                      </div>
                      <div>
                        <p className="mb-1 text-xs font-semibold text-slate-500">Razorpay Payment ID</p>
                        <CopyButton value={a.razorpayPaymentId} onCopy={copyOrderId} />
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-slate-500">Payment Status</span>
                        <PaymentPill status={a.paymentStatus} />
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-slate-500">Amount</span>
                        <span className="font-extrabold text-[#04222a]">{formatAmount(a.paymentAmount)}</span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-500">Paid At</p>
                        <p className="mt-1 text-xs font-semibold text-slate-700">{formatDateTime(a.paidAt)}</p>
                      </div>
                      {a.paymentFailureReason && (
                        <div>
                          <p className="text-xs font-semibold text-rose-600">Payment Failure Reason</p>
                          <p className="mt-1 break-words text-xs text-rose-700">{a.paymentFailureReason}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <RowActions item={a} {...actionProps} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* VIEW MODAL */}
      {selected && (
        <ModalShell
          title="Appointment Details"
          subtitle="Patient aur appointment ki complete information"
          onClose={() => setSelected(null)}
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Avatar name={selected.name} />
              <div>
                <h3 className="font-extrabold text-[#04222a]">{selected.name}</h3>
                <p className="text-sm text-slate-500">{selected.phone}</p>
              </div>
            </div>
            <StatusPill status={selected.status} />
          </div>

          {[
            {
              title: "Patient Details",
              rows: [
                ["Patient Name", selected.name],
                ["Phone", selected.phone],
                ["Email", selected.email || "N/A"],
                ["Age", selected.age || "N/A"],
                ["Gender", selected.gender || "N/A"],
                ["Address", selected.address || "N/A"],
              ],
            },
            {
              title: "Doctor Details",
              rows: [
                ["Doctor", getDoctorName(selected)],
                ["Specialist", getDoctorSpecialist(selected) || "N/A"],
                ["Qualification", selected.doctorId?.qualification || "N/A"],
                ["Department", getDoctorDepartment(selected)],
              ],
            },
            {
              title: "Appointment Details",
              rows: [
                ["Date", selected.date || "N/A"],
                ["Time", selected.time || "N/A"],
                ["Appointment Status", selected.status || "Pending"],
                ["Appointment Fee", formatAmount(selected.appointmentFee ?? selected.paymentAmount)],
                ["Confirmation Remark", selected.confirmationRemark || "N/A"],
                ["Confirmed At", formatDateTime(selected.confirmedAt)],
              ],
            },
            {
              title: "Razorpay Payment Details",
              rows: [
                ["Payment Status", selected.paymentStatus || "Pending"],
                ["Payment Amount", formatAmount(selected.paymentAmount)],
                ["Paid At", formatDateTime(selected.paidAt)],
                ["Payment Failure Reason", selected.paymentFailureReason || "N/A"],
              ],
            },
          ].map((section) => (
            <div key={section.title} className="mb-6">
              <h3 className="mb-3 text-sm font-bold text-teal-700">{section.title}</h3>
              <dl className="grid gap-3 sm:grid-cols-2">
                {section.rows.map(([label, value]) => (
                  <div key={label} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
                    <dt className="text-xs font-semibold text-slate-500">{label}</dt>
                    <dd className="mt-1 break-words font-bold text-[#04222a]">
                      {label === "Payment Status" ? <PaymentPill status={value} /> : value}
                    </dd>
                  </div>
                ))}
              </dl>

              {section.title === "Razorpay Payment Details" && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
                    <p className="mb-2 text-xs font-semibold text-slate-500">Razorpay Order ID</p>
                    <CopyButton value={selected.razorpayOrderId} onCopy={copyOrderId} />
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
                    <p className="mb-2 text-xs font-semibold text-slate-500">Razorpay Payment ID</p>
                    <CopyButton value={selected.razorpayPaymentId} onCopy={copyOrderId} />
                  </div>
                </div>
              )}
            </div>
          ))}

          <div className="mb-5">
            <h3 className="mb-3 text-sm font-bold text-teal-700">Health Problem</h3>
            <p className="whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 text-sm text-[#04222a] ring-1 ring-slate-100">
              {selected.message || "No message"}
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                const item = selected;
                setSelected(null);
                openEdit(item);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-100"
            >
              <Icon name="edit" /> Edit Details
            </button>
            <button type="button" onClick={() => setSelected(null)} className="rounded-xl bg-[#04222a] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#06303a]">
              Close
            </button>
          </div>
        </ModalShell>
      )}

      {/* EDIT MODAL */}
      {editing && (
        <ModalShell
          title="Edit Appointment"
          subtitle="Patient aur appointment details update karein"
          onClose={() => setEditing(null)}
        >
          <form onSubmit={saveEdit} className="space-y-6">
            <section>
              <h3 className="mb-4 text-sm font-extrabold uppercase tracking-wide text-teal-700">Patient Information</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Patient Name" required>
                  <input className={inputClass} value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
                </Field>
                <Field label="Phone Number" required>
                  <input className={inputClass} value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} required />
                </Field>
                <Field label="Email">
                  <input type="email" className={inputClass} value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                </Field>
                <Field label="Age">
                  <input type="number" min="0" max="120" className={inputClass} value={editForm.age} onChange={(e) => setEditForm({ ...editForm, age: e.target.value })} />
                </Field>
                <Field label="Gender">
                  <select className={inputClass} value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}>
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </Field>
                <Field label="Address" required>
                  <input className={inputClass} value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} required />
                </Field>
              </div>
            </section>

            <section className="border-t border-slate-100 pt-5">
              <h3 className="mb-4 text-sm font-extrabold uppercase tracking-wide text-teal-700">Appointment Information</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Doctor">
                  <select className={inputClass} value={editForm.doctorId} onChange={(e) => handleEditDoctor(e.target.value)}>
                    <option value="">Select doctor</option>
                    {doctors.map((doctor) => (
                      <option key={doctor._id} value={doctor._id}>
                        {doctor.name}{doctor.department ? ` — ${doctor.department}` : ""}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Department">
                  <input className={inputClass} value={editForm.department} onChange={(e) => setEditForm({ ...editForm, department: e.target.value })} />
                </Field>
                <Field label="Appointment Date">
                  <input type="date" className={inputClass} value={editForm.date} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} />
                </Field>
                <Field label="Appointment Time">
                  <input type="time" className={inputClass} value={editForm.time} onChange={(e) => setEditForm({ ...editForm, time: e.target.value })} />
                </Field>
              </div>
              <div className="mt-4">
                <Field label="Health Problem / Message">
                  <textarea rows={4} className={inputClass} value={editForm.message} onChange={(e) => setEditForm({ ...editForm, message: e.target.value })} />
                </Field>
              </div>
            </section>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button type="submit" disabled={actionLoading === `${editing._id}-edit`} className="rounded-xl bg-[#04222a] px-6 py-3 text-sm font-bold text-white hover:bg-[#06303a] disabled:opacity-60">
                {actionLoading === `${editing._id}-edit` ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* CONFIRMATION MODAL */}
      {confirming && (
        <ModalShell
          title="Confirm Appointment"
          subtitle="Appointment confirm karne se pehle details verify karein"
          onClose={() => setConfirming(null)}
          maxWidth="max-w-2xl"
        >
          <form onSubmit={submitConfirmation} className="space-y-5">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-bold text-amber-800">Patient: {confirming.name}</p>
              <p className="mt-1 text-sm text-amber-700">Phone: {confirming.phone}</p>
              <p className="mt-2 text-xs text-amber-700">
                Payment status Razorpay verification se update hota hai. Is form se payment status change nahi hoga.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Appointment Date" required>
                <input type="date" className={inputClass} value={confirmForm.date} onChange={(e) => setConfirmForm({ ...confirmForm, date: e.target.value })} required />
              </Field>
              <Field label="Appointment Time" required>
                <input type="time" className={inputClass} value={confirmForm.time} onChange={(e) => setConfirmForm({ ...confirmForm, time: e.target.value })} required />
              </Field>
              <Field label="Doctor" required>
                <select className={inputClass} value={confirmForm.doctorId} onChange={(e) => handleConfirmDoctor(e.target.value)} required>
                  <option value="">Select doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      {doctor.name}{doctor.department ? ` — ${doctor.department}` : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Department" required>
                <input className={inputClass} value={confirmForm.department} onChange={(e) => setConfirmForm({ ...confirmForm, department: e.target.value })} required />
              </Field>
              <Field label="Appointment Fee (₹)" required>
                <input type="number" min="0" step="0.01" className={inputClass} value={confirmForm.appointmentFee} onChange={(e) => setConfirmForm({ ...confirmForm, appointmentFee: e.target.value })} required />
              </Field>
              <Field label="Razorpay Payment Status">
                <div className="flex h-[46px] items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5">
                  <PaymentPill status={confirming.paymentStatus} />
                  <span className="ml-2 text-xs text-slate-400">Read only</span>
                </div>
              </Field>
            </div>

            <Field label="Confirmation Remark">
              <textarea
                rows={3}
                maxLength={1000}
                className={inputClass}
                placeholder="Add confirmation note for this appointment..."
                value={confirmForm.confirmationRemark}
                onChange={(e) => setConfirmForm({ ...confirmForm, confirmationRemark: e.target.value })}
              />
            </Field>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
              <button type="button" onClick={() => setConfirming(null)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button type="submit" disabled={actionLoading === `${confirming._id}-Confirmed`} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60">
                <Icon name="check" />
                {actionLoading === `${confirming._id}-Confirmed` ? "Confirming..." : "Confirm Appointment"}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* PRESCRIPTION MODAL */}
      {prescriptionAppointment && (
        <PrescriptionModal
          appointment={prescriptionAppointment}
          onClose={() => setPrescriptionAppointment(null)}
        />
      )}

      {/* REPORT MODAL */}
      {reportAppointment && (
        <ReportModal
          appointment={reportAppointment}
          onClose={() => setReportAppointment(null)}
        />
      )}
    </>
  );
}
