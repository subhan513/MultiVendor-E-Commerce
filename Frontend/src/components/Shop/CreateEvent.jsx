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
  listingTypeMeta,
  requiresGrading,
} from "../../static/refurbished";
import { createevent } from "../../redux/actions/event";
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

const addDays = (isoDate, days) => {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const CreateEvent = () => {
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
    startDate: "",
    endDate: "",
    condition: "",
    warrantyMonths: "0",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const categories = useMemo(
    () => (Array.isArray(categoriesData) ? categoriesData : []),
    [],
  );

  // Two departments share this form, so the 18 categories are offered as
  // groups rather than one flat list. The group names and their order come
  // from the data, not from a list repeated here.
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
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const minEndDate = values.startDate ? addDays(values.startDate, 1) : today;
  const selectedGrade = conditionGrade(values.condition);
  // A promotion can run on brand-new stock just as well as on graded stock,
  // so the condition block here is gated the same way the product form is.
  const listingMeta = listingTypeMeta(values.listingType);
  const graded = requiresGrading(values.listingType);

  useEffect(() => {
    dispatch({ type: "clearErrors" });
  }, [dispatch]);

  const setField = (key, value) => {
    setValues((prev) => {
      // Changing the start date can invalidate an earlier end date.
      if (key === "startDate" && prev.endDate && prev.endDate <= value) {
        return { ...prev, startDate: value, endDate: "" };
      }
      return { ...prev, [key]: value };
    });
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  // Switching the listing type hides or reveals the condition field, so the
  // error on it goes with the switch — a seller cannot clear an error on a
  // field that is no longer on screen. The chosen grade itself is kept, so
  // flipping to new and back does not lose it; handleSubmit decides whether
  // it is actually sent.
  const setListingType = (nextType) => {
    setValues((prev) => ({ ...prev, listingType: nextType }));
    setErrors((prev) => ({
      ...prev,
      listingType: undefined,
      condition: undefined,
    }));
  };

  const validate = () => {
    const next = {};
    if (!values.name.trim()) next.name = "Event name is required.";
    if (!values.description.trim()) {
      next.description = "Describe what is on offer.";
    } else if (values.description.trim().length < 20) {
      next.description = "Use at least 20 characters.";
    }
    if (!values.category) next.category = "Pick a category.";

    const discount = Number(values.discountPrice);
    if (values.discountPrice === "") {
      next.discountPrice = "Set the event price.";
    } else if (!Number.isFinite(discount) || discount <= 0) {
      next.discountPrice = "Enter a price greater than 0.";
    }

    if (values.originalPrice !== "") {
      const original = Number(values.originalPrice);
      if (!Number.isFinite(original) || original < 0) {
        next.originalPrice = "Enter a valid amount.";
      } else if (Number.isFinite(discount) && discount > original) {
        next.originalPrice =
          "The original price should be higher than the event price.";
      }
    }

    const stock = Number(values.stock);
    if (values.stock === "") {
      next.stock = "Enter how many units are available.";
    } else if (!Number.isInteger(stock) || stock < 0) {
      next.stock = "Stock must be a whole number.";
    }

    // Brand-new stock has no wear to grade, and the condition field is not
    // rendered for it — so this rule is skipped rather than silently failing.
    if (graded && !values.condition) {
      next.condition = "Select the condition grade for this device.";
    }

    if (!values.startDate) {
      next.startDate = "Choose when the event starts.";
    } else if (values.startDate < today) {
      next.startDate = "The start date cannot be in the past.";
    }

    if (!values.endDate) {
      next.endDate = "Choose when the event ends.";
    } else if (values.startDate && values.endDate <= values.startDate) {
      next.endDate = "The end date must be after the start date.";
    }

    if (images.length === 0) {
      setImageError("Add at least one event image.");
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
    newForm.append("startDate", values.startDate);
    newForm.append("endDate", values.endDate);
    newForm.append("listingType", values.listingType);
    if (graded) {
      newForm.append("condition", values.condition);
    }
    // A warranty applies to new stock too, so this one is always sent.
    newForm.append("warrantyMonths", values.warrantyMonths);

    setSubmitting(true);
    try {
      // The thunk reports through the store instead of throwing, so read the
      // outcome once it settles rather than watching `success` in an effect —
      // a stale `success` used to redirect this screen the moment it mounted.
      await dispatch(createevent(newForm));
      // `success` is the authoritative flag: the thunk can record a failure
      // with an undefined message, which must not read as success.
      const { error: createError, success } = store.getState().events;

      if (createError || !success) {
        toast.error(
          createError || "Could not create that event. Please try again.",
        );
        dispatch({ type: "clearErrors" });
        return;
      }

      toast.success("Event created successfully.");
      clearImages();
      dispatch({ type: "clearErrors" });
      navigate("/dashboard-events");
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
        title="Event basics"
        description="A time-boxed promotion shown on the storefront's events page."
      >
        <Input
          label="Event name"
          required
          value={values.name}
          error={errors.name}
          placeholder="e.g. Winter clearance — headphones"
          onChange={(event) => setField("name", event.target.value)}
        />
        <Textarea
          label="Description"
          required
          rows={6}
          value={values.description}
          error={errors.description}
          placeholder="What is included, and why it is a good deal…"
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
            hint="Comma separated keywords"
            placeholder="sale, winter"
            onChange={(event) => setField("tags", event.target.value)}
          />
        </div>
      </FormSection>

      {/* Grading is the only part gated on the listing type. Warranty sits in
          its own section below, because a promotion on brand-new stock can
          carry one just as readily as one on a graded device. */}
      {graded && (
      <FormSection
        title="Condition report"
        description="A promotion still ships a used device. Buyers cannot inspect it, so the grade you choose is the promise they are paying for."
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
        </div>
      </FormSection>
      )}

      <FormSection
        title="Warranty"
        description="Offered on refurbished and brand-new stock alike, so it is asked for either way."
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
        </div>
      </FormSection>

      <FormSection
        title="Pricing & inventory"
        description="The event price is what buyers pay while the event runs."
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
            label="Event price"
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
        title="Schedule"
        description="The event appears on the storefront between these two dates."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Start date"
            required
            type="date"
            min={today}
            value={values.startDate}
            error={errors.startDate}
            onChange={(event) => setField("startDate", event.target.value)}
          />
          <Input
            label="End date"
            required
            type="date"
            min={minEndDate}
            disabled={!values.startDate}
            value={values.endDate}
            error={errors.endDate}
            hint={!values.startDate ? "Pick a start date first." : undefined}
            onChange={(event) => setField("endDate", event.target.value)}
          />
        </div>
      </FormSection>

      <FormSection
        title="Images"
        description={UPLOAD_LIMIT_HINT}
      >
        <ImageDropzone
          inputId="event-images"
          previews={previews}
          onAdd={addFiles}
          onRemove={removeImage}
          error={imageError}
          preparing={preparing}
          icon={<AiOutlinePlusCircle size={26} />}
        />
      </FormSection>

      <div className="flex items-center justify-end gap-3">
        <Button variant="secondary" to="/dashboard-events" disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting} disabled={preparing}>
          {preparing ? "Resizing images…" : "Create event"}
        </Button>
      </div>
    </form>
  );
};

export default CreateEvent;
