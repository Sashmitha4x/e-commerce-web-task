import Product from "../models/Product.js";
import { isDbConnected } from "../config/db.js";

export const INITIAL_PRODUCTS = [
  {
    sku: "PRD-2026-001",
    title: "Sony WH-1000XM6 Studio ANC Headphones",
    category: "Audio & Studio",
    price: 399.0,
    originalPrice: 449.0,
    stock: 14,
    lowStockThreshold: 3,
    rating: 4.9,
    reviewsCount: 128,
    badge: "-12% SALE",
    shortDesc: "Custom 40mm carbon dynamic drivers • 38h ANC lossless playback.",
    description:
      "Engineered with proprietary 40mm carbon dynamic transducers, ultra-low-latency Bluetooth 5.4 LE Audio, and 38-hour battery longevity calibrated for pristine studio monitoring.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDjLZLBEVxRLqaVEVurXEtzyRwPyJKwQ5klLw-n1v2nmsY8eEUZ_jxhaaTyA4EqDGAlFWoHuw6gDdm6dc6JZqZ9mZosuq1RCrDX84mSaD_yTxJZPNKtUbIuEON7qRhA6hMSDhQwlEJeM0NetJOg8EW4ds108Zusr0FR1yxGHk1HUqZhP27WbjdrIRKPboXAPOMmcgYPg_8wuYrH3XeT4kbLtVy2KQ4qBRtcP2iNslDG5OI8hle2gj1yAQ",
    featured: true,
    specs: {
      "Transducer Matrix": "40mm Planar-Carbon Matrix",
      "Acoustic Response": "4Hz – 40,000Hz (Lossless Hi-Res)",
      "Active Isolation": "Dual QN3 HD Noise Cancelling",
      "DAC Integration": "32-bit Discrete Audio Architecture",
    },
  },
  {
    sku: "PRD-2026-002",
    title: "Keychron Q1 Pro Wireless Aluminum Keyboard",
    category: "Mechanical Keyboards",
    price: 219.0,
    originalPrice: 250.0,
    stock: 2,
    lowStockThreshold: 3,
    rating: 4.8,
    reviewsCount: 89,
    badge: "FLASH DROP",
    shortDesc: "CNC machined aluminum • Double-gasket mount • Gateron Jupiter switches.",
    description:
      "Full CNC machined 6063 aluminum body with double-gasket design, QMK/VIA wireless programmability, and hot-swappable tactile mechanical switches.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCZ0jqsGYXwATiTnS31Do4Rbr1wGMiy2mKivC_9Wv0pqaGUSGKZIXhrXSrHuzuUnuBIEQWPumrh2BGiZjFeOGdfZDkFm_l8vxOACCj1zpH_qmmMsB6JzwQ8h2S5dD8QV3wlFgrXHFq2fRWNI825XEo4qOjf_P0QvozUxK7UkLg7yMzKayklM_a3WIgipQVqGCZfS_eGiiUEnLqwzQek_nIOJOjlKnQ5xup36CMq1uhSzPMjrNtrA8cSRw",
    featured: true,
    specs: {
      "Chassis Material": "6063 CNC Machined Aluminum",
      "Switch Type": "K Pro Banana Tactile (Hot-Swap)",
      "Connectivity": "Bluetooth 5.1 + Type-C Wired (1000Hz)",
      "Battery Capacity": "4000mAh Li-Polymer",
    },
  },
  {
    sku: "PRD-2026-003",
    title: "Apple Studio Display 27-inch 5K Retina",
    category: "Displays & Lighting",
    price: 1599.0,
    originalPrice: 1749.0,
    stock: 9,
    lowStockThreshold: 3,
    rating: 4.9,
    reviewsCount: 214,
    badge: "-8% SALE",
    shortDesc: "5120x2880 resolution • 600 nits • 12MP Center Stage camera.",
    description:
      "27-inch 5K Retina display with 14.7 million pixels, P3 wide color gamut, True Tone technology, and studio-quality six-speaker sound system with Spatial Audio.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCQyAY2AnGoVBnKXoNVn5kODDN6UhrJ4v1XN6gIOwebD56XJzec8oXkOnjQVt7Br1_Z8cAPtmEvP2_oPaH9SO-s2fmJlA8X7eORAT4yQZK644ibRgAFGvjL4XA4Ehgwi9G4CBhsnDWijYM4mJvKtX0l6ONZY0--48hDnYDOOkiR3iKSf2aeJ6UyzOqgRI3trBJkJCuO9mgiVr4seCSeDsDF3Ey8AXwpDBNjT30o723tJYATLbUGpBnTjg",
    featured: false,
    specs: {
      "Panel Resolution": "5120 × 2880 (218 PPI 5K Retina)",
      "Peak Brightness": "600 nits • 1 Billion Colors (P3)",
      "Host Delivery": "96W Thunderbolt 3 Host Charging",
      "Enclosure": "Recycled Bead-Blasted Aluminum",
    },
  },
  {
    sku: "PRD-2026-004",
    title: "Logitech MX Master 4S Wireless Precision Mouse",
    category: "Workstation & Compute",
    price: 129.0,
    originalPrice: null,
    stock: 31,
    lowStockThreshold: 5,
    rating: 4.9,
    reviewsCount: 340,
    badge: "",
    shortDesc: "8K DPI AnySurface sensor • MagSpeed electromagnetic scroll mechanism.",
    description:
      "Sculpted ergonomic silhouette engineered for speed and precision, featuring Quiet Click switches, 8000 DPI optical glass tracking, and MagSpeed wheel.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAemfOnQ3rOYKrBV2JrjUff5Si2O0Nqe_MpEQuZYVCI78cdXEcjhcZ02cs-HDzE4enGgLVK1E-TvdCUlAknWS7FF3trL_NXdpp0qqB_yRfeQiQ2kJ7oKuzupYFFnRhWuucVtugNCi4zurUx9JxFmyOP0sfDXm9jISFzuWdNOs6Dl1z-ye6wLZU9RqsTDE7TQQHYX5Uh2GVIe56bAKwtZMjwWmdWY6kF0BoujTTgm3unmM8CqorIxo_BJw",
    featured: false,
    specs: {
      "Optical Sensor": "Darkfield High-Precision 8000 DPI",
      "Scroll Wheel": "MagSpeed Machined Steel Electromagnetic",
      "Multi-Device": "3-Host Logi Bolt + Bluetooth LE",
      "Acoustic Profile": "90% Noise-Reduced Tactile Switches",
    },
  },
  {
    sku: "PRD-2026-005",
    title: "Teenage Engineering OP-XY Dynamic Synthesizer",
    category: "Audio & Studio",
    price: 1899.0,
    originalPrice: null,
    stock: 3,
    lowStockThreshold: 3,
    rating: 5.0,
    reviewsCount: 42,
    badge: "NEW ARRIVAL",
    shortDesc: "64-step sequencer • Multi-timbral sound engine • Machined matte black body.",
    description:
      "Flagship portable synthesizer, sampler, and sequencer housed in a precision-milled matte black anodized aluminum chassis with dual-CPU processing.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDbg5RWh0cZ7KrrIS-G9pwRchoxkh8JM3LbiQKWY76Qq4JFx6NFoap-UnoTIPAbYl6D31cg6_8_AOTRwzpalqONrFJwf9rgWuFaRlmRMGf8vemRI3XHmLVMOuugqctJyPEfDb4E0K5H1IwCSLYiYyfYtmG73Y2sOt3Z1HAPT1lgDOnT_OA2gZjfK9AXs037YbExON6KGBUrUaVLF_Rr_HKxV4uamDcs5RhB6SWJadyjtFTcEZz0e13mcw",
    featured: true,
    specs: {
      "Architecture": "Dual-DSP 8-Engine Synthesis",
      "Sequencer": "64-Step Punch-In FX & Brain Chord",
      "Construction": "Hard-Anodized Matte Black Aluminum",
      "Battery": "16-Hour Continuous Studio Session",
    },
  },
  {
    sku: "PRD-2026-006",
    title: "CalDigit TS4 Thunderbolt 4 Station 18-Port",
    category: "Workstation & Compute",
    price: 379.0,
    originalPrice: null,
    stock: 18,
    lowStockThreshold: 4,
    rating: 4.8,
    reviewsCount: 175,
    badge: "",
    shortDesc: "98W Power Delivery • Dual 6K 60Hz display support • 2.5GbE LAN.",
    description:
      "The gold standard Thunderbolt 4 workstation dock featuring 18 ports of connectivity, 98W sustained host charging, and 2.5 Gigabit Ethernet.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCdpnUeKiozeDLt74yuy5yvdq88e5nknpjKABqruLBX8D4NfQnNFx-sJ_HiwqTZsNLoxMqeseVDLCUMgnrFuN3YveiQXCy3bmzUXih9qvLf31H9H4JWkqYPfh2bK-Tmgd3GxcIm1ZKi25rKyYPrvfOKmLACn20k9FhloFKX5gJ4R5Po43lwIe6WT4OXyL6zYTaC5pWPqCm2ix6BIEN7on2Lq1B295YQZkR2sQy2M0CjF8zF1t7MHWSmkw",
    featured: false,
    specs: {
      "Total Ports": "18 Ports (3× Thunderbolt 4 / USB4)",
      "Power Delivery": "98W Sustained Host Delivery",
      "Ethernet": "2.5GbE Native RJ45 Controller",
      "Display Output": "Single 8K or Dual 6K 60Hz HDR",
    },
  },
  {
    sku: "PRD-2026-007",
    title: "BenQ ScreenBar Pro Automatic Monitor Light Bar",
    category: "Displays & Lighting",
    price: 139.0,
    originalPrice: 165.0,
    stock: 22,
    lowStockThreshold: 4,
    rating: 4.7,
    reviewsCount: 96,
    badge: "-15% SALE",
    shortDesc: "Auto-dimming ambient sensor • Ultra-wide asymmetrical optic lens.",
    description:
      "3rd-generation ASYM-Light optical architecture eliminates screen reflection glare while illuminating 85cm × 50cm of desk surface with ultrasonic presence detection.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBeCsVsCu2HYh4vj6wG3FtVQjeXxMvQkmRZRtUPP3auD8DqvrzfY2-BzyMknTVXIWxoegW9mpHxGQ8fJqrfwrEwT-ryLxhaSweM8KfIceyhYx8U28qudQoHvNYwJ66psvxhKEAZ_CIH6tMWrVApHrJde7xwVoAJBnrDaFHpJA7FAIG5-6eyEMQRR4Yfqm8h8UOBtoTNrx3fQN_A01ijTw8Q5gxRBuXWsE59MavvqiB84jqI1CO6t8l-1g",
    featured: false,
    specs: {
      "Optical Design": "3rd-Gen ASYM-Light Zero-Glare",
      "Color Temp": "2700K – 6500K ANSI White (Ra>95)",
      "Sensor": "Ultrasonic Presence + Auto-Dimming",
      "Illuminance": "1000 Lux Central Brightness",
    },
  },
  {
    sku: "PRD-2026-008",
    title: "Shure SM7dB Active Dynamic Vocal Microphone",
    category: "Audio & Studio",
    price: 499.0,
    originalPrice: null,
    stock: 12,
    lowStockThreshold: 3,
    rating: 4.9,
    reviewsCount: 310,
    badge: "",
    shortDesc: "Built-in +28dB clean preamp • Flat wide-range frequency response.",
    description:
      "Legendary dynamic broadcast vocal cartridge paired with an official Shure-engineered active preamp providing up to +28dB of transparent, ultra-low-noise gain.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCJBCH_2jW3RKQlDAxM8X6L8QV-84wfI0s-Imw5vCqzwW7v2anQNzn6bi3TSUekaScXZgcDfA7POAtI2toAtergZGmnBZ5Oz19qNCvWmIDoWlQlK8swRwklv9Cvo100_67M0S9ZGSeqRIpfT87A7AiK057IEmSS_5dCUe8rrCxc3grv1Bykr7zTuis3et_g2KgFOrlS8tHD0QrxidSHhLIZGM-S_ULFpv2Xvj9ZaCDEfC_ibiowPP-nLw",
    featured: false,
    specs: {
      "Active Preamp": "Selectable +18dB or +28dB Bypassable",
      "Polar Pattern": "Uniform Cardioid Rejection",
      "Frequency Range": "50Hz – 20,000Hz Flat Response",
      "Shielding": "Internal Air-Suspension Shock Isolation",
    },
  },
];

