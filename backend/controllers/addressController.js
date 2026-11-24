import { User } from "../models/User.js";

const serializeAddress = (address) => ({
  id: String(address._id),
  fullName: address.fullName,
  phone: address.phone,
  house: address.house,
  street: address.street,
  city: address.city,
  state: address.state,
  pincode: address.pincode,
  instructions: address.instructions || "",
});

export const validateDeliveryAddress = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Delivery address must be an object." };
  }
  for (const field of ["fullName", "phone", "house", "street", "city", "state", "pincode", "instructions"]) {
    if (body[field] !== undefined && typeof body[field] !== "string") {
      return { error: `Address ${field} must be a string.` };
    }
  }

  const address = {
    fullName: body.fullName?.trim() || "",
    phone: body.phone?.trim() || "",
    house: body.house?.trim() || "",
    street: body.street?.trim() || "",
    city: body.city?.trim() || "",
    state: body.state?.trim() || "",
    pincode: body.pincode?.trim() || "",
    instructions: body.instructions?.trim() || "",
  };

  if (address.fullName.length < 2 || address.fullName.length > 60) {
    return { error: "Full name must be between 2 and 60 characters." };
  }
  if (!/^(?:\+91[-\s]?)?[6-9]\d{9}$/.test(address.phone)) {
    return { error: "Enter a valid 10-digit Indian phone number." };
  }
  if (!address.house || address.house.length > 150) {
    return { error: "House or building details are required (maximum 150 characters)." };
  }
  if (!address.street || address.street.length > 150) {
    return { error: "Street or locality is required (maximum 150 characters)." };
  }
  if (address.city.length < 2 || address.city.length > 80) {
    return { error: "City must be between 2 and 80 characters." };
  }
  if (address.state.length < 2 || address.state.length > 80) {
    return { error: "State must be between 2 and 80 characters." };
  }
  if (!/^\d{6}$/.test(address.pincode)) {
    return { error: "PIN code must contain exactly 6 digits." };
  }
  if (address.instructions.length > 300) {
    return { error: "Delivery instructions cannot exceed 300 characters." };
  }
  return { address };
};

export const getCustomerAddresses = async (req, res) => {
  try {
    const addresses = (req.user.addresses || []).map(serializeAddress);
    const legacy = req.user.address || {};
    if (
      addresses.length === 0 &&
      [legacy.street, legacy.city, legacy.state, legacy.pincode].some((value) => value?.trim())
    ) {
      addresses.push({
        id: "legacy-profile-address",
        fullName: req.user.name,
        phone: req.user.phone || "",
        house: "",
        street: legacy.street || "",
        city: legacy.city || "",
        state: legacy.state || "",
        pincode: legacy.pincode || "",
        instructions: "",
        legacy: true,
      });
    }

    return res.status(200).json({ success: true, addresses });
  } catch (error) {
    console.error("[Customer Address Fetch Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery addresses.",
    });
  }
};

export const saveCustomerAddress = async (req, res) => {
  try {
    const { address, error } = validateDeliveryAddress(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found.",
      });
    }
    if (user.addresses.length >= 20) {
      return res.status(400).json({
        success: false,
        message: "You can save up to 20 delivery addresses.",
      });
    }

    user.addresses.push(address);
    await user.save();

    return res.status(201).json({
      success: true,
      message: "Delivery address saved.",
      address: serializeAddress(user.addresses[user.addresses.length - 1]),
      addresses: user.addresses.map(serializeAddress),
    });
  } catch (error) {
    console.error("[Customer Address Save Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save delivery address.",
    });
  }
};
