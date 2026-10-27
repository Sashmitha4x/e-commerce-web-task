import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Order from "../models/Order.js";
import { isDbConnected } from "../config/db.js";
import { signToken } from "../middleware/authMiddleware.js";

export let memoryUsers = [
  {
    _id: "admin-aura-001",
    name: "Sashmitha N.",
    email: "admin@auspify.com",
    passwordHash: bcrypt.hashSync("Admin@2026!", 10),
    role: "admin",
    status: "Active",
    phone: "+94 77 123 4567",
    streetAddress: "",
    city: "",
    postalCountry: "",
    currency: "USD",
    smsAlerts: true,
    flashDropAlerts: true,
    passkeySync: true,
    createdAt: new Date().toISOString(),
  },
];

const formatUser = (user) => {
  const isAdmin = user.role === "admin";
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role || "customer",
    status: user.status || "Active",
    phone: user.phone ?? "",
    streetAddress: isAdmin ? "" : user.streetAddress ?? "",
    city: isAdmin ? "" : user.city ?? "",
    postalCountry: isAdmin ? "" : user.postalCountry ?? "",
    currency: user.currency || "USD",
    smsAlerts: user.smsAlerts ?? true,
    flashDropAlerts: user.flashDropAlerts ?? true,
    passkeySync: user.passkeySync ?? true,
    createdAt: user.createdAt,
  };
};

// Checks by role: "admin" so changing the Admin's email/password NEVER creates a duplicate Admin account!
const ensureAdminAccount = async () => {
  if (!isDbConnected()) return;
  const admins = await User.find({ role: "admin" }).sort({ updatedAt: -1 });

  if (admins.length === 0) {
    await User.create({
      name: "Sashmitha N.",
      email: "admin@auspify.com",
      password: "Admin@2026!",
      role: "admin",
      status: "Active",
      phone: "+94 77 123 4567",
      streetAddress: "",
      city: "",
      postalCountry: "",
      currency: "USD",
    });
  } else if (admins.length > 1) {
    // If a duplicate default admin@auspify.com was created after you changed your Admin email, keep your updated Admin and remove the duplicate
    const customizedAdmin =
      admins.find((a) => a.email !== "admin@auspify.com") || admins[0];
    for (const adm of admins) {
      if (String(adm._id) !== String(customizedAdmin._id)) {
        await User.findByIdAndDelete(adm._id);
      }
    }
  }
};

export const getCurrentSessionUser = async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
};

