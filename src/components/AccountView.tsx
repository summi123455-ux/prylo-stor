import React, { useState } from "react";
import {
  ChevronRight,
  FileText,
  Heart,
  Package,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useStore } from "../store/StoreContext";
import { ProductCard } from "./ProductCard";

interface AccountViewProps {
  section?: "overview" | "orders" | "wishlist" | "privacy" | "terms" | "refund";
}

export const AccountView: React.FC<AccountViewProps> = ({ section = "overview" }) => {
  const { orders, wishlistIds, products, navigate, deleteAccountData } = useStore();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));

  if (section === "orders") {
    return (
      <div className="max-w-3xl mx-auto px-4 pt-4 pb-24 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-[var(--prylo-text)]">My Orders</h1>
          <button
            type="button"
            onClick={() => navigate({ view: "account", section: "overview" })}
            className="text-xs font-extrabold text-[var(--prylo-primary)]"
          >
            Back to Account
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-8 text-center">
            <p className="text-sm font-bold text-[var(--prylo-text)]">No orders placed yet.</p>
            <button
              type="button"
              onClick={() => navigate({ view: "home" })}
              className="mt-3 px-4 py-2.5 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold tabular-nums text-[var(--prylo-text)]">
                    Order #{order.id}
                  </span>
                  <span className="text-xs font-bold text-[var(--prylo-primary)]">
                    {order.status}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[var(--prylo-text-muted)]">
                  {order.address.customerName} · {order.address.district} ({order.address.pincode})
                </div>
                <div className="divide-y divide-[var(--prylo-border)]/60 pt-1">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="py-1.5 flex justify-between text-xs font-bold">
                      <span className="text-[var(--prylo-text)]">
                        {it.quantity}× {it.name} ({it.variantLabel})
                      </span>
                      <span className="tabular-nums text-[var(--prylo-text)]">
                        ₹{it.unitPrice * it.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-[var(--prylo-border)] flex justify-between text-sm font-extrabold">
                  <span>Total Paid</span>
                  <span className="tabular-nums text-[var(--prylo-primary)]">₹{order.total}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (section === "wishlist") {
    return (
      <div className="max-w-5xl mx-auto px-4 pt-4 pb-24 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-[var(--prylo-text)]">
            Saved Wishlist ({wishlistedProducts.length})
          </h1>
          <button
            type="button"
            onClick={() => navigate({ view: "account", section: "overview" })}
            className="text-xs font-extrabold text-[var(--prylo-primary)]"
          >
            Account
          </button>
        </div>

        {wishlistedProducts.length === 0 ? (
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-8 text-center">
            <p className="text-sm font-bold text-[var(--prylo-text)]">No saved items yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {wishlistedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (section === "privacy" || section === "terms" || section === "refund") {
    const legalContent = {
      privacy: {
        title: "Prylo Privacy Policy",
        body: [
          "Prylo respects your privacy. Delivery details (name, Kerala district, address, and contact number) are collected solely to fulfill orders across the 14 districts of Kerala.",
          "Your cart, wishlist, and test order records are stored locally on your device during this preview. We never sell or share customer data with third-party ad brokers.",
          "You may permanently delete your account data and order history anytime using the 'Delete My Account' option in the Account tab.",
        ],
      },
      terms: {
        title: "Terms & Conditions",
        body: [
          "By placing an order on Prylo, you confirm that your Kerala shipping address and contact details are accurate.",
          "Prices for weight-based items (100g–1kg) are calculated dynamically from the product pack rates shown on each product page.",
          "All orders are subject to local stock availability and weather-safe dispatch across Kerala.",
        ],
      },
      refund: {
        title: "Return & Refund Policy",
        body: [
          "Unopened Nattu Mart masalas, Real Wayanad Honey, Wangprom Phlai Balm, Siang Pure Oil, and sealed Gift Chocolates may be returned within 7 days of delivery if damaged or incorrect.",
          "Portable Gold Bar and Stainless Steel match lighters are covered for prompt replacement within 7 days for transit damage or defects.",
          "Refunds for eligible returns are processed within 3–5 business days to your original payment method or UPI.",
        ],
      },
    }[section];

    return (
      <div className="max-w-2xl mx-auto px-4 pt-4 pb-24 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-[var(--prylo-text)]">{legalContent.title}</h1>
          <button
            type="button"
            onClick={() => navigate({ view: "account", section: "overview" })}
            className="text-xs font-extrabold text-[var(--prylo-primary)]"
          >
            Back
          </button>
        </div>

        <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-5 space-y-3">
          {legalContent.body.map((para, idx) => (
            <p key={idx} className="text-sm font-medium text-[var(--prylo-text)] leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 pt-4 pb-24 space-y-4">
      <div className="rounded-2xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] p-4">
        <h1 className="text-lg font-extrabold text-[var(--prylo-text)]">My Prylo Account</h1>
        <p className="text-xs font-semibold text-[var(--prylo-text-muted)] mt-0.5">
          Orders, saved items &amp; Play Store compliance
        </p>
      </div>

      {/* Orders & Wishlist */}
      <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] divide-y divide-[var(--prylo-border)]/70 overflow-hidden">
        <button
          type="button"
          onClick={() => navigate({ view: "account", section: "orders" })}
          className="w-full min-h-[60px] px-4 flex items-center justify-between text-left hover:bg-[var(--prylo-surface)]/40"
        >
          <div className="flex items-center gap-3">
            <Package className="w-5 h-5 text-[var(--prylo-primary)]" strokeWidth={2.3} />
            <div>
              <div className="text-sm font-extrabold text-[var(--prylo-text)]">My Orders</div>
              <div className="text-xs font-semibold text-[var(--prylo-text-muted)] tabular-nums">
                {orders.length} placed {orders.length === 1 ? "order" : "orders"}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--prylo-text-muted)]" />
        </button>

        <button
          type="button"
          onClick={() => navigate({ view: "account", section: "wishlist" })}
          className="w-full min-h-[60px] px-4 flex items-center justify-between text-left hover:bg-[var(--prylo-surface)]/40"
        >
          <div className="flex items-center gap-3">
            <Heart className="w-5 h-5 text-[var(--prylo-primary)]" strokeWidth={2.3} />
            <div>
              <div className="text-sm font-extrabold text-[var(--prylo-text)]">Wishlist</div>
              <div className="text-xs font-semibold text-[var(--prylo-text-muted)] tabular-nums">
                {wishlistedProducts.length} saved items
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--prylo-text-muted)]" />
        </button>
      </div>

      {/* Play Store Legal & Account Deletion */}
      <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] divide-y divide-[var(--prylo-border)]/70 overflow-hidden">
        <button
          type="button"
          onClick={() => navigate({ view: "account", section: "privacy" })}
          className="w-full min-h-[54px] px-4 flex items-center justify-between text-left hover:bg-[var(--prylo-surface)]/40"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[var(--prylo-primary)]" strokeWidth={2.2} />
            <span className="text-sm font-bold text-[var(--prylo-text)]">Privacy Policy</span>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--prylo-text-muted)]" />
        </button>

        <button
          type="button"
          onClick={() => navigate({ view: "account", section: "terms" })}
          className="w-full min-h-[54px] px-4 flex items-center justify-between text-left hover:bg-[var(--prylo-surface)]/40"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-[var(--prylo-primary)]" strokeWidth={2.2} />
            <span className="text-sm font-bold text-[var(--prylo-text)]">Terms &amp; Conditions</span>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--prylo-text-muted)]" />
        </button>

        <button
          type="button"
          onClick={() => navigate({ view: "account", section: "refund" })}
          className="w-full min-h-[54px] px-4 flex items-center justify-between text-left hover:bg-[var(--prylo-surface)]/40"
        >
          <div className="flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-[var(--prylo-primary)]" strokeWidth={2.2} />
            <span className="text-sm font-bold text-[var(--prylo-text)]">
              Return &amp; Refund Policy
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--prylo-text-muted)]" />
        </button>

        <button
          type="button"
          onClick={() => setShowDeleteModal(true)}
          className="w-full min-h-[54px] px-4 flex items-center justify-between text-left hover:bg-[#FDF2F2]"
        >
          <div className="flex items-center gap-3">
            <Trash2 className="w-5 h-5 text-[#B3261E]" strokeWidth={2.2} />
            <span className="text-sm font-extrabold text-[#B3261E]">Delete My Account</span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#B3261E]" />
        </button>
      </div>

      {/* Delete My Account Confirmation Modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-extrabold text-[var(--prylo-text)]">
              Delete My Account?
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[var(--prylo-text-muted)] leading-relaxed">
              This clears your placed orders, saved wishlist items, and active cart data from this device immediately.
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 h-11 rounded-xl bg-[var(--prylo-surface)] text-[var(--prylo-text)] text-xs font-extrabold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteAccountData();
                  setShowDeleteModal(false);
                }}
                className="flex-1 h-11 rounded-xl bg-[#B3261E] text-white text-xs font-extrabold"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
