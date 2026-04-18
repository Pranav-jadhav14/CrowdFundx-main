"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  CreditCard,
  Lock,
  X,
  CheckCircle,
  Apple,
  Globe,
  ShieldCheck,
  ChevronRight,
  Info,
  Loader2,
  Wallet,
} from "lucide-react";

/** Demo-only: only this PAN is accepted (Stripe test Visa). */
const APPROVED_PAN = "4242424242424242";
const MIN_AMOUNT = 1;
const MAX_AMOUNT = 10000;

function normalizePan(value: string): string {
  return value.replace(/\D/g, "").slice(0, 16);
}

function formatPanDisplay(digits: string): string {
  const parts = digits.match(/.{1,4}/g);
  return parts ? parts.join(" ") : digits;
}

interface StripeCheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  amount: number;
  onAmountChange?: (amount: number) => void;
  itemName: string;
  creatorName: string;
  /** Remaining USD needed for this roadmap goal; caps what the supporter can pay. */
  maxContributionUsd?: number;
}

type PayMethod = "card" | "apple" | "google";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export default function StripeCheckout({
  isOpen,
  onClose,
  onSuccess,
  amount,
  onAmountChange,
  itemName,
  creatorName,
  maxContributionUsd,
}: StripeCheckoutProps) {
  const [payMethod, setPayMethod] = useState<PayMethod>("card");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardError, setCardError] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [walletHint, setWalletHint] = useState<string | null>(null);

  const effectiveMax = useMemo(() => {
    if (maxContributionUsd === undefined) return MAX_AMOUNT;
    const cap = round2(maxContributionUsd);
    return Math.min(MAX_AMOUNT, Math.max(0, cap));
  }, [maxContributionUsd]);

  const minCheckout = useMemo(() => {
    if (maxContributionUsd === undefined) return MIN_AMOUNT;
    const cap = round2(maxContributionUsd);
    if (cap <= 0) return MIN_AMOUNT;
    if (cap < MIN_AMOUNT) return cap;
    return MIN_AMOUNT;
  }, [maxContributionUsd]);

  const canPayThisGoal = effectiveMax >= minCheckout && effectiveMax > 0;

  const clampAmount = useCallback(
    (n: number) => {
      if (Number.isNaN(n)) return minCheckout;
      const v = round2(n);
      return Math.min(effectiveMax, Math.max(minCheckout, v));
    },
    [effectiveMax, minCheckout]
  );

  useEffect(() => {
    if (!isOpen) {
      setCardNumber("");
      setExpiry("");
      setCvc("");
      setCardError(null);
      setAmountError(null);
      setPayMethod("card");
      setWalletHint(null);
      setIsProcessing(false);
      setIsDone(false);
    }
  }, [isOpen]);

  const completeSuccess = useCallback(() => {
    setIsProcessing(false);
    setIsDone(true);
    setWalletHint(null);
    window.setTimeout(() => {
      onSuccess();
      onClose();
      setIsDone(false);
    }, 1400);
  }, [onClose, onSuccess]);

  const runProcessingDelay = useCallback(() => {
    setIsProcessing(true);
    window.setTimeout(() => {
      completeSuccess();
    }, 1900);
  }, [completeSuccess]);

  const handleWalletPay = (label: string) => {
    setCardError(null);
    setAmountError(null);
    if (!canPayThisGoal) {
      setAmountError(
        "This goal is already fully funded — no further amount is accepted."
      );
      return;
    }
    const amt = clampAmount(amount);
    if (amt < minCheckout) {
      setAmountError(`Enter at least $${minCheckout}`);
      return;
    }
    setWalletHint(`${label}…`);
    setIsProcessing(true);
    window.setTimeout(() => {
      setWalletHint("Authorized — completing…");
      window.setTimeout(() => {
        setIsProcessing(false);
        setWalletHint(null);
        runProcessingDelay();
      }, 600);
    }, 1100);
  };

  const validateCard = (): boolean => {
    setCardError(null);
    const pan = normalizePan(cardNumber);
    if (pan !== APPROVED_PAN) {
      setCardError(
        "This demo only accepts the test card 4242 4242 4242 4242."
      );
      return false;
    }
    const exp = expiry.replace(/\s/g, "");
    if (exp.length < 4) {
      setCardError("Enter a valid expiry (MM/YY).");
      return false;
    }
    const c = cvc.replace(/\D/g, "");
    if (c.length < 3 || c.length > 4) {
      setCardError("Enter a valid CVC (3–4 digits).");
      return false;
    }
    return true;
  };

  const handleCardPay = () => {
    setAmountError(null);
    if (!canPayThisGoal) {
      setAmountError(
        "This goal is already fully funded — no further amount is accepted."
      );
      return;
    }
    const amt = clampAmount(amount);
    if (amt < minCheckout || amt > effectiveMax) {
      setAmountError(
        maxContributionUsd !== undefined
          ? `For this goal you can only contribute up to $${effectiveMax.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (still needed for this goal).`
          : `Amount must be between $${MIN_AMOUNT} and $${MAX_AMOUNT.toLocaleString()}.`
      );
      return;
    }
    if (!validateCard()) return;
    setIsProcessing(true);
    window.setTimeout(() => {
      completeSuccess();
    }, 2000);
  };

  const handlePrimaryPay = () => {
    if (payMethod === "apple") {
      handleWalletPay("Apple Pay");
      return;
    }
    if (payMethod === "google") {
      handleWalletPay("Google Pay");
      return;
    }
    handleCardPay();
  };

  const canClickPay = () => {
    if (isProcessing || isDone) return false;
    if (!canPayThisGoal) return false;
    return true;
  };

  const primaryLabel = () => {
    if (isDone) return "Confirmed";
    if (isProcessing && walletHint) return walletHint;
    if (isProcessing) return "Processing…";
    const a = clampAmount(amount);
    if (payMethod === "apple") return `Pay $${a} with Apple Pay`;
    if (payMethod === "google") return `Pay $${a} with Google Pay`;
    return `Pay $${a}`;
  };

  const onAmountInput = (raw: string) => {
    setAmountError(null);
    const n = parseFloat(raw);
    if (raw === "" || raw === ".") {
      onAmountChange?.(minCheckout);
      return;
    }
    if (Number.isNaN(n)) return;
    onAmountChange?.(clampAmount(n));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />

          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#121620] rounded-t-[32px] z-[70] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-5 sm:p-6 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-90">
                    Demo checkout · Test mode
                  </p>
                  <p className="text-sm font-black italic truncate">
                    CrowdFundx{" "}
                    <span className="opacity-70 text-[10px] uppercase font-bold not-italic">
                      Simulated
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full transition-all shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-5 sm:p-8 max-w-3xl mx-auto w-full">
              <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
                <div className="flex-1 space-y-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                      Step 1 · Summary
                    </p>
                    <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white mb-1 leading-tight">
                      {itemName}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Supporting{" "}
                      <span className="text-indigo-600 dark:text-[#00FFB2] font-bold">
                        @{creatorName}
                      </span>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-black/30 p-4">
                    <label
                      htmlFor="checkout-amount"
                      className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2"
                    >
                      Amount (USD) · custom
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-black text-gray-400">$</span>
                      <input
                        id="checkout-amount"
                        type="number"
                        min={minCheckout}
                        max={effectiveMax}
                        step="0.01"
                        value={Number.isFinite(amount) ? amount : minCheckout}
                        onChange={(e) => onAmountInput(e.target.value)}
                        className="flex-1 text-3xl sm:text-4xl font-black text-gray-900 dark:text-white bg-transparent border-none outline-none focus:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-2">
                      {maxContributionUsd !== undefined ? (
                        <>
                          This goal still needs up to{" "}
                          <span className="font-black text-indigo-600 dark:text-[#00FFB2]">
                            $
                            {effectiveMax.toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                          . You cannot pay more than that.
                        </>
                      ) : (
                        <>
                          Min ${MIN_AMOUNT} · max ${MAX_AMOUNT.toLocaleString()} · preset
                          chips on the page still update this.
                        </>
                      )}
                    </p>
                    {amountError && (
                      <p className="text-xs text-red-500 font-semibold mt-2">
                        {amountError}
                      </p>
                    )}
                  </div>

                  <div className="hidden sm:flex flex-col gap-3 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>SSL-style session (demo only)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Funds recorded as support in this app</span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 space-y-5">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
                      Step 2 · Pay with
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setPayMethod("apple")}
                        className={`py-3 px-2 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] font-black uppercase tracking-tight transition-all border ${
                          payMethod === "apple"
                            ? "bg-black text-white border-black ring-2 ring-indigo-500/50"
                            : "bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-transparent hover:border-gray-300 dark:hover:border-white/20"
                        }`}
                      >
                        <Apple className="w-5 h-5" />
                        Apple
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayMethod("google")}
                        className={`py-3 px-2 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] font-black uppercase tracking-tight transition-all border ${
                          payMethod === "google"
                            ? "bg-white text-gray-900 border-[#4285F4] ring-2 ring-[#4285F4]/40"
                            : "bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-transparent hover:border-gray-300 dark:hover:border-white/20"
                        }`}
                      >
                        <Globe className="w-5 h-5 text-[#4285F4]" />
                        Google
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayMethod("card")}
                        className={`py-3 px-2 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] font-black uppercase tracking-tight transition-all border ${
                          payMethod === "card"
                            ? "bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-400/50"
                            : "bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-transparent hover:border-gray-300 dark:hover:border-white/20"
                        }`}
                      >
                        <CreditCard className="w-5 h-5" />
                        Card
                      </button>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
                      Wallets simulate authorization (no real Apple/Google). Card
                      path requires the test number below.
                    </p>
                  </div>

                  <AnimatePresence mode="wait">
                    {payMethod === "card" ? (
                      <motion.div
                        key="card"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-4 overflow-hidden"
                      >
                        <div className="relative border-b border-gray-100 dark:border-white/5 pb-2 mb-2">
                          <span className="absolute left-1/2 -translate-x-1/2 -bottom-2.5 px-3 bg-white dark:bg-[#121620] text-[10px] font-black uppercase text-gray-400">
                            Card details
                          </span>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                            Card number
                          </label>
                          <div className="relative">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                              <CreditCard className="w-5 h-5" />
                            </div>
                            <input
                              type="text"
                              inputMode="numeric"
                              autoComplete="cc-number"
                              placeholder="4242 4242 4242 4242"
                              value={formatPanDisplay(cardNumber)}
                              onChange={(e) => {
                                setCardError(null);
                                setCardNumber(normalizePan(e.target.value));
                              }}
                              className={`w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-black/40 border rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] dark:text-white font-medium ${
                                cardError
                                  ? "border-red-400 ring-1 ring-red-400/50"
                                  : "border-gray-100 dark:border-white/10"
                              }`}
                            />
                          </div>
                          {cardError && (
                            <p className="text-xs text-red-500 font-medium">
                              {cardError}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                              Expires
                            </label>
                            <input
                              type="text"
                              placeholder="MM / YY"
                              value={expiry}
                              onChange={(e) => setExpiry(e.target.value)}
                              className="w-full px-4 py-3.5 bg-gray-50 dark:bg-black/40 border border-gray-100 dark:border-white/10 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] dark:text-white font-medium"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                              CVC
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              placeholder="123"
                              maxLength={4}
                              value={cvc}
                              onChange={(e) =>
                                setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))
                              }
                              className="w-full px-4 py-3.5 bg-gray-50 dark:bg-black/40 border border-gray-100 dark:border-white/10 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] dark:text-white font-medium"
                            />
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="wallet"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="rounded-2xl border border-dashed border-gray-200 dark:border-white/15 bg-gray-50/80 dark:bg-white/5 p-4 flex items-start gap-3"
                      >
                        <Wallet className="w-5 h-5 text-indigo-600 dark:text-[#00FFB2] shrink-0 mt-0.5" />
                        <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                          {payMethod === "apple"
                            ? "Tap Pay below to simulate Face ID / Touch ID and complete this amount."
                            : "Tap Pay below to simulate the Google Pay sheet and complete this amount."}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={handlePrimaryPay}
                    disabled={!canClickPay()}
                    className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs sm:text-sm shadow-xl transition-all relative flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none ${
                      isDone
                        ? "bg-emerald-600 text-white"
                        : "bg-indigo-600 text-white hover:scale-[1.01] active:scale-[0.99]"
                    }`}
                  >
                    {isProcessing && !isDone ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                        <span className="truncate">{primaryLabel()}</span>
                      </>
                    ) : isDone ? (
                      <>
                        <CheckCircle className="w-5 h-5 shrink-0" />
                        Confirmed
                      </>
                    ) : (
                      <>
                        {payMethod === "apple" && <Apple className="w-4 h-4" />}
                        {payMethod === "google" && (
                          <Globe className="w-4 h-4 text-white" />
                        )}
                        {payMethod === "card" && (
                          <CreditCard className="w-4 h-4" />
                        )}
                        <span className="truncate">{primaryLabel()}</span>
                        <ChevronRight className="w-4 h-4 shrink-0 opacity-80" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-gray-400 flex-wrap">
                    <Lock className="w-3 h-3 shrink-0" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-center">
                      Demo payment — not a real processor
                    </span>
                    <span
                      className="inline-flex"
                      title="Use card 4242… or wallet buttons for a simulated success."
                    >
                      <Info className="w-3 h-3 shrink-0 cursor-help" />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-[#00FFB2] shrink-0" />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
