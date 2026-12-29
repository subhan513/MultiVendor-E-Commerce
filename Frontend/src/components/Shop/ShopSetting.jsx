import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { AiOutlineCamera } from "react-icons/ai";
import { toast } from "react-toastify";
import { server } from "../../server";
import { loadSeller } from "../../redux/actions/user";
import { getApiErrorMessage } from "../../utils/apiError";
import { Button, Card, Input, Skeleton, Textarea } from "../ui";
import { Avatar } from "./dashboardUi";
import { AVATAR_LIMIT_LABEL, MAX_IMAGE_BYTES } from "./useImagePicker";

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

const ShopSetting = () => {
  const dispatch = useDispatch();
  const { seller, loading } = useSelector((state) => state.seller);

  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [values, setValues] = useState({
    name: "",
    description: "",
    address: "",
    phoneNumber: "",
    zipCode: "",
  });

  const sellerId = seller?._id;

  // `seller` arrives after the first render, so seed the form once it lands.
  useEffect(() => {
    if (!seller) return;
    setValues({
      name: seller.name || "",
      description: seller.description || "",
      address: seller.address || "",
      phoneNumber: seller.phoneNumber ? String(seller.phoneNumber) : "",
      zipCode: seller.zipCode ? String(seller.zipCode) : "",
    });
  }, [sellerId, seller]);

  // Object URLs for the local avatar preview must be released.
  useEffect(() => {
    if (!avatarPreview) return undefined;
    return () => URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  const setField = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file (JPG, PNG, WEBP or GIF).");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(
        `That image is larger than ${AVATAR_LIMIT_LABEL}. Please pick a smaller one.`,
      );
      return;
    }

    setAvatarPreview(URL.createObjectURL(file));
    setUploading(true);

    const formData = new FormData();
    formData.append("image", file);

    try {
      await axios.put(`${server}/shop/update-shop-profile`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });
      toast.success("Shop photo updated.");
      dispatch(loadSeller());
    } catch (error) {
      setAvatarPreview(null);
      toast.error(getApiErrorMessage(error, "Could not update your photo."));
    } finally {
      setUploading(false);
    }
  };

  const validate = () => {
    const next = {};
    if (!values.name.trim()) next.name = "Your shop needs a name.";
    if (!values.address.trim()) next.address = "Add a shop address.";

    const digits = values.phoneNumber.replace(/\D/g, "");
    if (!values.phoneNumber.trim()) {
      next.phoneNumber = "Add a contact number.";
    } else if (digits.length < 7) {
      next.phoneNumber = "That phone number looks too short.";
    }

    if (!values.zipCode.trim()) {
      next.zipCode = "Add a zip or postal code.";
    } else if (!/^\d{3,10}$/.test(values.zipCode.trim())) {
      next.zipCode = "Use 3–10 digits.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const updateHandler = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    try {
      await axios.put(
        `${server}/shop/update-seller-info`,
        {
          name: values.name.trim(),
          address: values.address.trim(),
          zipCode: values.zipCode.trim(),
          phoneNumber: values.phoneNumber.trim(),
          description: values.description.trim(),
        },
        { withCredentials: true },
      );
      toast.success("Shop details saved.");
      dispatch(loadSeller());
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save your changes."));
    } finally {
      setSubmitting(false);
    }
  };

  if (!seller && loading) {
    return (
      <div className="max-w-3xl space-y-5">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="New shop photo preview"
                className="w-28 h-28 rounded-full object-cover"
              />
            ) : (
              <Avatar
                src={seller?.avatar?.url}
                name={seller?.name}
                size={112}
                className="text-2xl"
              />
            )}
            <input
              type="file"
              id="shop-avatar"
              className="sr-only"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleAvatarChange}
            />
            <label
              htmlFor="shop-avatar"
              aria-label="Change shop photo"
              title="Change shop photo"
              className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-white border border-ink-200 shadow-card flex items-center justify-center cursor-pointer text-ink-600 hover:text-brand-600 transition"
            >
              <AiOutlineCamera size={18} aria-hidden="true" />
            </label>
          </div>

          <div className="text-center sm:text-left">
            <h2 className="text-lg font-semibold text-ink-900">
              {seller?.name || "Your shop"}
            </h2>
            <p className="text-sm text-ink-500 mt-0.5">
              {seller?.email || "—"}
            </p>
            <p className="text-xs text-ink-400 mt-2">
              {uploading
                ? "Uploading your new photo…"
                : `Square images work best. Up to ${AVATAR_LIMIT_LABEL}.`}
            </p>
          </div>
        </div>
      </Card>

      <form onSubmit={updateHandler} className="space-y-5" noValidate>
        <FormSection
          title="Shop profile"
          description="This is what customers see on your shop page."
        >
          <Input
            label="Shop name"
            required
            value={values.name}
            error={errors.name}
            onChange={(event) => setField("name", event.target.value)}
          />
          <Textarea
            label="Shop description"
            rows={5}
            value={values.description}
            placeholder="Tell shoppers what you sell and what makes your shop different."
            onChange={(event) => setField("description", event.target.value)}
          />
        </FormSection>

        <FormSection
          title="Contact & location"
          description="Used on invoices and for delivery coordination."
        >
          <Input
            label="Shop address"
            required
            value={values.address}
            error={errors.address}
            onChange={(event) => setField("address", event.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone number"
              required
              type="tel"
              value={values.phoneNumber}
              error={errors.phoneNumber}
              onChange={(event) => setField("phoneNumber", event.target.value)}
            />
            <Input
              label="Zip / postal code"
              required
              inputMode="numeric"
              value={values.zipCode}
              error={errors.zipCode}
              onChange={(event) => setField("zipCode", event.target.value)}
            />
          </div>
        </FormSection>

        <div className="flex items-center justify-end gap-3">
          <Button
            variant="secondary"
            to={seller?._id ? `/shop/${seller._id}` : "/dashboard"}
            disabled={submitting}
          >
            View shop page
          </Button>
          <Button type="submit" loading={submitting}>
            Save changes
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ShopSetting;
