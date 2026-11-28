import React, { useState } from "react";
import { CheckCircle2, Heart, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { OrderRecord } from "../types/store";
import { ProductImage } from "./ProductImage";

export const CartCheckoutView: React.FC = () => {
  const {
    cart,
    products,
    districts,
    selectedDistrict,
    updateCartQty,
    removeFromCart,
    toggleWishlist,
    wishlistIds,
    placeOrder,
    navigate,
  } = useStore();

  const [step, setStep] = useState<"cart" | "checkout" | "confirmed">("cart");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [pincode, setPincode] = useState("");
  const [districtName, setDistrictName] = useState(selectedDistrict.name);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const activeDistrict =
    districts.find((d) => d.name === districtName) || selectedDistrict;
  const deliveryFee =
    subtotal === 0 || subtotal >= activeDistrict.freeDeliveryAbove
      ? 0
      : activeDistrict.deliveryFee;
  const grandTotal = subtotal + deliveryFee;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customerName.trim().length < 2) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setFormError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (addressLine.trim().length < 6) {
      setFormError("Please enter your complete house / street address.");
      return;
    }
    if (!/^6\d{5}$/.test(pincode.trim())) {
      setFormError("Please enter a valid 6-digit Kerala pincode (starts with 6).");
      return;
    }

    setFormError(null);
    const order = placeOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      addressLine: addressLine.trim(),
      pincode: pincode.trim(),
      district: districtName,
    });
    setConfirmedOrder(order);
    setStep("confirmed");
  };

  if (step === "confirmed" && confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-24 space-y-4">
        <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-6 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#EAF6EE] text-[#1F6E43] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" strokeWidth={2.5} />
          </div>
          <div className="text-xs font-extrabold text-[var(--prylo-primary)] tabular-nums">
            Order #{confirmedOrder.id}
          </div>
          <h1 className="text-xl font-extrabold text-[var(--prylo-text)]">
            Order Placed Successfully
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-[var(--prylo-text-muted)]">
            {confirmedOrder.status}
          </p>

          <div className="text-left rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] p-4 space-y-2 mt-3">
            <div className="text-xs font-extrabold text-[var(--prylo-text)]">
              Delivering To: {confirmedOrder.address.customerName} ({confirmedOrder.address.phone})
            </div>
            <div className="text-xs font-semibold text-[var(--prylo-text-muted)]">
              {confirmedOrder.address.addressLine}, {confirmedOrder.address.district}, Kerala –{" "}
              {confirmedOrder.address.pincode}
            </div>
            <div className="pt-2 border-t border-[var(--prylo-border)] flex justify-between text-sm font-extrabold text-[var(--prylo-text)]">
              <span>Total Payable (Cash / UPI on Delivery)</span>
              <span className="tabular-nums text-[var(--prylo-primary)]">
                ₹{confirmedOrder.total}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <a
              href={`https://wa.me/918779547288?text=${encodeURIComponent(
                `Hello Prylo! Order #${confirmedOrder.id}\n` +
                  confirmedOrder.items
                    .map(
                      (it) =>
                        `• ${it.quantity}× ${it.name} (${it.variantLabel}) - ₹${
                          it.unitPrice * it.quantity
                        }`
                    )
                    .join("\n") +
                  `\nDelivery: ${confirmedOrder.address.district} (${confirmedOrder.address.pincode})\nTotal: ₹${confirmedOrder.total}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-12 px-4 rounded-xl bg-[#1F6E43] hover:bg-[#155734] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={2.4} />
              <span>Send on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => navigate({ view: "account", section: "orders" })}
              className="flex-1 h-12 rounded-xl bg-[var(--prylo-surface)] text-[var(--prylo-text)] font-extrabold text-sm"
            >
              View My Orders
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: "home" })}
              className="flex-1 h-12 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] font-extrabold text-sm"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 pt-10 pb-24 text-center">
        <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-8 space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[var(--prylo-surface)] text-[var(--prylo-primary)] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" strokeWidth={2.2} />
          </div>
          <h1 className="text-lg font-extrabold text-[var(--prylo-text)]">
            Your Prylo Cart is Empty
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-[var(--prylo-text-muted)]">
            Explore Nattu Mart masalas, Real Wayanad Honey, portable lighters, Gift Chocolate, and wellness balms.
          </p>
          <button
            type="button"
            onClick={() => navigate({ view: "home" })}
            className="mt-2 px-5 py-3 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-sm font-extrabold"
          >
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 pt-4 pb-28 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-[var(--prylo-text)]">
          {step === "cart" ? `Your Cart (${cart.length})` : "Delivery Address & Confirm"}
        </h1>
        {step === "checkout" && (
          <button
            type="button"
            onClick={() => setStep("cart")}
            className="text-xs font-extrabold text-[var(--prylo-primary)]"
          >
            Edit Cart
          </button>
        )}
      </div>

      {step === "cart" ? (
        <>
          <div className="space-y-2.5">
            {cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              if (!prod) return null;
              const isSaved = wishlistIds.includes(prod.id);

              return (
                <div
                  key={item.cartItemId}
                  className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-3 flex gap-3"
                >
                  <button
                    type="button"
                    onClick={() => navigate({ view: "product", productId: prod.id })}
                    className="w-20 h-20 rounded-xl overflow-hidden bg-[var(--prylo-surface)] shrink-0"
                  >
                    <ProductImage src={prod.image} alt={prod.name} className="w-full h-full" />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate({ view: "product", productId: prod.id })}
                        className="text-sm font-extrabold text-[var(--prylo-text)] text-left line-clamp-1"
                      >
                        {prod.name}
                      </button>
                      <div className="text-xs font-bold text-[var(--prylo-text-muted)] mt-0.5">
                        {item.variantLabel}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-2">
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span className="inline-flex items-baseline tabular-nums text-[var(--prylo-text)]">
                          <span className="text-xs font-extrabold relative -top-0.5 mr-0.5">₹</span>
                          <span className="text-[18px] font-extrabold leading-none tracking-tight">
                            {item.unitPrice * item.quantity}
                          </span>
                        </span>
                        {item.unitMrp > item.unitPrice && (
                          <span className="text-xs font-bold tabular-nums line-through decoration-2 text-[var(--prylo-text-muted)]">
                            ₹{item.unitMrp * item.quantity}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center rounded-xl border border-[var(--prylo-border)] bg-[var(--prylo-bg)] h-9">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartItemId, -1)}
                            aria-label="Decrease quantity"
                            className="w-9 h-full flex items-center justify-center text-[var(--prylo-text)]"
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </button>
                          <span className="w-6 text-center text-xs font-extrabold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartItemId, 1)}
                            aria-label="Increase quantity"
                            className="w-9 h-full flex items-center justify-center text-[var(--prylo-text)]"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (!isSaved) toggleWishlist(prod.id);
                            removeFromCart(item.cartItemId);
                          }}
                          aria-label="Save to wishlist"
                          className="w-9 h-9 rounded-xl border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-primary)]"
                        >
                          <Heart
                            className="w-4 h-4"
                            fill={isSaved ? "currentColor" : "none"}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          aria-label="Remove item"
                          className="w-9 h-9 rounded-xl border border-[var(--prylo-border)] flex items-center justify-center text-[var(--prylo-text-muted)] hover:text-[#B3261E]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bill Summary */}
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-2">
            <div className="flex justify-between text-xs sm:text-[13px] font-bold text-[var(--prylo-text-muted)]">
              <span>Items Subtotal</span>
              <span className="tabular-nums font-extrabold text-[var(--prylo-text)]">₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-xs sm:text-[13px] font-bold text-[var(--prylo-text-muted)]">
              <span>Kerala Delivery ({activeDistrict.name})</span>
              <span className="tabular-nums font-extrabold text-[var(--prylo-text)]">
                {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
              </span>
            </div>
            {deliveryFee > 0 && (
              <p className="text-xs font-extrabold text-[var(--prylo-primary-hover)]">
                Add ₹{activeDistrict.freeDeliveryAbove - subtotal} more for FREE delivery to{" "}
                {activeDistrict.name}
              </p>
            )}
            <div className="pt-2.5 border-t border-[var(--prylo-border)] flex justify-between items-baseline text-base font-extrabold text-[var(--prylo-text)]">
              <span>Order Total</span>
              <span className="text-xl tabular-nums font-extrabold text-[var(--prylo-text)]">
                ₹{grandTotal}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setStep("checkout")}
              className="w-full h-12 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] text-[var(--prylo-on-primary)] font-extrabold text-sm shadow-sm"
            >
              Proceed to Delivery Address · ₹{grandTotal}
            </button>
            <a
              href={`https://wa.me/918779547288?text=${encodeURIComponent(
                `Hello Prylo! I would like to place an order:\n` +
                  cart
                    .map((item) => {
                      const prod = products.find((p) => p.id === item.productId);
                      return `• ${item.quantity}× ${prod?.name || item.productId} (${item.variantLabel}) - ₹${
                        item.unitPrice * item.quantity
                      }`;
                    })
                    .join("\n") +
                  `\nDelivery District: ${activeDistrict.name}\nTotal: ₹${grandTotal}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 rounded-xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] hover:border-[var(--prylo-primary)] text-[var(--prylo-text)] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#B46928]" strokeWidth={2.4} />
              <span>Order via WhatsApp (+91 8779547288)</span>
            </a>
          </div>
        </>
      ) : (
        <form
          onSubmit={handleCheckoutSubmit}
          className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 sm:p-5 space-y-3.5"
        >
          {formError && (
            <div className="p-3 rounded-xl bg-[#FDF2F2] border border-[#F5C2C0] text-xs font-bold text-[#8B1E19]">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold text-[var(--prylo-text)] mb-1">
              Customer Name
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Arjun Menon"
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-semibold text-[var(--prylo-text)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold text-[var(--prylo-text)] mb-1">
                Mobile Number (10 digits)
              </label>
              <input
                type="tel"
                required
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="9876543210"
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-semibold tabular-nums text-[var(--prylo-text)]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[var(--prylo-text)] mb-1">
                Kerala District
              </label>
              <select
                value={districtName}
                onChange={(e) => setDistrictName(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-bold text-[var(--prylo-text)]"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.deliveryEta})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[var(--prylo-text)] mb-1">
              Full Address (House Name, Street, Landmark)
            </label>
            <textarea
              required
              rows={2}
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="House No, Street, Post Office"
              className="w-full p-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-semibold text-[var(--prylo-text)]"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[var(--prylo-text)] mb-1">
              Kerala Pincode
            </label>
            <input
              type="text"
              required
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
              placeholder="682001"
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-semibold tabular-nums text-[var(--prylo-text)]"
            />
          </div>

          <div className="pt-2 border-t border-[var(--prylo-border)] flex items-center justify-between text-sm font-extrabold text-[var(--prylo-text)]">
            <span>Total Payable</span>
            <span className="text-lg tabular-nums text-[var(--prylo-primary)]">₹{grandTotal}</span>
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] text-[var(--prylo-on-primary)] font-extrabold text-sm shadow-sm"
          >
            Place Order · ₹{grandTotal}
          </button>
        </form>
      )}
    </div>
  );
};
