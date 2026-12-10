
import Link from "next/link";

export const metadata = {
  title: "Appointment Payment Status | Dew Care Hospital",
  description:
    "Check your Dew Care Hospital appointment payment and booking details.",
};

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://backend-dew-c2to.onrender.com/api"
).replace(/\/$/, "");

async function getPaymentDetails(appointmentId) {
  if (!appointmentId) return null;

  try {
    const response = await fetch(
      `${API_URL}/payments/appointment-status/${encodeURIComponent(
        appointmentId
      )}`,
      { cache: "no-store" }
    );

    if (!response.ok) return null;

    const result = await response.json();

    if (!(result.success === true || result._status === true)) {
      return null;
    }

    return result.data || result._data || result;
  } catch (error) {
    console.error("PAYMENT STATUS ERROR:", error);
    return null;
  }
}

function Detail({ label, value }) {
  return (
    <div className="border-b border-[#e5dfcf] py-4 last:border-0">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#68736d]">
        {label}
      </p>

      <p className="mt-2 break-words text-sm font-bold text-[#172d27]">
        {value !== undefined &&
        value !== null &&
        String(value).trim() !== ""
          ? value
          : "Not available"}
      </p>
    </div>
  );
}

function formatAmount(amount) {
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount)) {
    return "Not available";
  }

  return `₹${numericAmount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default async function AppointmentSuccessPage({
  searchParams,
}) {
  const params = await searchParams;

  const appointmentId =
    typeof params?.id === "string" ? params.id : "";

  const payment = await getPaymentDetails(appointmentId);

  // PAYMENT VERIFICATION
  const isPaymentVerified =
    payment?.paymentStatus === "success" &&
    payment?.verified === true;

  // APPOINTMENT DETAILS
  const appointment =
    payment?.appointment ||
    payment?.appointmentDetails ||
    payment;

  return (
    <main className="min-h-screen bg-[#faf8ef] px-4 py-12 text-[#172d27] sm:py-16">
      <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center">
        <section className="w-full border border-[#d9d2bd] bg-white p-6 shadow-sm sm:p-10">

          {/* STATUS ICON */}

          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 ${
              isPaymentVerified
                ? "border-emerald-600 text-emerald-700"
                : "border-[#c8ae6a] text-[#9a8248]"
            }`}
          >
            <span className="text-3xl">
              {isPaymentVerified ? "✓" : "!"}
            </span>
          </div>

          {/* PAGE HEADING */}

          <div className="mt-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9a8248]">
              Dew Care Hospital & Research Centre
            </p>

            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              {isPaymentVerified
                ? "Appointment payment successful"
                : "Payment confirmation pending"}
            </h1>

            <p className="mt-3 text-sm leading-7 text-[#59645f]">
              {isPaymentVerified
                ? "Your payment has been verified and your appointment has been received successfully."
                : "Your payment verification is pending. If money was deducted, please contact the hospital before making another payment."}
            </p>
          </div>

          {/* APPOINTMENT DETAILS */}

          <div className="mt-8 border border-[#e5dfcf] bg-[#faf8ef] p-5">
            <h2 className="mb-3 font-bold">
              Appointment Details
            </h2>

            <Detail
              label="Appointment Reference ID"
              value={appointmentId}
            />

            <Detail
              label="Patient Name"
              value={appointment?.name}
            />

            <Detail
              label="Mobile Number"
              value={appointment?.phone}
            />

            <Detail
              label="Email Address"
              value={appointment?.email}
            />

            <Detail
              label="Age"
              value={appointment?.age}
            />

            <Detail
              label="Gender"
              value={appointment?.gender}
            />

            <Detail
              label="Address"
              value={appointment?.address}
            />

            <Detail
              label="Department"
              value={appointment?.department}
            />

            <Detail
              label="Doctor"
              value={appointment?.doctor}
            />

            <Detail
              label="Appointment Date"
              value={appointment?.date}
            />

            <Detail
              label="Appointment Time"
              value={appointment?.time}
            />
          </div>

          {/* PAYMENT DETAILS */}

          <div className="mt-6 border border-[#e5dfcf] bg-[#faf8ef] p-5">
            <h2 className="mb-3 font-bold">
              Payment Details
            </h2>

            <Detail
              label="Razorpay Order ID"
              value={
                isPaymentVerified
                  ? payment?.orderId ||
                    appointment?.razorpayOrderId
                  : null
              }
            />

            <Detail
              label="Razorpay Payment ID"
              value={
                isPaymentVerified
                  ? payment?.paymentId ||
                    appointment?.razorpayPaymentId
                  : null
              }
            />

            <Detail
              label="Payment Status"
              value={
                isPaymentVerified
                  ? "SUCCESS"
                  : "PENDING / UNVERIFIED"
              }
            />

            <Detail
              label="Paid Amount"
              value={
                isPaymentVerified && payment?.amount != null
                  ? formatAmount(payment.amount)
                  : null
              }
            />
          </div>

          {/* ASSISTANCE */}

          <div className="mt-8 border-t border-[#eee9dc] pt-6">
            <h2 className="text-sm font-bold">
              Need assistance?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#59645f]">
              Please contact Dew Care Hospital & Research Centre
              and share your appointment reference ID and payment
              details.
            </p>
          </div>

          {/* NAVIGATION */}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex min-h-11 flex-1 items-center justify-center bg-[#172d27] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#29483e]"
            >
              Go to Homepage
            </Link>

            <Link
              href="/appointment"
              className="inline-flex min-h-11 flex-1 items-center justify-center border border-[#c8ae6a] px-5 py-3 text-sm font-semibold transition hover:bg-[#faf8ef]"
            >
              Appointment Page
            </Link>
          </div>

        </section>
      </div>
    </main>
  );
}
