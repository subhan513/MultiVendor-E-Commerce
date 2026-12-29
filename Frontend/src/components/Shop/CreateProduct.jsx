import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AiOutlinePlusCircle } from "react-icons/ai";
import { toast } from "react-toastify";
import { categoriesData } from "../../static/data";
import {
  CONDITION_GRADES,
  LISTING_TYPE_OPTIONS,
  WARRANTY_OPTIONS,
  conditionGrade,
  expectsBatteryHealth,
  functionalChecksFor,
  listingTypeMeta,
  requiresGrading,
} from "../../static/refurbished";
import { createProduct } from "../../redux/actions/product";
import { Button, Card, Input, Select, Textarea, cx } from "../ui";
import { ImageDropzone } from "./ImagePicker";
import { useImagePicker, UPLOAD_LIMIT_HINT } from "./useImagePicker";

const FormSection = ({ title, description, children }) => (
  <Card className="p-5 sm:p-6">
    <div className="mb-5">
      <h2 className="text-base font-semibold text-ink-900">{title}</h2>
      {description && (
        <p className="text-sm text-ink-500 mt-0.5">{description}</p>
      )}
    </div>
    <div className="space-y-4">{children}</div>
  </Card>
);

/** Matches the backend's `conditionNotes` cap, so the UI never oversubmits. */
const NOTES_LIMIT = 600;

/**
 * Grades that only mean something alongside a written disclosure: "fair"
 * promises the specific wear is named, "for-parts" promises the fault is.
 */
const GRADES_NEEDING_NOTES = ["fair", "for-parts"];

