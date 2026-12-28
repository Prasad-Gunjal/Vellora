import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import axios from "axios";
import { toast } from "react-toastify";

const readStoredUser = () => {
  try {
    const stored = localStorage.getItem("user");
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    if (parsed?.name || parsed?.email) return parsed;
    return null;
  } catch {
    return null;
  }
};

const Profile = () => {
  const { token, navigate, backend_Url, getCartCount } = useContext(ShopContext);
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(!readStoredUser());
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "India",
  });

  const hydrateForm = (u) => {
    setFormData({
      name: u?.name || "",
      phone: u?.phone || "",
      street: u?.address?.street || "",
      city: u?.address?.city || "",
      state: u?.address?.state || "",
      zipcode: u?.address?.zipcode || "",
      country: u?.address?.country || "India",
    });
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const initial = readStoredUser();
    if (initial) hydrateForm(initial);

    const loadProfile = async () => {
      try {
        const response = await axios.post(
          `${backend_Url}/api/user/profile`,
          {},
          { headers: { token } }
        );

        if (response.data.success) {
          setUser(response.data.user);
          hydrateForm(response.data.user);
          localStorage.setItem("user", JSON.stringify(response.data.user));
        } else if (!readStoredUser()) {
          toast.error(response.data.message || "Could not load profile");
        }
      } catch (error) {
        if (!readStoredUser()) {
          toast.error(error.response?.data?.message || "Could not load profile");
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [token, navigate, backend_Url]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zipcode: formData.zipcode,
          country: formData.country || "India",
        },
      };

      const response = await axios.post(
        `${backend_Url}/api/user/profile/update`,
        payload,
        { headers: { token } }
      );

      if (response.data.success) {
        setUser(response.data.user);
        hydrateForm(response.data.user);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        setEditing(false);
        toast.success("Profile & delivery address saved!");
      } else {
        toast.error(response.data.message || "Failed to save profile");
      }
    } catch (error) {
      console.error("Profile update failed:", error);
      const status = error.response?.status;
      const msg =
        error.response?.data?.message ||
        (status === 404
          ? "Profile update API not active yet. Please restart your backend server."
          : !error.response
          ? "Cannot reach backend server. Make sure it is running on port 5000."
          : "Failed to save profile");
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (!token || (loading && !user)) {
    return (
      <div className="border-t border-gray-200 pt-14 pb-20 min-h-[60vh]">
        <div className="text-2xl mb-6">
          <Title text1={"MY"} text2={"PROFILE"} />
        </div>
        <p className="text-sm text-gray-500">Loading your profile...</p>
      </div>
    );
  }

  const hasAddress = Boolean(
    user?.address?.street || user?.address?.city || user?.address?.zipcode
  );

  const inputClass =
    "w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg bg-white text-gray-900 focus:border-black focus:outline-none focus:ring-1 focus:ring-black transition-colors";

  return (
    <div className="border-t border-gray-200 pt-10 pb-20 min-h-[75vh]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="text-2xl">
            <Title text1={"MY"} text2={"PROFILE"} />
          </div>
          <p className="text-sm text-gray-500 -mt-2">
            Manage your account information, mobile number, and default delivery address.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (editing) hydrateForm(user);
            setEditing((prev) => !prev);
          }}
          className={`self-start sm:self-auto px-5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
            editing
              ? "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
              : "bg-black text-white hover:bg-gray-800"
          }`}
        >
          {editing ? "Cancel Edit" : "Edit Profile & Address"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Account Summary Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center shadow-2xs">
            <div className="w-20 h-20 mx-auto rounded-full bg-black text-white flex items-center justify-center text-2xl font-bold mb-4">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
            <h2 className="text-lg font-bold text-gray-900">{user?.name || "Customer"}</h2>
            <p className="text-sm text-gray-500 break-all">{user?.email || "—"}</p>
            {user?.phone && (
              <p className="text-xs font-medium text-gray-700 mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 border border-gray-200">
                📞 {user.phone}
              </p>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-2xs flex flex-col gap-2">
            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="w-full text-left px-4 py-3 rounded-xl hover:bg-gray-50 flex items-center justify-between text-sm font-medium text-gray-800 cursor-pointer transition-colors"
            >
              <span>My Orders & Tracking</span>
              <span className="text-gray-400">→</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="w-full text-left px-4 py-3 rounded-xl hover:bg-gray-50 flex items-center justify-between text-sm font-medium text-gray-800 cursor-pointer transition-colors"
            >
              <span>Shopping Cart ({getCartCount()})</span>
              <span className="text-gray-400">→</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/collection")}
              className="w-full text-left px-4 py-3 rounded-xl hover:bg-gray-50 flex items-center justify-between text-sm font-medium text-gray-800 cursor-pointer transition-colors"
            >
              <span>Browse Collection</span>
              <span className="text-gray-400">→</span>
            </button>
          </div>
        </div>

        {/* Right Details / Edit Form */}
        <div className="lg:col-span-8">
          {!editing ? (
            <div className="space-y-6">
              {/* Personal Details */}
              <div className="bg-white border border-gray-200 rounded-2xl shadow-2xs overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                  <h3 className="text-base font-semibold text-gray-900">
                    Account Information
                  </h3>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                      Full Name
                    </p>
                    <p className="text-base font-semibold text-gray-900 mt-1">
                      {user?.name || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                      Email Address
                    </p>
                    <p className="text-base font-semibold text-gray-900 mt-1 break-all">
                      {user?.email || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                      Mobile Number
                    </p>
                    <p className="text-base font-semibold text-gray-900 mt-1">
                      {user?.phone || (
                        <button
                          type="button"
                          onClick={() => setEditing(true)}
                          className="text-sm font-medium text-gray-500 underline hover:text-black cursor-pointer"
                        >
                          + Add mobile number
                        </button>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="bg-white border border-gray-200 rounded-2xl shadow-2xs overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-base font-semibold text-gray-900">
                    Default Delivery Address
                  </h3>
                  {hasAddress && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Auto-fills at checkout
                    </span>
                  )}
                </div>
                <div className="p-6">
                  {hasAddress ? (
                    <div className="text-sm text-gray-700 leading-relaxed space-y-1">
                      <p className="text-base font-semibold text-gray-900">
                        {user.name}
                      </p>
                      <p>{user.address.street}</p>
                      <p>
                        {user.address.city}
                        {user.address.state ? `, ${user.address.state}` : ""}{" "}
                        {user.address.zipcode}
                      </p>
                      <p>{user.address.country || "India"}</p>
                      {user.phone && (
                        <p className="pt-2 text-xs font-semibold text-gray-800">
                          Mobile: {user.phone}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6 bg-gray-50 border border-dashed border-gray-300 rounded-xl">
                      <p className="text-sm text-gray-600 mb-3">
                        No delivery address saved yet. Add one for faster checkout.
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditing(true)}
                        className="px-5 py-2 rounded-lg bg-black text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer"
                      >
                        + Add Delivery Address
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSave}
              className="bg-white border border-gray-200 rounded-2xl shadow-2xs overflow-hidden"
            >
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                <h3 className="text-base font-semibold text-gray-900">
                  Update Profile & Delivery Address
                </h3>
                <p className="text-xs text-gray-500">
                  Changes will be used automatically during checkout.
                </p>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, name: e.target.value }))
                      }
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, phone: e.target.value }))
                      }
                      placeholder="10-digit mobile number"
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Street Address / House No. / Landmark <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.street}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, street: e.target.value }))
                    }
                    placeholder="Flat 201, Main Road, Near Station"
                    className={inputClass}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, city: e.target.value }))
                      }
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      State <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, state: e.target.value }))
                      }
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Pin / Zip Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.zipcode}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, zipcode: e.target.value }))
                      }
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Country <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.country}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, country: e.target.value }))
                      }
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      hydrateForm(user);
                      setEditing(false);
                    }}
                    className="px-5 py-2.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-lg bg-black text-white text-xs font-semibold uppercase tracking-wide hover:bg-gray-800 cursor-pointer disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
