import React, { useRef, useState } from "react";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  Factory,
  PackageCheck,
  TrendingUp,
  Truck,
} from "lucide-react";
import { useStore } from "../store/StoreContext";
import { BulkInquiryRecord } from "../types/store";

export const PryloBulkView: React.FC = () => {
  const { bulkProgram, districts, selectedDistrict, submitBulkInquiry, navigate } = useStore();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [businessOrCustomerName, setBusinessOrCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState(selectedDistrict.name);
  const [productOrCategory, setProductOrCategory] = useState(
    bulkProgram.slabs[0]?.name || "NaattuMart Instant Masala Powders"
  );
  const [estimatedQuantity, setEstimatedQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<BulkInquiryRecord | null>(null);

  const benefits = [
    {
      icon: Factory,
      title: "Factory-Direct Rates",
      desc: "Source directly at wholesale mill & workshop prices with zero middlemen.",
    },
    {
      icon: Truck,
      title: "All-Kerala 14-District Delivery",
      desc: "Scheduled bulk dispatch from Kasaragod to Thiruvananthapuram.",
    },
    {
      icon: PackageCheck,
      title: "Low MOQ Starter Packs",
      desc: "Start your shop or home business with low minimum order quantities.",
    },
    {
      icon: TrendingUp,
      title: "High Reseller Margin",
      desc: "Earn 32%–42% retail margins on fast-moving everyday Kerala goods.",
    },
  ];

  const handleRequestQuote = (slabName: string) => {
    setProductOrCategory(slabName);
    setSubmittedRecord(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (businessOrCustomerName.trim().length < 2) {
      setFormError("Please enter your business or full name.");
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setFormError("Please enter a valid 10-digit mobile or WhatsApp number.");
      return;
    }
    if (!estimatedQuantity.trim()) {
      setFormError("Please enter your estimated bulk quantity (e.g. 25 kg or 30 sets).");
      return;
    }

    setFormError(null);
    const created = submitBulkInquiry({
      businessOrCustomerName: businessOrCustomerName.trim(),
      phone: phone.trim(),
      district,
      productOrCategory,
      estimatedQuantity: estimatedQuantity.trim(),
      notes: notes.trim(),
    });
    setSubmittedRecord(created);
    setBusinessOrCustomerName("");
    setPhone("");
    setEstimatedQuantity("");
    setNotes("");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pt-4 pb-24 space-y-5">
      {/* Luxury Butterscotch & Cream Header Hero */}
      <section className="rounded-2xl bg-gradient-to-br from-[#B46928] via-[#96531B] to-[#3B2413] border border-[#EAD5C3]/40 p-5 sm:p-6 text-white shadow-md">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#2D1E12]/75 border border-[#F7E6D7]/30 text-[11px] font-extrabold tracking-wide text-[#F7E6D7] mb-2">
          <Boxes className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>{bulkProgram.badgeText}</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight text-white max-w-2xl text-balance">
          {bulkProgram.heroHeadline}
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#FDF9F5]/95 mt-2 max-w-2xl leading-relaxed">
          {bulkProgram.heroDescription}
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FDF9F5] text-[#2D1E12] text-xs sm:text-sm font-extrabold shadow-sm"
          >
            <span>Submit Bulk Inquiry</span>
            <ArrowRight className="w-4 h-4 text-[#B46928]" strokeWidth={2.6} />
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: "home" })}
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-[#2D1E12]/55 border border-[#F7E6D7]/30 text-[#FDF9F5] text-xs sm:text-sm font-bold"
          >
            Back to Storefront
          </button>
        </div>
      </section>

      {/* 4 Business & Reseller Benefits */}
      <section aria-label="Reseller Benefits" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {benefits.map((b) => {
          const Icon = b.icon;
          return (
            <div
              key={b.title}
              className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-3.5 sm:p-4 space-y-2"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--prylo-surface)] text-[var(--prylo-primary)] flex items-center justify-center border border-[var(--prylo-border)]">
                <Icon className="w-5 h-5" strokeWidth={2.4} />
              </div>
              <h2 className="text-sm font-extrabold text-[var(--prylo-text)] leading-snug">
                {b.title}
              </h2>
              <p className="text-xs font-medium text-[var(--prylo-text-muted)] leading-relaxed">
                {b.desc}
              </p>
            </div>
          );
        })}
      </section>

      {/* Tiered Factory Wholesale Pricing */}
      <section aria-label="Tiered Factory Wholesale Pricing" className="space-y-3">
        <div>
          <h2 className="text-[17px] sm:text-xl font-extrabold tracking-tight text-[var(--prylo-text)]">
            Factory Wholesale Rate Card ({bulkProgram.slabs.length} Product Lines)
          </h2>
          <p className="text-xs sm:text-[13px] font-semibold text-[var(--prylo-text-muted)]">
            Higher quantity tiers unlock deeper per-unit factory margins
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {bulkProgram.slabs.map((slab) => (
            <div
              key={slab.id}
              className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-extrabold text-[var(--prylo-primary-hover)]">
                    {slab.category} · MOQ {slab.moqLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#EAF6EE] border border-[#B7E1C4] text-[11px] font-extrabold text-[#155734] tabular-nums">
                    ~{slab.marginPct}% Margin
                  </span>
                </div>

                <h3 className="text-[15px] font-extrabold text-[var(--prylo-text)] leading-snug">
                  {slab.name}
                </h3>

                <div className="text-xs font-bold text-[var(--prylo-text-muted)] tabular-nums">
                  Standard Retail ({slab.unitLabel}):{" "}
                  <span className="line-through decoration-2">₹{slab.retailPrice}</span>
                </div>

                {/* 3 Tiered Price Slabs */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {slab.tiers.map((tier) => (
                    <div
                      key={tier.minQtyLabel}
                      className="rounded-xl bg-[var(--prylo-surface)]/75 border border-[var(--prylo-border)] p-2 text-center"
                    >
                      <div className="text-[10.5px] font-bold text-[var(--prylo-text-muted)] truncate">
                        {tier.minQtyLabel}
                      </div>
                      <div className="text-sm sm:text-base font-extrabold tabular-nums text-[var(--prylo-text)] mt-0.5">
                        ₹{tier.unitPrice}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRequestQuote(slab.name)}
                className="w-full h-10 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] text-[var(--prylo-on-primary)] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
              >
                <span>Request Bulk Quote</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.6} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Bulk Inquiry / Order Request Form */}
      <section aria-label="Quick Bulk Inquiry Form" className="pt-1">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-4 sm:p-5 space-y-3.5 scroll-mt-20"
        >
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[var(--prylo-text)]">
              Quick Bulk Inquiry &amp; Wholesale Order Request
            </h2>
            <p className="text-xs font-semibold text-[var(--prylo-text-muted)] mt-0.5">
              Our Kerala B2B desk responds with GST invoice &amp; dispatch schedule
            </p>
          </div>

          {submittedRecord && (
            <div className="p-4 rounded-xl bg-[#EAF6EE] border border-[#B7E1C4] text-[#155734] space-y-1">
              <div className="flex items-center gap-2 text-sm font-extrabold">
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                <span className="tabular-nums">
                  Bulk Request Saved (#{submittedRecord.id})
                </span>
              </div>
              <p className="text-xs font-semibold">
                {submittedRecord.productOrCategory} ({submittedRecord.estimatedQuantity}) for{" "}
                {submittedRecord.district}. You can inspect all requests in the Master Admin Panel.
              </p>
            </div>
          )}

          {formError && (
            <div className="p-3 rounded-xl bg-[#FDF2F2] border border-[#F5C2C0] text-xs font-bold text-[#8B1E19]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold text-[var(--prylo-text)] mb-1">
                Business / Customer Name
              </label>
              <input
                type="text"
                required
                value={businessOrCustomerName}
                onChange={(e) => setBusinessOrCustomerName(e.target.value)}
                placeholder="e.g. Malabar Traders / Ananya Nair"
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-semibold text-[var(--prylo-text)]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[var(--prylo-text)] mb-1">
                Phone / WhatsApp Number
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
                Kerala District (14 Districts)
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-bold text-[var(--prylo-text)]"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.deliveryEta})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[var(--prylo-text)] mb-1">
                Selected Product / Category
              </label>
              <select
                value={productOrCategory}
                onChange={(e) => setProductOrCategory(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-bold text-[var(--prylo-text)]"
              >
                {bulkProgram.slabs.map((slab) => (
                  <option key={slab.id} value={slab.name}>
                    {slab.name}
                  </option>
                ))}
                <option value="Mixed Store Starter Assortment (All Categories)">
                  Mixed Store Starter Assortment (All Categories)
                </option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[var(--prylo-text)] mb-1">
              Estimated Bulk Quantity
            </label>
            <input
              type="text"
              required
              value={estimatedQuantity}
              onChange={(e) => setEstimatedQuantity(e.target.value)}
              placeholder="e.g. 50 Packs Majboos Masala, 20 Jars Wayanad Honey, or 30 Lighters"
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-semibold text-[var(--prylo-text)]"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[var(--prylo-text)] mb-1">
              Notes / Packaging Instructions (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any custom pack size, private label, or preferred delivery timing"
              className="w-full p-3 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-semibold text-[var(--prylo-text)]"
            />
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] text-[var(--prylo-on-primary)] font-extrabold text-sm shadow-sm"
          >
            Submit Bulk Inquiry
          </button>
        </form>
      </section>
    </div>
  );
};