export const registerCustomer = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      streetAddress,
      city,
      postalCountry,
      currency,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and passphrase are required.",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Passphrase must be at least 6 characters.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (isDbConnected()) {
      const exists = await User.findOne({ email: cleanEmail });
      if (exists) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists. Please Sign In.",
        });
      }

      const user = await User.create({
        name: name.trim(),
        email: cleanEmail,
        password,
        role: "customer",
        status: "Active",
        phone: phone ? phone.trim() : "",
        streetAddress: streetAddress ? streetAddress.trim() : "",
        city: city ? city.trim() : "",
        postalCountry: postalCountry ? postalCountry.trim() : "",
        currency: currency || "USD",
      });

      const token = signToken(user._id, user.role);
      return res.status(201).json({
        success: true,
        token,
        user: formatUser(user),
      });
    }

    const existsMem = memoryUsers.find((u) => u.email === cleanEmail);
    if (existsMem) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please Sign In.",
      });
    }

    const newMemUser = {
      _id: `cust-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      passwordHash: await bcrypt.hash(password, 10),
      role: "customer",
      status: "Active",
      phone: phone ? phone.trim() : "",
      streetAddress: streetAddress ? streetAddress.trim() : "",
      city: city ? city.trim() : "",
      postalCountry: postalCountry ? postalCountry.trim() : "",
      currency: currency || "USD",
      smsAlerts: true,
      flashDropAlerts: true,
      passkeySync: true,
      createdAt: new Date().toISOString(),
    };
    memoryUsers.push(newMemUser);

    const token = signToken(newMemUser._id, newMemUser.role);
    return res.status(201).json({
      success: true,
      token,
      user: formatUser(newMemUser),
    });
  } catch (err) {
    next(err);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and passphrase are required.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (isDbConnected()) {
      await ensureAdminAccount();
      const user = await User.findOne({ email: cleanEmail }).select("+password");
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or passphrase. Please check your credentials.",
        });
      }
      if (user.status === "Suspended") {
        return res.status(403).json({
          success: false,
          code: "ACCOUNT_SUSPENDED",
          message: "This account has been suspended by an administrator.",
        });
      }
      const token = signToken(user._id, user.role);
      return res.status(200).json({
        success: true,
        token,
        user: formatUser(user),
      });
    }

    const memUser = memoryUsers.find((u) => u.email === cleanEmail);
    if (!memUser || !(await bcrypt.compare(password, memUser.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or passphrase. Please check your credentials.",
      });
    }
    if (memUser.status === "Suspended") {
      return res.status(403).json({
        success: false,
        code: "ACCOUNT_SUSPENDED",
        message: "This account has been suspended by an administrator.",
      });
    }

    const token = signToken(memUser._id, memUser.role);
    return res.status(200).json({
      success: true,
      token,
      user: formatUser(memUser),
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === "admin";
    const fields = isAdmin
      ? ["name", "email", "phone", "currency", "smsAlerts", "flashDropAlerts", "passkeySync"]
      : [
          "name",
          "email",
          "phone",
          "streetAddress",
          "city",
          "postalCountry",
          "currency",
          "smsAlerts",
          "flashDropAlerts",
          "passkeySync",
        ];

    if (isDbConnected()) {
      const user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ success: false, message: "Account not found." });
      }

      // Check if new email is already taken by another user
      if (req.body.email) {
        const cleanEmail = req.body.email.toLowerCase().trim();
        const duplicate = await User.findOne({
          email: cleanEmail,
          _id: { $ne: user._id },
        });
        if (duplicate) {
          // If the duplicate is an old auto-seeded admin account and the current user is admin, remove the old one
          if (isAdmin && duplicate.role === "admin") {
            await User.findByIdAndDelete(duplicate._id);
          } else {
            return res.status(409).json({
              success: false,
              message: "That email address is already in use by another account.",
            });
          }
        }
        user.email = cleanEmail;
      }

      fields.forEach((f) => {
        if (f !== "email" && req.body[f] !== undefined) {
          user[f] = typeof req.body[f] === "string" ? req.body[f].trim() : req.body[f];
        }
      });

      if (isAdmin) {
        user.streetAddress = "";
        user.city = "";
        user.postalCountry = "";
      }

      await user.save();
      return res.status(200).json({ success: true, user: formatUser(user) });
    }

    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        req.user[f] =
          f === "email"
            ? req.body[f].toLowerCase().trim()
            : typeof req.body[f] === "string"
            ? req.body[f].trim()
            : req.body[f];
      }
    });
    return res.status(200).json({ success: true, user: formatUser(req.user) });
  } catch (err) {
    next(err);
  }
};

export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New passphrase must be at least 6 characters long.",
      });
    }

    if (isDbConnected()) {
      const user = await User.findById(req.user._id).select("+password");
      if (!currentPassword || !(await user.comparePassword(currentPassword))) {
        return res.status(401).json({
          success: false,
          message: "Current master passphrase is incorrect.",
        });
      }
      user.password = newPassword;
      await user.save();
    } else {
      const valid = await bcrypt.compare(currentPassword || "", req.user.passwordHash);
      if (!valid) {
        return res.status(401).json({
          success: false,
          message: "Current master passphrase is incorrect.",
        });
      }
      req.user.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    res.status(200).json({
      success: true,
      message: "Passphrase updated and re-encrypted successfully.",
    });
  } catch (err) {
    next(err);
  }
};

export const getAllUsersAdmin = async (_req, res, next) => {
  try {
    if (isDbConnected()) {
      const customers = await User.find({ role: "customer" })
        .sort({ createdAt: -1 })
        .lean();
      return res.status(200).json({
        success: true,
        count: customers.length,
        data: customers.map(formatUser),
      });
    }

    const memCustomers = memoryUsers.filter((u) => u.role === "customer");
    return res.status(200).json({
      success: true,
      count: memCustomers.length,
      data: memCustomers.map(formatUser),
    });
  } catch (err) {
    next(err);
  }
};

export const adminUpdateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, phone, streetAddress, city, postalCountry, status, currency } = req.body;

    if (isDbConnected()) {
      const user = await User.findById(id);
      if (!user || user.role === "admin") {
        return res
          .status(404)
          .json({ success: false, message: "Customer account not found." });
      }
      if (name !== undefined) user.name = name.trim();
      if (phone !== undefined) user.phone = phone.trim();
      if (streetAddress !== undefined) user.streetAddress = streetAddress.trim();
      if (city !== undefined) user.city = city.trim();
      if (postalCountry !== undefined) user.postalCountry = postalCountry.trim();
      if (currency !== undefined) user.currency = currency;
      if (status !== undefined) user.status = status;

      await user.save();
      return res.status(200).json({ success: true, data: formatUser(user) });
    }

    memoryUsers = memoryUsers.map((u) =>
      String(u._id) === String(id) && u.role !== "admin"
        ? {
            ...u,
            name: name ?? u.name,
            phone: phone ?? u.phone,
            streetAddress: streetAddress ?? u.streetAddress,
            city: city ?? u.city,
            postalCountry: postalCountry ?? u.postalCountry,
            currency: currency ?? u.currency,
            status: status ?? u.status,
          }
        : u
    );
    const updated = memoryUsers.find((u) => String(u._id) === String(id));
    res.status(200).json({ success: true, data: formatUser(updated) });
  } catch (err) {
    next(err);
  }
};

export const adminDeleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      const target = await User.findById(id);
      if (!target || target.role === "admin") {
        return res.status(400).json({
          success: false,
          message: "Customer account not found or protected.",
        });
      }
      await Order.deleteMany({ user: target._id });
      await User.findByIdAndDelete(id);
      return res.status(200).json({
        success: true,
        message: "Customer account and associated data removed.",
      });
    }

    memoryUsers = memoryUsers.filter(
      (u) => String(u._id) !== String(id) || u.role === "admin"
    );
    res.status(200).json({
      success: true,
      message: "Customer account removed.",
    });
  } catch (err) {
    next(err);
  }
};