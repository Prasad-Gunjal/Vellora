import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { toast } from "react-toastify";

const Login = () => {
  const { token, setToken, navigate } = useContext(ShopContext);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "India",
  });
  const [currentState, setCurrentState] = useState("Login");
  const [submitting, setSubmitting] = useState(false);
  const backend_URL = (import.meta.env.VITE_BACKEND_URL || "http://localhost:5000").trim().replace(/\/+$/, "");

  const handleAddressChange = (e) => {
    const { name: field, value } = e.target;
    setAddress((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (currentState === "Sign Up") {
        const response = await axios.post(backend_URL + "/api/user/register", {
          name,
          email,
          password,
          phone,
          address,
        });

        if (response.data.success) {
          setToken(response.data.token);
          localStorage.setItem("token", response.data.token);
          if (response.data.user) {
            localStorage.setItem("user", JSON.stringify(response.data.user));
          }
          toast.success("Account created successfully!");
        } else {
          toast.error(response.data.message);
        }
      } else {
        const response = await axios.post(
          backend_URL + "/api/user/login",
          { email, password },
          { headers: { token } }
        );
        if (response.data.success) {
          setToken(response.data.token);
          localStorage.setItem("token", response.data.token);
          if (response.data.user) {
            localStorage.setItem("user", JSON.stringify(response.data.user));
          }
          toast.success("Welcome back!");
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (token) {
      navigate("/");
    }
  }, [token, navigate]);

  const inputClass =
    "w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg bg-white text-gray-800 placeholder:text-gray-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black transition-colors";

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-2 border-t border-gray-200">
      <form
        onSubmit={onSubmitHandler}
        className={`w-full ${
          currentState === "Sign Up" ? "max-w-lg" : "max-w-md"
        } bg-white border border-gray-200 rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col gap-4 text-gray-700 transition-all`}
      >
        <div className="text-center mb-2">
          <div className="inline-flex items-center gap-2.5">
            <p className="prata-regular text-3xl text-gray-900">{currentState}</p>
            <hr className="border-none h-[1.5px] w-8 bg-gray-800" />
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1.5">
            {currentState === "Login"
              ? "Sign in to track orders, save addresses, and shop faster."
              : "Create your account with delivery details for faster checkout."}
          </p>
        </div>

        {currentState === "Sign Up" && (
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              onChange={(e) => setName(e.target.value)}
              value={name}
              type="text"
              className={inputClass}
              placeholder="Enter your full name"
              required
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            className={inputClass}
            placeholder="you@example.com"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Password <span className="text-red-500">*</span>
          </label>
          <input
            type="password"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            className={inputClass}
            placeholder={
              currentState === "Sign Up" ? "Minimum 8 characters" : "Enter your password"
            }
            required
          />
        </div>

        {currentState === "Sign Up" && (
          <div className="pt-2 border-t border-gray-200 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Delivery Contact & Address
            </p>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                onChange={(e) => setPhone(e.target.value)}
                value={phone}
                className={inputClass}
                placeholder="10-digit mobile number"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Street Address / Flat / Area <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="street"
                onChange={handleAddressChange}
                value={address.street}
                className={inputClass}
                placeholder="House no., Building, Street, Landmark"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="city"
                  onChange={handleAddressChange}
                  value={address.city}
                  className={inputClass}
                  placeholder="Mumbai"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  State <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="state"
                  onChange={handleAddressChange}
                  value={address.state}
                  className={inputClass}
                  placeholder="Maharashtra"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Pin / Zip Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="zipcode"
                  onChange={handleAddressChange}
                  value={address.zipcode}
                  className={inputClass}
                  placeholder="400001"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Country <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="country"
                  onChange={handleAddressChange}
                  value={address.country}
                  className={inputClass}
                  placeholder="India"
                  required
                />
              </div>
            </div>
          </div>
        )}

        <div className="w-full flex justify-between text-xs sm:text-sm text-gray-600 pt-1">
          <p className="cursor-pointer hover:text-black">Forgot Password?</p>
          {currentState === "Login" ? (
            <button
              type="button"
              onClick={() => setCurrentState("Sign Up")}
              className="font-semibold text-gray-900 hover:underline cursor-pointer"
            >
              Create Account
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentState("Login")}
              className="font-semibold text-gray-900 hover:underline cursor-pointer"
            >
              Already have an account?
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 mt-1 rounded-lg bg-black text-white text-sm font-semibold uppercase tracking-wide hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-60"
        >
          {submitting
            ? currentState === "Sign Up"
              ? "Creating Account..."
              : "Signing In..."
            : currentState}
        </button>
      </form>
    </div>
  );
};

export default Login;