export let memoryProducts = [...INITIAL_PRODUCTS];

export const getProducts = async (_req, res, next) => {
  try {
    if (isDbConnected()) {
      const count = await Product.countDocuments();
      if (count === 0) {
        await Product.insertMany(INITIAL_PRODUCTS);
      }
      const products = await Product.find().sort({ sku: 1 }).lean();
      return res.status(200).json({
        success: true,
        dbConnected: true,
        count: products.length,
        data: products,
      });
    }

    res.status(200).json({
      success: true,
      dbConnected: false,
      count: memoryProducts.length,
      data: memoryProducts,
    });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    if (isDbConnected()) {
      const created = await Product.create(req.body);
      return res.status(201).json({ success: true, data: created });
    }
    const created = { ...req.body, createdAt: new Date().toISOString() };
    memoryProducts = [created, ...memoryProducts];
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const sku = req.params.sku.toUpperCase();
    if (isDbConnected()) {
      const updated = await Product.findOneAndUpdate({ sku }, req.body, {
        new: true,
        runValidators: true,
      });
      if (!updated) {
        return res.status(404).json({ success: false, message: "Product SKU not found." });
      }
      return res.status(200).json({ success: true, data: updated });
    }

    memoryProducts = memoryProducts.map((p) =>
      p.sku === sku ? { ...p, ...req.body } : p
    );
    const updated = memoryProducts.find((p) => p.sku === sku);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const sku = req.params.sku.toUpperCase();
    if (isDbConnected()) {
      const deleted = await Product.findOneAndDelete({ sku });
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Product SKU not found." });
      }
      return res.status(200).json({ success: true, message: `Product ${sku} removed.` });
    }

    memoryProducts = memoryProducts.filter((p) => p.sku !== sku);
    res.status(200).json({ success: true, message: `Product ${sku} removed.` });
  } catch (err) {
    next(err);
  }
};