"use client";

import { useActionState, useState, useRef, lazy, Suspense } from "react";
import { useTranslations } from "next-intl";
import { submitReport } from "./actions";
import { CATEGORY_DEFS, CATEGORY_GROUPS } from "@/lib/categories";
import { PARISHES, MUNICIPALITIES, getParishesForMunicipality } from "@/lib/parishes";
import type { Parish, Municipality } from "@/lib/parishes";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MapPin,
  Camera,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  EyeOff,
  Eye,
  Navigation,
  PencilLine,
} from "lucide-react";

const LocationPickerMap = lazy(() => import("@/components/location-picker-map"));

const SEVERITY_COLORS = ["", "text-green-600", "text-orange-500", "text-red-600"];
const SEVERITY_BG = ["", "bg-green-50 border-green-200", "bg-slate-50 border-slate-200", "bg-red-50 border-red-200"];

export default function DenunciarPage() {
  const t = useTranslations("report");
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<string | null>(null);
  const [severity, setSeverity] = useState(2);
  const [description, setDescription] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [addressHint, setAddressHint] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [email, setEmail] = useState("");
  const [photos, setPhotos] = useState<string[]>([]); // public URLs after upload
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]); // local blob URLs for preview
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const MAX_PHOTOS = 5;

  // Location mode + parish selection
  const [locationMode, setLocationMode] = useState<"gps" | "address">("gps");
  const [municipality, setMunicipality] = useState<Municipality | "">("");
  const [parishObj, setParishObj] = useState<Parish | null>(null);
  const [parish, setParish] = useState("");
  const [addressComplement, setAddressComplement] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const [state, action, isPending] = useActionState(submitReport, null);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    // Reset input so the same file can be picked again later
    if (photoInputRef.current) photoInputRef.current.value = "";
    const remaining = MAX_PHOTOS - photoPreviews.length;
    const filesToUpload = files.slice(0, remaining);
    const blobs = filesToUpload.map((f) => URL.createObjectURL(f));
    setPhotoPreviews((prev) => [...prev, ...blobs]);
    setPhotoUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of filesToUpload) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        if (!res.ok) continue;
        const { publicUrl } = await res.json();
        uploaded.push(publicUrl);
      }
      setPhotos((prev) => [...prev, ...uploaded]);
    } finally {
      setPhotoUploading(false);
    }
  };

  const canGoNext =
    (step === 1 && category !== null) ||
    (step === 2 && true) ||
    (step === 3 && (locationMode === "gps" ? lat !== null && lng !== null : parishObj !== null && addressHint.trim().length > 0)) ||
    step === 4;

  if (state?.success) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{t("success_title")}</h1>
        <p className="text-gray-500 mb-4">{t("success_desc")}:</p>
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-8 py-4 mb-6">
          <span className="text-3xl font-mono font-bold text-blue-700">{state.refId}</span>
        </div>
        <p className="text-sm text-gray-500 max-w-sm mb-8">
          {anonymous ? t("anonymous_success_body") : t("identified_success_body")}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <a
            href={`/acompanhar?ref=${state.refId}`}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            {t("track_report")}
          </a>
          <a href="/" className="px-6 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
            {t("back_home")}
          </a>
          <a href="/denunciar" className="px-6 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
            {t("new_report")}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          {[t("step_type"), t("step_desc_label"), t("step_location_label"), t("step_submit_label")].map((label, i) => (
            <div key={i} className="flex flex-col items-center gap-1 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                step > i + 1 ? "bg-blue-600 text-white" : step === i + 1 ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"
              }`}>
                {step > i + 1 ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs hidden sm:block ${step === i + 1 ? "text-blue-600 font-medium" : "text-gray-400"}`}>{label}</span>
            </div>
          ))}
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-300"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          />
        </div>
      </div>

      <form ref={formRef} action={action}>
        {/* Hidden fields for all collected data */}
        <input type="hidden" name="category" value={category ?? ""} />
        <input type="hidden" name="severity" value={severity} />
        <input type="hidden" name="description" value={description} />
        <input type="hidden" name="lat" value={lat ?? ""} />
        <input type="hidden" name="lng" value={lng ?? ""} />
        <input type="hidden" name="address_hint" value={addressHint} />
        <input type="hidden" name="parish" value={parish} />
        <input type="hidden" name="municipality" value={municipality} />
        <input type="hidden" name="anonymous" value={String(anonymous)} />
        <input type="hidden" name="contact_email" value={email} />
        <input type="hidden" name="photos" value={JSON.stringify(photos)} />

        {/* Step 1 — Category */}
        {step === 1 && (
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">{t("step1_title")}</h1>
            <p className="text-gray-500 mb-6">{t("step1_subtitle")}</p>
            <div className="space-y-5">
              {CATEGORY_GROUPS.map(({ id: groupId, labelKey: groupLabelKey }) => {
                const groupCategories = CATEGORY_DEFS.filter((c) => c.group === groupId);
                return (
                  <div key={groupId}>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t(groupLabelKey)}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {groupCategories.map(({ id, labelKey, descKey, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => { setCategory(id); setStep(2); }}
                          className={`text-left p-4 rounded-xl border-2 transition-all hover:shadow-sm ${
                            category === id
                              ? "border-blue-600 bg-slate-50"
                              : "border-gray-200 bg-white hover:border-gray-300"
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${
                            category === id ? "bg-slate-100" : "bg-gray-100"
                          }`}>
                            <Icon className={`w-5 h-5 ${category === id ? "text-blue-600" : "text-gray-500"}`} />
                          </div>
                          <div className="font-semibold text-gray-900 text-sm">{t(labelKey)}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{t(descKey)}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2 — Description + severity */}
        {step === 2 && (
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">{t("step2_title")}</h1>
            <p className="text-gray-500 mb-6">{t("step2_subtitle")}</p>

            <div className="space-y-5">
              <div>
                <Label>{t("severity_label")}</Label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {[1, 2, 3].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSeverity(s)}
                      className={`py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                        severity === s
                          ? `border-current ${SEVERITY_BG[s]} ${SEVERITY_COLORS[s]}`
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      {s === 1 ? t("severity_low") : s === 2 ? t("severity_medium") : t("severity_high")}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="desc">{t("description_label")}</Label>
                <Textarea
                  id="desc"
                  className="mt-1.5 resize-none"
                  rows={5}
                  placeholder={t("description_placeholder")}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={2000}
                />
                <p className="text-xs text-gray-400 mt-1 text-right">{description.length}/2000</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3 — Location + photos */}
        {step === 3 && (
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">{t("step3_title")}</h1>
            <p className="text-gray-500 mb-6">{t("step3_subtitle")}</p>

            {/* Location mode tabs */}
            <div className="grid grid-cols-2 gap-2 mb-6">
              <button
                type="button"
                onClick={() => { setLocationMode("gps"); setLat(null); setLng(null); setAddressHint(""); setParish(""); setMunicipality(""); setParishObj(null); setAddressComplement(""); }}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                  locationMode === "gps"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                <Navigation className="w-4 h-4" />
                {t("loc_mode_gps")}
              </button>
              <button
                type="button"
                onClick={() => { setLocationMode("address"); setLat(null); setLng(null); setAddressHint(""); setParish(""); setMunicipality(""); setParishObj(null); setAddressComplement(""); }}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                  locationMode === "address"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                <PencilLine className="w-4 h-4" />
                {t("loc_mode_address")}
              </button>
            </div>

            <div className="space-y-5">
              {/* ── GPS mode ─────────────────────────────────── */}
              {locationMode === "gps" && (
                <>
                  <div>
                    <p className="text-xs text-gray-400 mb-2">{t("map_pin_hint")}</p>
                    <Suspense fallback={
                      <div className="w-full rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center" style={{ height: 320 }}>
                        <span className="text-sm text-gray-400">{t("map_loading")}</span>
                      </div>
                    }>
                      <LocationPickerMap
                        lat={lat} lng={lng}
                        onChange={(newLat, newLng) => { setLat(newLat); setLng(newLng); }}
                        onAddress={setAddressHint}
                        onParish={(p, m) => { setParish(p); setMunicipality(m as Municipality | ""); }}
                      />
                    </Suspense>
                    {lat && lng && (
                      <div className="mt-2 flex items-center gap-2 text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                        <MapPin className="w-4 h-4 shrink-0" />
                        {t("gps_success")} {lat.toFixed(5)}, {lng.toFixed(5)}
                        {parish && <span className="ml-1 text-green-700 font-medium">· {parish}</span>}
                      </div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="address">{t("address_label")}</Label>
                    <Input
                      id="address"
                      className="mt-1.5"
                      placeholder={t("address_placeholder")}
                      value={addressHint}
                      onChange={(e) => setAddressHint(e.target.value)}
                    />
                  </div>
                </>
              )}

              {/* ── Address mode ──────────────────────────────── */}
              {locationMode === "address" && (
                <>
                  {/* 1 — Municipality */}
                  <div>
                    <Label>{t("municipality_label")}</Label>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {MUNICIPALITIES.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            setMunicipality(m);
                            setParishObj(null);
                            setParish("");
                            setLat(null);
                            setLng(null);
                            setAddressHint("");
                            setAddressComplement("");
                          }}
                          className={`py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                            municipality === m
                              ? "border-blue-600 bg-blue-50 text-blue-700"
                              : "border-gray-200 text-gray-600 hover:border-gray-300"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2 — Parish (shown after municipality) */}
                  {municipality !== "" && (
                    <div>
                      <Label htmlFor="parish-select">{t("parish_label")}</Label>
                      <select
                        id="parish-select"
                        value={parishObj?.id ?? ""}
                        onChange={(e) => {
                          const found = PARISHES.find((p) => p.id === e.target.value) ?? null;
                          setParishObj(found);
                          setParish(found?.name ?? "");
                          setLat(null);
                          setLng(null);
                          setAddressHint("");
                          setAddressComplement("");
                        }}
                        className="mt-1.5 w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                      >
                        <option value="">{t("parish_placeholder")}</option>
                        {getParishesForMunicipality(municipality).map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* 3 — Free-text address (shown after parish) */}
                  {parishObj && (
                    <div>
                      <Label htmlFor="address-text">{t("address_label")}</Label>
                      <p className="text-xs text-gray-400 mt-0.5 mb-2">{t("address_search_hint", { parish: parishObj.name })}</p>
                      <Input
                        id="address-text"
                        className="mt-1.5"
                        placeholder={t("address_placeholder")}
                        value={addressHint}
                        onChange={(e) => setAddressHint(e.target.value)}
                      />
                    </div>
                  )}
                </>
              )}

              {/* Photos (always shown) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label>{t("photo_label")}</Label>
                  {photoPreviews.length > 0 && (
                    <span className="text-xs text-gray-400">{photoPreviews.length}/{MAX_PHOTOS} {t("photos_count")}</span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mb-2">
                  {t("photo_storage_hint")}
                </p>

                {/* Thumbnails + add-more tile */}
                {photoPreviews.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {photoPreviews.map((blobUrl, i) => (
                      <div key={i} className="relative group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={blobUrl} alt="" className="w-20 h-20 object-cover rounded-lg border border-gray-200" />
                        {i >= photos.length && (
                          <div className="absolute inset-0 flex items-center justify-center bg-white/60 rounded-lg">
                            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setPhotoPreviews((prev) => prev.filter((_, j) => j !== i));
                            setPhotos((prev) => prev.filter((_, j) => j !== i));
                          }}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {/* + tile to add more photos */}
                    {photoPreviews.length < MAX_PHOTOS && !photoUploading && (
                      <label className="w-20 h-20 border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-orange-300 transition-colors">
                        <Camera className="w-5 h-5 text-gray-300 mb-1" />
                        <span className="text-xs text-gray-400">+</span>
                        <input
                          ref={photoInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={handlePhotoChange}
                        />
                      </label>
                    )}
                    {photoUploading && (
                      <div className="w-20 h-20 border-2 border-dashed border-blue-200 bg-blue-50 rounded-lg flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                )}

                {/* Initial add button (shown when no photos yet) */}
                {photoPreviews.length === 0 && (
                  <label className={`flex items-center gap-3 px-4 py-3 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${photoUploading ? "border-blue-200 bg-blue-50" : "border-gray-200 hover:border-orange-300"}`}>
                    <Camera className={`w-5 h-5 ${photoUploading ? "text-blue-400 animate-pulse" : "text-gray-400"}`} />
                    <span className="text-sm text-gray-500">
                      {photoUploading ? t("photo_uploading") : t("photo_add")}
                    </span>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      disabled={photoUploading}
                      onChange={handlePhotoChange}
                    />
                  </label>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 4 — Identification + submit */}
        {step === 4 && (
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">{t("step4_title")}</h1>
            <p className="text-gray-500 mb-6">{t("step4_subtitle")}</p>

            {/* Summary */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">{t("summary_type")}</span>
                <span className="font-medium">
                  {category ? t(CATEGORY_DEFS.find((c) => c.id === category)?.labelKey ?? "category_other") : ""}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{t("summary_severity")}</span>
                <span className={`font-medium ${SEVERITY_COLORS[severity]}`}>
                  {severity === 1 ? t("severity_low") : severity === 2 ? t("severity_medium") : t("severity_high")}
                </span>
              </div>
              {description && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500 shrink-0">{t("summary_description_label")}</span>
                  <span className="text-right text-gray-700 line-clamp-2">{description}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">{t("summary_location")}</span>
                <span className="font-medium">{lat ? `${lat.toFixed(4)}, ${lng?.toFixed(4)}` : t("summary_undefined")}</span>
              </div>
              {parish && (
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("summary_parish")}</span>
                  <span className="font-medium">{parish}{municipality ? `, ${municipality}` : ""}</span>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setAnonymous(!anonymous)}
                className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                  anonymous ? "border-blue-600 bg-slate-50" : "border-gray-200 bg-white"
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${anonymous ? "bg-slate-100" : "bg-gray-100"}`}>
                  {anonymous ? <EyeOff className="w-5 h-5 text-blue-600" /> : <Eye className="w-5 h-5 text-gray-500" />}
                </div>
                <div className="text-left">
                  <div className="font-semibold text-sm">{anonymous ? t("anonymous_title_on") : t("anonymous_title_off")}</div>
                  <div className="text-xs text-gray-500">
                    {anonymous ? t("anonymous_hint") : t("anonymous_hint_off")}
                  </div>
                </div>
              </button>

              {!anonymous && (
                <div>
                  <Label htmlFor="email">{t("email_label")}</Label>
                  <Input
                    id="email"
                    type="email"
                    className="mt-1.5"
                    placeholder={t("email_placeholder")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              )}
            </div>

            {state?.error && (
              <div className="mt-4 rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {state.error}
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1.5 px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> {t("back")}
            </button>
          ) : <div />}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              disabled={!canGoNext}
              className="flex items-center gap-1.5 px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {t("next")} <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <Button
              type="submit"
              disabled={isPending || !category || (lat === null && addressHint.trim().length === 0)}
              className="bg-blue-600 hover:bg-blue-700 px-8"
            >
              {isPending ? t("submitting") : t("submit")}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
