import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AiOutlinePlusCircle } from "react-icons/ai";
import { toast } from "react-toastify";
import { categoriesData } from "../../static/data";
import {
  CONDITION_GRADES,
  WARRANTY_OPTIONS,
  conditionGrade,
  expectsBatteryHealth,
} from "../../static/refurbished";
import { createProduct } from "../../redux/actions/product";
import { Button, Card, Input, Select, Textarea } from "../ui";
import { ImageDropzone } from "./ImagePicker";
import { useImagePicker } from "./useImagePicker";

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
  } = useImagePicker();

  const [values, setValues] = useState({
    name: "",
    description: "",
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
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const categories = useMemo(
    () => (Array.isArray(categoriesData) ? categoriesData : []),
    [],
  );

  const selectedGrade = conditionGrade(values.condition);
  // Only battery-powered departments are asked for a health reading; a desktop
  // or a lens has nothing to report.
  const showBatteryHealth = expectsBatteryHealth(values.category);
  const notesRequired = GRADES_NEEDING_NOTES.includes(values.condition);

  // A previous create leaves `success` true in the store, which used to make
  // this screen redirect the moment it mounted. Clear it on entry.
  useEffect(() => {
    dispatch({ type: "clearErrors" });
  }, [dispatch]);

  const setField = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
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
    newForm.append("condition", values.condition);
    newForm.append("conditionNotes", values.conditionNotes.trim());
    newForm.append("warrantyMonths", values.warrantyMonths);
    if (showBatteryHealth && values.batteryHealth !== "") {
      newForm.append("batteryHealth", values.batteryHealth.trim());
    }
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
            {categories.map((item) => (
              <option key={item?.id ?? item?.title} value={item?.title}>
                {item?.title}
              </option>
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

      <FormSection
        title="Condition & warranty"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Serial / IMEI"
            value={values.serialNumber}
            error={errors.serialNumber}
            hint="Recorded for traceability — buyers only ever see the last 4 characters."
            placeholder="e.g. C02XK1YZPQ3R"
            onChange={(event) => setField("serialNumber", event.target.value)}
          />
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
        </div>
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
        description="JPG, PNG, WEBP or GIF. Up to 5 MB each — the first image is used as the thumbnail."
      >
        <ImageDropzone
          inputId="product-images"
          previews={previews}
          onAdd={addFiles}
          onRemove={removeImage}
          error={imageError}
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
        <Button type="submit" loading={submitting}>
          Create product
        </Button>
      </div>
    </form>
  );
};

export default CreateProduct;
