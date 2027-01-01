"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ImagePlus, MessageCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useSearchParams } from "next/navigation";
import { SITE_CONFIG } from "@/config/site";
import { getProductBySlug, type ProductCategory } from "@/data/catalog";
import { buildCustomRequestWhatsAppUrl } from "@/lib/whatsapp";

const EASE_BC = [0.22, 1, 0.36, 1] as const;
const MAX_PHOTOS = 3;
const STEP_LABELS = ["Type", "Idea", "Budget", "Details"] as const;

interface SelectedPhoto {
  readonly id: string;
  readonly name: string;
  readonly previewUrl: string;
}

export function CustomWizard() {
  const searchParams = useSearchParams();
  const refSlug = searchParams.get("ref") ?? "";
  const referenceProduct = useMemo(
    () => (refSlug ? getProductBySlug(refSlug) : undefined),
    [refSlug],
  );

  const [step, setStep] = useState(0);
  const [selectedType, setSelectedType] = useState<ProductCategory>(
    referenceProduct?.category ?? "Bracelets",
  );
  const [idea, setIdea] = useState("");
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [budget, setBudget] = useState<string>(SITE_CONFIG.customBudgets[1]);
  const [neededByDate, setNeededByDate] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [formError, setFormError] = useState("");
  const [sentNotice, setSentNotice] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = photoUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files ?? []);
    if (incoming.length === 0) return;

    setPhotos((prev) => {
      const remaining = MAX_PHOTOS - prev.length;
      const accepted = incoming.slice(0, Math.max(0, remaining)).map((file) => {
        const previewUrl = URL.createObjectURL(file);
        photoUrlsRef.current.push(previewUrl);
        return {
          id: `${file.name}-${file.size}-${previewUrl}`,
          name: file.name,
          previewUrl,
        };
      });
      return [...prev, ...accepted];
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleSubmit = () => {
    if (customerName.trim().length < 2) {
      setFormError("Please enter your name.");
      return;
    }
    const digits = customerPhone.replace(/\D/g, "");
    if (digits.length < 10) {
      setFormError("Please enter a valid WhatsApp number.");
      return;
    }

    setFormError("");
    const url = buildCustomRequestWhatsAppUrl({
      type: selectedType,
      idea,
      referenceProduct,
      photoFileNames: photos.map((p) => p.name),
      budget,
      neededByDate,
      customerName,
      customerPhone,
    });
    window.open(url, "_blank", "noopener,noreferrer");
    setSentNotice(true);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Carried-over reference banner when coming from "Customise this" inside product Details */}
      {referenceProduct && (
        <div className="raised-sm squircle-tile flex items-center gap-4 border border-hairline p-3.5">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[12px]">
            <Image
              src={referenceProduct.image}
              alt={referenceProduct.imageAlt}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] text-ink-muted">Customising from</p>
            <p className="truncate font-serif text-[20px] font-medium leading-tight text-ink">
              {referenceProduct.name}
            </p>
          </div>
        </div>
      )}

      {/* Quiet step progress bar (no loud rings) */}
      <ol
        aria-label="Custom request progress"
        className="grid grid-cols-4 gap-2"
      >
        {STEP_LABELS.map((label, index) => {
          const active = index === step;
          const completed = index < step;
          return (
            <li key={label}>
              <button
                type="button"
                onClick={() => index <= step && setStep(index)}
                disabled={index > step}
                className={`focus-ring flex w-full flex-col gap-1.5 rounded-xl px-2 py-2 text-left transition-colors ${
                  index <= step ? "cursor-pointer" : "cursor-default opacity-50"
                }`}
              >
                <span
                  className={`h-1.5 w-full rounded-full transition-colors duration-200 ${
                    active || completed ? "bg-deep-rose" : "bg-soft-shadow"
                  }`}
                />
                <span
                  className={`text-[12px] ${
                    active
                      ? "font-medium text-deep-rose"
                      : "text-ink-muted"
                  }`}
                >
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="raised squircle-card overflow-hidden border border-hairline p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24, ease: EASE_BC }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h2 className="font-serif text-[28px] font-medium leading-tight text-ink sm:text-[32px]">
                  What are we making?
                </h2>
                <p className="text-[14px] text-ink-muted">
                  Pick the piece type to start your custom brief.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {SITE_CONFIG.categoryCards.map((item) => {
                  const active = selectedType === item.category;
                  return (
                    <button
                      key={item.category}
                      type="button"
                      onClick={() => setSelectedType(item.category)}
                      aria-pressed={active}
                      className={`focus-ring squircle-tile flex flex-col gap-3 p-3 text-left transition-[box-shadow,background-color,transform] duration-150 active:scale-[0.98] ${
                        active ? "pressed-active" : "raised-sm hover:bg-baby-pink/25"
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px]">
                        <Image
                          src={item.image}
                          alt={item.alt}
                          fill
                          sizes="(max-width: 640px) 45vw, 240px"
                          className="object-cover"
                        />
                      </div>
                      <span
                        className={`px-1 font-serif text-[22px] font-medium leading-none ${
                          active ? "text-deep-rose" : "text-ink"
                        }`}
                      >
                        {item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24, ease: EASE_BC }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h2 className="font-serif text-[28px] font-medium leading-tight text-ink sm:text-[32px]">
                  Share your idea
                </h2>
                <p className="text-[14px] text-ink-muted">
                  A line or two about the style, finish, or engraving you want,
                  plus up to three reference photos.
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="custom-idea"
                  className="block text-[14px] font-medium text-ink"
                >
                  Design notes
                </label>
                <textarea
                  id="custom-idea"
                  rows={4}
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  placeholder="Thin rose-gold cuff with a tiny crescent charm, size S/M"
                  className="pressed focus-ring w-full resize-none rounded-[20px] border border-hairline px-4 py-3 text-[15px] text-ink placeholder:text-ink-muted/70"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[14px] font-medium text-ink">
                    Reference photos
                  </span>
                  <span className="tabular-nums text-[12px] text-ink-muted">
                    {photos.length}/{MAX_PHOTOS}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative h-20 w-20 overflow-hidden rounded-[16px] border border-hairline"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.previewUrl}
                        alt={photo.name}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id)}
                        aria-label={`Remove ${photo.name}`}
                        className="focus-ring absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/80 text-white"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  ))}

                  {photos.length < MAX_PHOTOS && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="focus-ring pressed flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-[16px] text-ink-muted transition-colors hover:text-deep-rose"
                    >
                      <ImagePlus className="h-5 w-5" strokeWidth={1.5} />
                      <span className="text-[11px]">Add photo</span>
                    </button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoChange}
                  className="sr-only"
                />

                <p className="text-[12px] leading-relaxed text-ink-muted">
                  Cloud photo uploads are under development. Selected photo
                  names are included in your WhatsApp message so you can attach
                  them directly in chat.
                </p>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24, ease: EASE_BC }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h2 className="font-serif text-[28px] font-medium leading-tight text-ink sm:text-[32px]">
                  Budget and date
                </h2>
                <p className="text-[14px] text-ink-muted">
                  Pick a comfortable range in rupees and when you need it ready.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {SITE_CONFIG.customBudgets.map((option) => {
                  const active = budget === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setBudget(option)}
                      aria-pressed={active}
                      className={`focus-ring h-12 rounded-full px-4 text-[14px] transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98] ${
                        active
                          ? "pressed-active font-medium text-deep-rose"
                          : "raised-sm text-ink hover:bg-baby-pink/35"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="custom-date"
                  className="block text-[14px] font-medium text-ink"
                >
                  Date needed (optional)
                </label>
                <input
                  id="custom-date"
                  type="date"
                  value={neededByDate}
                  onChange={(e) => setNeededByDate(e.target.value)}
                  className="pressed focus-ring h-12 w-full rounded-[16px] border border-hairline px-4 text-[15px] text-ink"
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24, ease: EASE_BC }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h2 className="font-serif text-[28px] font-medium leading-tight text-ink sm:text-[32px]">
                  Where should we reply?
                </h2>
                <p className="text-[14px] text-ink-muted">
                  Tapping Send request opens WhatsApp with your full brief
                  filled in.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="custom-name"
                    className="block text-[14px] font-medium text-ink"
                  >
                    Your name
                  </label>
                  <input
                    id="custom-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (formError) setFormError("");
                    }}
                    placeholder="Ananya Sharma"
                    className="pressed focus-ring h-12 w-full rounded-[16px] border border-hairline px-4 text-[15px] text-ink placeholder:text-ink-muted/70"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="custom-phone"
                    className="block text-[14px] font-medium text-ink"
                  >
                    WhatsApp number
                  </label>
                  <input
                    id="custom-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (formError) setFormError("");
                    }}
                    placeholder="+91 98765 43210"
                    className="pressed focus-ring tabular-nums h-12 w-full rounded-[16px] border border-hairline px-4 text-[15px] text-ink placeholder:text-ink-muted/70"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-[13px] font-medium text-deep-rose">
                    {formError}
                  </p>
                )}

                {sentNotice && (
                  <p className="rounded-2xl bg-baby-pink/40 px-4 py-3 text-[13px] text-ink">
                    WhatsApp chat opened. Attach any reference photos there to
                    finish sending.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-hairline pt-6">
          <button
            type="button"
            onClick={() => setStep((prev) => Math.max(0, prev - 1))}
            disabled={step === 0}
            className="focus-ring raised-sm inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-[14px] font-medium text-ink transition-[opacity,background-color,transform] duration-150 hover:bg-baby-pink/35 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            <span>Back</span>
          </button>

          {step < STEP_LABELS.length - 1 ? (
            <button
              type="button"
              id="custom-next-btn"
              onClick={() => setStep((prev) => Math.min(STEP_LABELS.length - 1, prev + 1))}
              className="focus-ring inline-flex h-11 items-center gap-1.5 rounded-full bg-deep-rose px-6 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.97]"
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          ) : (
            <button
              type="button"
              id="custom-send-btn"
              onClick={handleSubmit}
              className="focus-ring inline-flex h-11 items-center gap-2 rounded-full bg-deep-rose px-6 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.97]"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
              <span>Send request</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
