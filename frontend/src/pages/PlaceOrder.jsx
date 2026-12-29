import React, { useContext, useEffect, useMemo, useState } from "react";
import Title from "../components/Title";
import { assets } from "../assets/frontend_assets/assets";
import { ShopContext } from "../context/ShopContext";
import { toast } from "react-toastify";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const backend_Url = (import.meta.env.VITE_BACKEND_URL || "http://localhost:5000").trim().replace(/\/+$/, "");

const PlaceOrder = () => {
  const {
    placeOrder,
    token,
    cartItems,
    getCartAmount,
    delivery_fee,
    products,
    currency,
  } = useContext(ShopContext);

  const navigate = useNavigate();
  const [method, setMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      const parts = String(stored?.name || "").trim().split(" ");
      return {
        firstName: parts[0] || "",
        lastName: parts.slice(1).join(" ") || "",
        email: stored?.email || "",
        street: stored?.address?.street || "",
        city: stored?.address?.city || "",
        state: stored?.address?.state || "",
        zipcode: stored?.address?.zipcode || "",
        country: stored?.address?.country || "India",
        phone: stored?.phone || "",
      };
    } catch {
      return {
        firstName: "",
        lastName: "",
        email: "",
        street: "",
        city: "",
        state: "",
        zipcode: "",
        country: "India",
        phone: "",
      };
    }
  });

  useEffect(() => {
    if (!token) return;
    axios
      .post(backend_Url + "/api/user/profile", {}, { headers: { token } })
      .then((res) => {
        if (res.data?.success && res.data.user) {
          const u = res.data.user;
          localStorage.setItem("user", JSON.stringify(u));
          const parts = String(u.name || "").trim().split(" ");
          setFormData((prev) => ({
            firstName: prev.firstName || parts[0] || "",
            lastName: prev.lastName || parts.slice(1).join(" ") || "",
            email: prev.email || u.email || "",
            street: prev.street || u.address?.street || "",
            city: prev.city || u.address?.city || "",
            state: prev.state || u.address?.state || "",
            zipcode: prev.zipcode || u.address?.zipcode || "",
            country: prev.country || u.address?.country || "India",
            phone: prev.phone || u.phone || "",
          }));
        }
      })
      .catch(() => {});
  }, [token]);

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setFormData((data) => ({ ...data, [name]: value }));
  };

  const cartPreviewItems = useMemo(() => {
    const list = [];
    products.forEach((item) => {
      const sizes = cartItems[item._id];
      if (!sizes || typeof sizes !== "object") return;
      for (const size in sizes) {
        if (sizes[size] > 0) {
          list.push({ ...item, size, quantity: sizes[size] });
        }
      }
    });
    return list;
  }, [products, cartItems]);

  const subtotal = getCartAmount();
  const total = subtotal === 0 ? 0 : subtotal + delivery_fee;

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const orderItems = [];
    const addedLines = new Set();
    products.forEach((item) => {
      const sizes = cartItems[item._id];
      if (!sizes || typeof sizes !== "object") return;
      for (const size in sizes) {
        if (sizes[size] > 0) {
          const lineKey = `${item._id}-${size}`;
          if (addedLines.has(lineKey)) continue;
          addedLines.add(lineKey);
          orderItems.push({ ...item, quantity: sizes[size], size });
        }
      }
    });

    const userData = localStorage.getItem("user");
    if (!userData) {
      toast.error("Please login again");
      setSubmitting(false);
      navigate("/login");
      return;
    }

    const user = JSON.parse(userData);
    if (!user || !user._id) {
      toast.error("Please login again");
      setSubmitting(false);
      navigate("/login");
      return;
    }

    if (orderItems.length === 0) {
      toast.error("Your cart is empty");
      setSubmitting(false);
      return;
    }

    const orderData = {
      userId: user._id,
      address: formData,
      items: orderItems,
      paymentMethod: method === "stripe" ? "STRIPE" : "CASH ON DELIVERY",
      amount: subtotal + delivery_fee,
    };

    if (method === "stripe") {
      try {
        const response = await axios.post(
          backend_Url + "/api/order/stripe",
          orderData,
          { headers: { token } }
        );
        if (response.data.success) {
          const { session_url } = response.data;
          window.location.replace(session_url);
        } else {
          toast.error(response.data.message || "Something went wrong");
          setSubmitting(false);
        }
      } catch (error) {
        console.log(error);
        toast.error(error.response?.data?.message || "Something went wrong");
        setSubmitting(false);
      }
    } else {
      try {
        await placeOrder({ ...orderData, payment: false });
      } catch (error) {
        console.error("Error placing order:", error);
        toast.error("Failed to place order");
      } finally {
        setSubmitting(false);
      }
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 transition-colors";

  return (
    <div className="border-t border-gray-200 pt-8 pb-16 min-h-[80vh]">
      {/* Page Header & Checkout Steps */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <div className="text-2xl">
            <Title text1={"SECURE"} text2={"CHECKOUT"} />
          </div>
          <p className="text-sm text-gray-500 -mt-2">
            Complete your delivery details and payment method to place your order.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-xs font-medium text-gray-500">
          <button
            type="button"
            onClick={() => navigate("/cart")}
            className="flex items-center gap-1.5 text-gray-700 hover:text-black cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-gray-900 text-white flex items-center justify-center text-[10px]">
              1
            </span>
            <span>Cart</span>
          </button>
          <span className="w-6 h-px bg-gray-300" />
          <div className="flex items-center gap-1.5 text-gray-900 font-semibold">
            <span className="w-5 h-5 rounded-full bg-black text-white flex items-center justify-center text-[10px]">
              2
            </span>
            <span>Checkout</span>
          </div>
          <span className="w-6 h-px bg-gray-300" />
          <div className="flex items-center gap-1.5 text-gray-400">
            <span className="w-5 h-5 rounded-full border border-gray-300 flex items-center justify-center text-[10px]">
              3
            </span>
            <span>Confirmed</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={onSubmitHandler}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Column: Address + Payment */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
          {/* Step 1: Delivery Information */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-black text-white text-xs font-semibold flex items-center justify-center">
                1
              </span>
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Delivery Address
                </h2>
                <p className="text-xs text-gray-500">
                  Where should we deliver your order?
                </p>
              </div>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    onChange={onChangeHandler}
                    name="firstName"
                    value={formData.firstName}
                    className={inputClass}
                    type="text"
                    placeholder="John"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    onChange={onChangeHandler}
                    name="lastName"
                    value={formData.lastName}
                    className={inputClass}
                    type="text"
                    placeholder="Doe"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    className={inputClass}
                    onChange={onChangeHandler}
                    name="email"
                    value={formData.email}
                    type="email"
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    className={inputClass}
                    onChange={onChangeHandler}
                    name="phone"
                    value={formData.phone}
                    type="tel"
                    placeholder="9876543210"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Street Address / Flat / Landmark <span className="text-red-500">*</span>
                </label>
                <input
                  className={inputClass}
                  onChange={onChangeHandler}
                  name="street"
                  value={formData.street}
                  type="text"
                  placeholder="House no., Building name, Street, Area"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    className={inputClass}
                    onChange={onChangeHandler}
                    name="city"
                    value={formData.city}
                    type="text"
                    placeholder="Mumbai"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    className={inputClass}
                    onChange={onChangeHandler}
                    name="state"
                    value={formData.state}
                    type="text"
                    placeholder="Maharashtra"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Zip / Postal Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    className={inputClass}
                    onChange={onChangeHandler}
                    name="zipcode"
                    value={formData.zipcode}
                    type="number"
                    placeholder="400001"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Country <span className="text-red-500">*</span>
                  </label>
                  <input
                    className={inputClass}
                    onChange={onChangeHandler}
                    name="country"
                    value={formData.country}
                    type="text"
                    placeholder="India"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Payment Method */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-black text-white text-xs font-semibold flex items-center justify-center">
                2
              </span>
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Payment Method
                </h2>
                <p className="text-xs text-gray-500">
                  Choose a convenient way to pay for your order.
                </p>
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setMethod("stripe")}
                className={`text-left flex items-start gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  method === "stripe"
                    ? "border-black bg-gray-50 shadow-xs"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    method === "stripe" ? "border-black" : "border-gray-300"
                  }`}
                >
                  {method === "stripe" && (
                    <span className="w-2 h-2 rounded-full bg-black" />
                  )}
                </span>
                <div className="min-w-0">
                  <img
                    className="h-5 mb-1.5"
                    src={assets.stripe_logo}
                    alt="Stripe"
                  />
                  <p className="text-xs text-gray-500">
                    Cards, Wallets & Online Payment (Secured by Stripe)
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMethod("cod")}
                className={`text-left flex items-start gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  method === "cod"
                    ? "border-black bg-gray-50 shadow-xs"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    method === "cod" ? "border-black" : "border-gray-300"
                  }`}
                >
                  {method === "cod" && (
                    <span className="w-2 h-2 rounded-full bg-black" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 mb-1">
                    Cash on Delivery
                  </p>
                  <p className="text-xs text-gray-500">
                    Pay with cash or UPI when your parcel arrives
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Order Summary */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6">
          <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">
                Order Summary
              </h2>
              <span className="text-xs font-medium text-gray-600 bg-white border border-gray-200 px-2.5 py-0.5 rounded-full">
                {cartPreviewItems.reduce((acc, i) => acc + i.quantity, 0)} items
              </span>
            </div>

            {/* Cart Items Mini List */}
            <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 px-6">
              {cartPreviewItems.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-gray-500 mb-3">Your cart is empty.</p>
                  <button
                    type="button"
                    onClick={() => navigate("/collection")}
                    className="text-xs font-semibold text-gray-900 underline cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                cartPreviewItems.map((item, idx) => (
                  <div
                    key={`${item._id}-${item.size}-${idx}`}
                    className="py-3.5 flex items-center gap-3"
                  >
                    <div className="relative w-14 h-14 rounded-lg border border-gray-200 bg-gray-50 shrink-0 overflow-hidden">
                      <img
                        src={item.image?.[0]}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gray-900 text-white text-[10px] font-semibold flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Size: {item.size} × {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 shrink-0">
                      {currency}
                      {item.price * item.quantity}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="p-6 border-t border-gray-200 bg-gray-50/60 space-y-3">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium text-gray-900">
                  {currency}
                  {subtotal}.00
                </span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Shipping Fee</span>
                <span className="font-medium text-gray-900">
                  {currency}
                  {delivery_fee}.00
                </span>
              </div>
              <div className="border-t border-gray-200 pt-3 flex justify-between items-baseline">
                <span className="text-base font-semibold text-gray-900">
                  Order Total
                </span>
                <span className="text-xl font-bold text-gray-900">
                  {currency}
                  {total}.00
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting || cartPreviewItems.length === 0}
                className="w-full mt-2 py-3.5 px-6 rounded-lg bg-black text-white text-sm font-semibold uppercase tracking-wide hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Placing Order...
                  </>
                ) : method === "stripe" ? (
                  "Proceed to Payment"
                ) : (
                  "Place Order"
                )}
              </button>

              <div className="pt-2 flex flex-col gap-1.5 text-[11px] text-gray-500">
                <p className="flex items-center gap-2">
                  <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  100% Secure Checkout & Original Products
                </p>
                <p className="flex items-center gap-2">
                  <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Easy 7-Day Replacement Guarantee
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PlaceOrder;