const CreateProduct = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const navigate = useNavigate();
  const { seller } = useSelector((state) => state.seller);

  const {
    images,
    previews,
    addFiles,
    removeImage,
    clearImages,
    imageError,
    setImageError,
    preparing,
  } = useImagePicker();

  const [values, setValues] = useState({
    name: "",
    description: "",
    listingType: "refurbished",
    category: "",
    tags: "",
    originalPrice: "",
    discountPrice: "",
    stock: "",
    condition: "",
    conditionNotes: "",
    warrantyMonths: "0",
    batteryHealth: "",
    serialNumber: "",
    includedAccessories: "",
    functionalChecks: [],
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const categories = useMemo(
    () => (Array.isArray(categoriesData) ? categoriesData : []),
    [],
  );


  // Offered as groups rather than one flat list, with the group names and
  // their order taken from the data rather than repeated here — so adding a
  // department never means editing this form.
  const categoryGroups = useMemo(() => {
    const groups = [];
    categories.forEach((item) => {
      const name = String(item?.group ?? "").trim() || "Other";
      let bucket = groups.find((group) => group.name === name);
      if (!bucket) {
        bucket = { name, items: [] };
        groups.push(bucket);
      }
      bucket.items.push(item);
    });
    return groups;
  }, [categories]);

  const selectedGrade = conditionGrade(values.condition);
  // Sellers here carry mixed stock. Only a pre-owned listing has wear to
  // grade, so the whole condition block is gated on this one answer.
  const listingMeta = listingTypeMeta(values.listingType);
  const graded = requiresGrading(values.listingType);
  // Only battery-powered departments are asked for a health reading; a desktop
  // or a lens has nothing to report.
  const showBatteryHealth = graded && expectsBatteryHealth(values.category);
  const notesRequired =
    graded && GRADES_NEEDING_NOTES.includes(values.condition);

  // Which functional tests this department is worth asking about: a camera
  // test on a monitor, or a SIM test on a console, is noise that makes the
  // whole checklist easier to ignore.
  const availableChecks = useMemo(
    () => functionalChecksFor(values.category),
    [values.category],
  );

  // A previous create leaves `success` true in the store, which used to make
  // this screen redirect the moment it mounted. Clear it on entry.
  useEffect(() => {
    dispatch({ type: "clearErrors" });
  }, [dispatch]);

  const toggleCheck = (value) => {
    setValues((prev) => ({
      ...prev,
      functionalChecks: prev.functionalChecks.includes(value)
        ? prev.functionalChecks.filter((item) => item !== value)
        : [...prev.functionalChecks, value],
    }));
  };

  const setField = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  // Switching the listing type hides or reveals the grading fields. Any error
  // still sitting on a field the seller can no longer see is an error they
  // cannot clear, so drop those alongside the switch. The typed values stay
  // put: a seller who flips to new and back should find their grade intact,
  // and handleSubmit is what decides which of them are actually sent.
  const setListingType = (nextType) => {
    setValues((prev) => ({ ...prev, listingType: nextType }));
    setErrors((prev) => ({
      ...prev,
      listingType: undefined,
      condition: undefined,
      conditionNotes: undefined,
      batteryHealth: undefined,
    }));
  };

  const validate = () => {
    const next = {};
    if (!values.name.trim()) next.name = "Product name is required.";
    if (!values.description.trim()) {
      next.description = "Tell customers what this product is.";
    } else if (values.description.trim().length < 20) {
      next.description = "Use at least 20 characters so buyers know what this is.";
    }
    if (!values.category) next.category = "Pick a category.";

    const discount = Number(values.discountPrice);
    if (values.discountPrice === "") {
      next.discountPrice = "Set the selling price.";
    } else if (!Number.isFinite(discount) || discount <= 0) {
      next.discountPrice = "Enter a price greater than 0.";
    }

    if (values.originalPrice !== "") {
      const original = Number(values.originalPrice);
      if (!Number.isFinite(original) || original < 0) {
        next.originalPrice = "Enter a valid amount.";
      } else if (Number.isFinite(discount) && discount > original) {
        next.originalPrice =
          "The original price should be higher than the selling price.";
      }
    }

    const stock = Number(values.stock);
    if (values.stock === "") {
      next.stock = "Enter how many units you have.";
    } else if (!Number.isInteger(stock) || stock < 0) {
      next.stock = "Stock must be a whole number.";
    }

    // Every grading rule is skipped for brand-new stock: those fields are not
    // rendered, and a seller must never be blocked by a field they cannot see.
    if (graded) {
      if (!values.condition) {
        next.condition = "Select the condition grade for this device.";
      }

      if (values.conditionNotes.length > NOTES_LIMIT) {
        next.conditionNotes = `Keep the notes to ${NOTES_LIMIT} characters or fewer.`;
      } else if (notesRequired && !values.conditionNotes.trim()) {
        next.conditionNotes =
          values.condition === "for-parts"
            ? "A for-parts listing must state the specific fault in the notes."
            : "A fair grade must describe the specific wear in the notes.";
      }

      // A stale reading left over from a battery category must not block a
      // submit once the seller moves the listing to, say, Desktops & Monitors.
      if (showBatteryHealth && values.batteryHealth !== "") {
        const health = Number(values.batteryHealth);
        if (!Number.isFinite(health) || health < 0 || health > 100) {
          next.batteryHealth = "Battery health must be between 0 and 100.";
        }
      }
    }

    if (images.length === 0) {
      setImageError("Add at least one product image.");
    }

    setErrors(next);
    return Object.keys(next).length === 0 && images.length > 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!seller?._id) {
      toast.error("Your seller session expired. Please sign in again.");
      return;
    }
    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    const newForm = new FormData();
    images.forEach((image) => newForm.append("images", image));
    newForm.append("name", values.name.trim());
    newForm.append("description", values.description.trim());
    newForm.append("category", values.category);
    newForm.append("tags", values.tags.trim());
    newForm.append("originalPrice", values.originalPrice);
    newForm.append("discountPrice", values.discountPrice);
    newForm.append("stock", values.stock);
    newForm.append("shopId", seller._id);
    newForm.append("listingType", values.listingType);
    // Grading fields belong to a refurbished listing only. The backend drops
    // them from a new listing anyway; not sending them keeps a value the
    // seller typed before switching from being published behind their back.
    if (graded) {
      newForm.append("condition", values.condition);
      newForm.append("conditionNotes", values.conditionNotes.trim());
      if (showBatteryHealth && values.batteryHealth !== "") {
        newForm.append("batteryHealth", values.batteryHealth.trim());
      }
      // Sent one value per test, which is how multipart carries a list. Only
      // the tests this department is actually asked about are sent, so
      // switching category after ticking cannot smuggle an irrelevant claim
      // onto the listing.
      const asked = new Set(availableChecks.map((check) => check.value));
      values.functionalChecks
        .filter((value) => asked.has(value))
        .forEach((value) => newForm.append("functionalChecks", value));
    }
    // New stock can still carry a warranty, and a serial is worth recording
    // either way, so these two are sent for both listing types.
    newForm.append("warrantyMonths", values.warrantyMonths);
    newForm.append("serialNumber", values.serialNumber.trim());
    newForm.append("includedAccessories", values.includedAccessories.trim());

    setSubmitting(true);
    try {
      // The thunk reports through the store instead of throwing, so read the
      // outcome once it settles rather than watching `success` in an effect —
      // a stale `success` used to redirect this screen the moment it mounted.
      await dispatch(createProduct(newForm));
      // `success` is the authoritative flag: the thunk can record a failure
      // with an undefined message, which must not read as success.
      const { error: createError, success } = store.getState().product;

      if (createError || !success) {
        toast.error(
          createError || "Could not create that product. Please try again.",
        );
        dispatch({ type: "clearErrors" });
        return;
      }

      toast.success("Product created successfully.");
      clearImages();
      dispatch({ type: "clearErrors" });
      navigate("/dashboard-products");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-3xl" noValidate>
      <FormSection
        title="Listing type"
        description="This is the first thing to get right: it decides what the rest of the form asks you for. Refurbished stock is graded against the published condition scale; brand-new stock has no wear to disclose."
      >
        <fieldset>
          <legend className="block text-sm font-medium text-ink-700 mb-1.5">
            What kind of stock is this?
            <span className="text-accent-600 ml-0.5">*</span>
          </legend>
          {/* Real radio inputs, so arrow keys move between the options and
              screen readers announce the group and the current choice. */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LISTING_TYPE_OPTIONS.map((option) => {
              const active = values.listingType === option.value;
              const meta = listingTypeMeta(option.value);
              return (
                <label
                  key={option.value}
                  className={cx(
                    "flex items-center gap-3 px-3.5 py-3 rounded-xl border",
                    "cursor-pointer transition",
                    "focus-within:ring-4 focus-within:ring-brand-500/15",
                    active
                      ? "border-brand-500 bg-brand-50/70"
                      : "border-ink-200 bg-white hover:border-ink-300",
                  )}
                >
                  <input
                    type="radio"
                    name="listingType"
                    value={option.value}
                    checked={active}
                    onChange={() => setListingType(option.value)}
                    className="h-4 w-4 cursor-pointer accent-brand-600 focus:outline-none"
                  />
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                    <span
                      className={cx("h-2 w-2 rounded-full", meta.dotClass)}
                      aria-hidden="true"
                    />
                    {option.label}
                  </span>
                </label>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-ink-500">{listingMeta.description}</p>
        </fieldset>
      </FormSection>

      <FormSection
        title="Basics"
        description="What you are selling and how shoppers find it."
      >
        <Input
          label="Product name"
          required
          value={values.name}
          error={errors.name}
          placeholder="e.g. Noise cancelling headphones"
          onChange={(event) => setField("name", event.target.value)}
        />
        <Textarea
          label="Description"
          required
          rows={6}
          value={values.description}
          error={errors.description}
          placeholder="Materials, sizing, what's in the box…"
          onChange={(event) => setField("description", event.target.value)}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Category"
            required
            value={values.category}
            error={errors.category}
            onChange={(event) => setField("category", event.target.value)}
          >
            <option value="">Choose a category</option>
            {categoryGroups.map((group) => (
              <optgroup key={group.name} label={group.name}>
                {group.items.map((item) => (
                  <option key={item?.id ?? item?.title} value={item?.title}>
                    {item?.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
          <Input
            label="Tags"
            value={values.tags}
            hint="Comma separated keywords, e.g. audio, wireless"
            placeholder="audio, wireless"
            onChange={(event) => setField("tags", event.target.value)}
          />
        </div>
      </FormSection>

      {/* Only what describes wear sits behind this gate. Warranty, serial and
          accessories moved out: brand-new stock is, if anything, more likely
          to carry a warranty, and hiding the field while still posting a
          default of "0" would commit the seller to something they never
          chose. */}
      {graded && (
      <FormSection
        title="Condition report"
        description="Buyers cannot pick this device up and inspect it, so the grade you choose is the promise they are paying for. Grade against the published scale — a listing that arrives below its grade is a refund."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Select
              label="Condition grade"
              required
              value={values.condition}
              error={errors.condition}
              onChange={(event) => setField("condition", event.target.value)}
            >
              <option value="">Choose a condition grade</option>
              {CONDITION_GRADES.map((grade) => (
                <option key={grade.value} value={grade.value}>
                  {`${grade.label} (${grade.short})`}
                </option>
              ))}
            </Select>
            {/* The published definition, so the seller sees exactly what the
                grade commits them to before they publish. */}
            {selectedGrade?.description && (
              <p className="mt-1.5 text-xs text-ink-500">
                {selectedGrade.description}
              </p>
            )}
          </div>
          {showBatteryHealth && (
            <Input
              label="Battery health (%)"
              type="number"
              min="0"
              max="100"
              step="1"
              value={values.batteryHealth}
              error={errors.batteryHealth}
              hint="As reported by the device's own battery diagnostics. Leave blank if you cannot read it."
              placeholder="e.g. 89"
              onChange={(event) => setField("batteryHealth", event.target.value)}
            />
          )}
        </div>

        <div>
          <Textarea
            label="Condition notes"
            required={notesRequired}
            rows={4}
            maxLength={NOTES_LIMIT}
            value={values.conditionNotes}
            error={errors.conditionNotes}
            hint="Where the marks are, what has been replaced, anything a buyer would want to know."
            placeholder="e.g. Light scuff on the bottom-left corner of the lid. Screen and hinges unmarked. Battery replaced in March."
            onChange={(event) => setField("conditionNotes", event.target.value)}
          />
          <p className="mt-1.5 text-xs text-ink-400 text-right">
            {values.conditionNotes.length}/{NOTES_LIMIT}
          </p>
        </div>

        {/* The functional inspection.
            A grade says how the device looks; these say whether it works,
            which is the part a photograph cannot show and a buyer cannot
            check before paying. Nothing here is required: a seller who has
            not tested the camera should leave it unticked, because an
            untested box shows on the listing as untested rather than being
            quietly omitted. That is the whole point — the buyer sees the gaps,
            not just the claims. */}
        <div className="pt-1">
          <p className="text-sm font-medium text-ink-800">
            Functional tests you ran
          </p>
          <p className="mt-0.5 text-sm text-ink-500">
            Tick only what you actually tested. Anything left unticked is shown
            to the buyer as untested, and a ticked test the device fails is a
            refund you will be held to.
          </p>

          {values.category ? (
            <>
              <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                {availableChecks.map((check) => {
                  const checked = values.functionalChecks.includes(check.value);
                  return (
                    <label
                      key={check.value}
                      className={cx(
                        "flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-sm transition",
                        checked
                          ? "border-brand-300 bg-brand-50 text-ink-900"
                          : "border-ink-200 text-ink-700 hover:border-ink-300 hover:bg-ink-50",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCheck(check.value)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
                      />
                      <span>{check.label}</span>
                    </label>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-ink-400">
                {values.functionalChecks.length} of {availableChecks.length}{" "}
                tests confirmed for this department.
              </p>
            </>
          ) : (
            <p className="mt-3 rounded-lg border border-dashed border-ink-200 px-3 py-4 text-sm text-ink-500">
              Choose a category above and the tests for that kind of device
              will appear here.
            </p>
          )}
        </div>
      </FormSection>
      )}

      <FormSection
        title="Warranty & traceability"
        description="These apply to refurbished and brand-new stock alike, so they are asked for either way."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Warranty you offer"
            value={values.warrantyMonths}
            error={errors.warrantyMonths}
            onChange={(event) => setField("warrantyMonths", event.target.value)}
          >
            {WARRANTY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Input
            label="Serial / IMEI"
            value={values.serialNumber}
            error={errors.serialNumber}
            hint="Recorded for traceability — buyers only ever see the last 4 characters."
            placeholder="e.g. C02XK1YZPQ3R"
            onChange={(event) => setField("serialNumber", event.target.value)}
          />
        </div>
        <Input
          label="Included accessories"
          value={values.includedAccessories}
          error={errors.includedAccessories}
          hint="Comma separated, e.g. charger, cable, original box"
          placeholder="charger, cable, original box"
          onChange={(event) =>
            setField("includedAccessories", event.target.value)
          }
        />
      </FormSection>

      <FormSection
        title="Pricing & inventory"
        description="Shoppers see the selling price; the original price shows as a strike-through."
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Original price"
            type="number"
            min="0"
            step="0.01"
            value={values.originalPrice}
            error={errors.originalPrice}
            placeholder="0.00"
            onChange={(event) => setField("originalPrice", event.target.value)}
          />
          <Input
            label="Selling price"
            required
            type="number"
            min="0"
            step="0.01"
            value={values.discountPrice}
            error={errors.discountPrice}
            placeholder="0.00"
            onChange={(event) => setField("discountPrice", event.target.value)}
          />
          <Input
            label="Stock"
            required
            type="number"
            min="0"
            step="1"
            value={values.stock}
            error={errors.stock}
            placeholder="0"
            onChange={(event) => setField("stock", event.target.value)}
          />
        </div>
      </FormSection>

      <FormSection
        title="Images"
        description={UPLOAD_LIMIT_HINT}
      >
        <ImageDropzone
          inputId="product-images"
          previews={previews}
          onAdd={addFiles}
          onRemove={removeImage}
          error={imageError}
          preparing={preparing}
          icon={<AiOutlinePlusCircle size={26} />}
        />
      </FormSection>

      <div className="flex items-center justify-end gap-3">
        <Button
          variant="secondary"
          to="/dashboard-products"
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button type="submit" loading={submitting} disabled={preparing}>
          {preparing ? "Resizing images…" : "Create product"}
        </Button>
      </div>
    </form>
  );
};

export default CreateProduct;
