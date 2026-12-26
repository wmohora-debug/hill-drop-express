/**
 * Complete Domino's India App Menu Catalog
 * Categories, item names, Veg/Non-Veg tags, official CDN image URLs, and
 * approximate INR menu prices sourced from dominos.co.in/menu & pizzaonline.dominos.co.in.
 */

export interface DominosMenuItem {
  name: string;
  isVeg: boolean;
  imageUrl: string;
  /**
   * Approximate base INR price from dominos.co.in/menu.
   * - For standard pizzas (Medium | New Hand Tossed default): Medium base price.
   * - For fixed-format items (Pizza Mania, Dominoid, Sides, Combos, Volcano, etc.): item price.
   * - Null when no live catalog price was available (e.g. redirected category or custom item).
   */
  basePrice: number | null;
  /** True when the item already includes its specialty crust/size (e.g. Cheese Volcano, Big Big, 2in1) */
  isFixedPriceFormat?: boolean;
}

export interface DominosCategory {
  id: string;
  name: string;
  hasSizeAndCrust: boolean;
  availableSizes: string[];
  defaultCrust?: string;
  items: DominosMenuItem[];
}

export const DOMINOS_PIZZA_SIZES: readonly string[] = [
  "Regular (Serves 1)",
  "Medium (Serves 2)",
  "Large (Serves 3-4)",
];

export const DOMINOS_CRUST_OPTIONS: readonly string[] = [
  "New Hand Tossed (Classic)",
  "Cheese Burst",
  "Fresh Pan Pizza",
  "Wheat Thin Crust",
  "Cheese Volcano / Lava Crust",
];

const BASE =
  "https://images.dominos.co.in/nextgen-catalog/media/prod/Dominos/HomeProductV1";

/**
 * Computes approximate INR unit price for a Domino's item given category, item, size, and crust.
 * Returns null if the item has no verified catalog price (e.g., custom manual items).
 */
export function getDominosItemUnitPrice(
  categoryId: string,
  itemName: string,
  size: string,
  crust: string
): number | null {
  const category = DOMINOS_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return null;

  const item = category.items.find((i) => i.name === itemName);
  if (!item || item.basePrice === null) return null;

  // Fixed-price items (Sides, Beverages, Desserts, Combos, Dominoid, Volcano, 2in1, Big Big, Deals)
  if (!category.hasSizeAndCrust || item.isFixedPriceFormat) {
    return Math.round(item.basePrice);
  }

  // Pizza Mania (Regular base prices; Fresh Pan add-on is +₹35 unless already Fresh Pan like Veg/NV Loaded)
  if (category.id === "pizza-mania") {
    const isAlreadyFreshPan =
      item.name === "Veg Loaded" || item.name === "Non Veg Loaded";
    const wantsFreshPan =
      size.toLowerCase().includes("fresh pan") ||
      crust.toLowerCase().includes("fresh pan");
    const wantsCheeseBurst = crust.toLowerCase().includes("cheese burst") || crust.toLowerCase().includes("volcano");

    let price = item.basePrice;
    if (!isAlreadyFreshPan && wantsFreshPan) price += 35;
    if (wantsCheeseBurst) price += 80;
    return Math.round(price);
  }

  // Standard Pizzas (basePrice is Medium | New Hand Tossed)
  const lowerSize = size.toLowerCase();
  const lowerCrust = crust.toLowerCase();

  if (lowerSize.includes("regular")) {
    // Domino's India Regular base is ~54% of Medium base, rounded to nearest ₹5
    let regularBase = Math.round((item.basePrice * 0.54) / 5) * 5;
    if (
      lowerCrust.includes("fresh pan") ||
      lowerCrust.includes("wheat thin")
    ) {
      regularBase += 35;
    } else if (
      lowerCrust.includes("cheese burst") ||
      lowerCrust.includes("volcano") ||
      lowerCrust.includes("lava")
    ) {
      regularBase += 80;
    }
    return regularBase;
  }

  if (lowerSize.includes("large")) {
    // Large New Hand Tossed observed at +₹225 over Medium
    return Math.round(item.basePrice + 225);
  }

  // Medium (default)
  let mediumPrice = item.basePrice;
  if (lowerCrust.includes("fresh pan") || lowerCrust.includes("wheat thin")) {
    mediumPrice += 50;
  } else if (
    lowerCrust.includes("cheese burst") ||
    lowerCrust.includes("volcano") ||
    lowerCrust.includes("lava")
  ) {
    mediumPrice += 100;
  }
  return Math.round(mediumPrice);
}

export const DOMINOS_CATEGORIES: DominosCategory[] = [
  {
    id: "recommended",
    name: "Recommended",
    hasSizeAndCrust: true,
    availableSizes: [...DOMINOS_PIZZA_SIZES],
    items: [
      {
        name: "Peppy Paneer",
        isVeg: true,
        basePrice: 485,
        imageUrl: `${BASE}/5e7b1ee7-8927-48f6-9191-75adbd927378_peppypaneersidejpgFull2x2702.webp`,
      },
      {
        name: "Veg Extravaganza",
        isVeg: true,
        basePrice: 575,
        imageUrl: `${BASE}/9833864c-fc79-49d3-bf3c-f5f72ff1c881_extravaganzasidejpgFull2x2702.webp`,
      },
      {
        name: "Farmhouse",
        isVeg: true,
        basePrice: 465,
        imageUrl: `${BASE}/5b11bb1c-3eef-4f9f-a75b-aa7ece45c44d_farmhousesidejpgFull2x2702.webp`,
      },
      {
        name: "Cheese n Corn",
        isVeg: true,
        basePrice: 385,
        imageUrl: `${BASE}/87425ded-9844-45eb-b179-df2e1c499145_CornnCheeseSidejpgFull2x2702.webp`,
      },
      {
        name: "Chicken Sausage",
        isVeg: false,
        basePrice: 375,
        imageUrl: `${BASE}/823ad103-5257-41fb-8b0a-8ecbdd190669_chickensausagesidejpgFull2x2702.webp`,
      },
      {
        name: "Margherita",
        isVeg: true,
        basePrice: 245,
        imageUrl: `${BASE}/c23b3679-eb00-4638-a392-a08f5dfa5e04_margheritasidejpgFull2x2702.webp`,
      },
      {
        name: "Pepper Barbecue Chicken",
        isVeg: false,
        basePrice: 455,
        imageUrl: `${BASE}/969b9adf-9cba-4936-a096-bb313680b049_PMpprbbqsidejpgFull2x2702.webp`,
      },
      {
        name: "Veggie Paradise",
        isVeg: true,
        basePrice: 495,
        imageUrl: `${BASE}/0c69c657-12b7-4945-a045-91e52588e215_veggieparadisesidejpgFull2x2702.webp`,
      },
      {
        name: "Marg & Farmhouse+Garlic Bread + Coke",
        isVeg: true,
        basePrice: 479,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/5d97078f-10b9-435f-b17c-f4abcece7e79_HomeProductV1.webp`,
      },
    ],
  },
  {
    id: "veg-pizza",
    name: "Veg Pizza",
    hasSizeAndCrust: true,
    availableSizes: [...DOMINOS_PIZZA_SIZES],
    items: [
      {
        name: "Cheese Volcano Peppy Paneer",
        isVeg: true,
        basePrice: 325,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/0b41b2cb-958c-4c17-b0b2-397308538684_volcanoHomePeppyPaneer.webp`,
      },
      {
        name: "Achari Do Pyaza",
        isVeg: true,
        basePrice: 355,
        imageUrl: `${BASE}/49a9397b-1b14-4167-aea6-9b4fee840bae_acharidopyazasidejpgFull2x2702.webp`,
      },
      {
        name: "Peppy Paneer",
        isVeg: true,
        basePrice: 485,
        imageUrl: `${BASE}/5e7b1ee7-8927-48f6-9191-75adbd927378_peppypaneersidejpgFull2x2702.webp`,
      },
      {
        name: "Veg Extravaganza",
        isVeg: true,
        basePrice: 575,
        imageUrl: `${BASE}/9833864c-fc79-49d3-bf3c-f5f72ff1c881_extravaganzasidejpgFull2x2702.webp`,
      },
      {
        name: "Mexican Green Wave",
        isVeg: true,
        basePrice: 495,
        imageUrl: `${BASE}/d1cb0c82-8658-4978-98e2-2de08d29e21f_mexicangreenwavejpgFull2x2702.webp`,
      },
      {
        name: "Farmhouse",
        isVeg: true,
        basePrice: 465,
        imageUrl: `${BASE}/5b11bb1c-3eef-4f9f-a75b-aa7ece45c44d_farmhousesidejpgFull2x2702.webp`,
      },
      {
        name: "Cheese Overload",
        isVeg: true,
        basePrice: 705,
        imageUrl: `${BASE}/856fc29e-2b0c-4a4b-9db9-a0bd99d94574_PIZ0171.webp`,
      },
      {
        name: "Cheese Volcano Farmhouse",
        isVeg: true,
        basePrice: 325,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/43ca0d42-a692-4fa3-abeb-3cd9620146ed_FullSizeFarmhouse.webp`,
      },
      {
        name: "Cheese n Corn",
        isVeg: true,
        basePrice: 385,
        imageUrl: `${BASE}/87425ded-9844-45eb-b179-df2e1c499145_CornnCheeseSidejpgFull2x2702.webp`,
      },
      {
        name: "Double Cheese Margherita",
        isVeg: true,
        basePrice: 385,
        imageUrl: `${BASE}/a7f4ebc8-8f21-4347-be35-3e04094f88b2_doublemargheritasidejpgFull2x2702.webp`,
      },
      {
        name: "Margherita",
        isVeg: true,
        basePrice: 245,
        imageUrl: `${BASE}/c23b3679-eb00-4638-a392-a08f5dfa5e04_margheritasidejpgFull2x2702.webp`,
      },
      {
        name: "Indi Tandoori Paneer",
        isVeg: true,
        basePrice: 595,
        imageUrl: `${BASE}/365c14de-0d73-4a69-961f-737e9932feef_indipaneersidejpgFull2x2702.webp`,
      },
      {
        name: "Veggie Paradise",
        isVeg: true,
        basePrice: 495,
        imageUrl: `${BASE}/0c69c657-12b7-4945-a045-91e52588e215_veggieparadisesidejpgFull2x2702.webp`,
      },
      {
        name: "Fresh Veggie",
        isVeg: true,
        basePrice: 405,
        imageUrl: `${BASE}/03e7cc10-cfcb-42dd-b6f0-f5dd252f4252_freshveggiesidejpgFull2x2702.webp`,
      },
      {
        name: "Cheese Volcano Veg Paradise",
        isVeg: true,
        basePrice: 325,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/547ba006-9a6f-48c9-a3f5-5aed3715205b_FullSizeVeggieParadise.webp`,
      },
    ],
  },
  {
    id: "non-veg-pizza",
    name: "Non-Veg Pizza",
    hasSizeAndCrust: true,
    availableSizes: [...DOMINOS_PIZZA_SIZES],
    items: [
      {
        name: "The 5 Chicken Feast Pizza",
        isVeg: false,
        basePrice: 755,
        imageUrl: `${BASE}/130fd558-4de0-4aaf-91a8-9fa59e0a1772_PIZ5159.webp`,
      },
      {
        name: "Chicken Fiesta",
        isVeg: false,
        basePrice: 605,
        imageUrl: `${BASE}/1913e3ca-523e-47ff-8286-0791c18d4fbb_chickenfiestasidejpgFull2x2702.webp`,
      },
      {
        name: "Chicken Sausage",
        isVeg: false,
        basePrice: 375,
        imageUrl: `${BASE}/823ad103-5257-41fb-8b0a-8ecbdd190669_chickensausagesidejpgFull2x2702.webp`,
      },
      {
        name: "Cheese Volcano Double Chicken",
        isVeg: false,
        basePrice: 375,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/4cc5da0c-4b31-4194-82fe-b55de5422cc5_FullSizeCheeseVolcanoDoubleChicken.webp`,
      },
      {
        name: "Chicken Dominator",
        isVeg: false,
        basePrice: 625,
        imageUrl: `${BASE}/e0d08b82-01e0-4c04-ad02-f783a8bf7da6_chickendominatorsidejpgFull2x2702.webp`,
      },
      {
        name: "Chicken Golden Delight",
        isVeg: false,
        basePrice: 585,
        imageUrl: `${BASE}/53ff8b84-8bbe-4ece-9001-82231f682d3a_goldendelightsidejpgFull2x2702.webp`,
      },
      {
        name: "Pepper Barbecue Chicken",
        isVeg: false,
        basePrice: 455,
        imageUrl: `${BASE}/969b9adf-9cba-4936-a096-bb313680b049_PMpprbbqsidejpgFull2x2702.webp`,
      },
      {
        name: "Cheese Volcano BBQ Chicken",
        isVeg: false,
        basePrice: 375,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/827f49af-8965-4dfc-9d1a-3e06ced03139_FullSizeCheeseVolcanoBBQChicken.webp`,
      },
      {
        name: "Spiced Double Chicken",
        isVeg: false,
        basePrice: 585,
        imageUrl: `${BASE}/e608fa6b-ba0f-44e1-ba06-63077bb131c9_PIZ5157.webp`,
      },
      {
        name: "Indi Chicken Tikka",
        isVeg: false,
        basePrice: 655,
        imageUrl: `${BASE}/9042995f-29b1-4c8c-a0b4-8e4acc31d7bc_indichickensidejpgFull2x2702.webp`,
      },
      {
        name: "Non Veg Supreme",
        isVeg: false,
        basePrice: 655,
        imageUrl: `${BASE}/06605625-7099-4167-8760-7d59211c70cb_nonvegsupremesidejpgFull2x2702.webp`,
      },
      {
        name: "Chicken Pepperoni",
        isVeg: false,
        basePrice: 635,
        imageUrl: `${BASE}/fa6f6ed0-ff78-4ef3-9a11-1818e4a3c353_pepperonisidejpgFull2x2702.webp`,
      },
    ],
  },
  {
    id: "pizza-mania",
    name: "Pizza Mania",
    hasSizeAndCrust: true,
    availableSizes: ["Regular (Classic)", "Regular (Fresh Pan)"],
    items: [
      {
        name: "Chicken Keema & Onion with Desi Makhani Sauce",
        isVeg: false,
        basePrice: 149,
        imageUrl: `${BASE}/2b26f304-1c11-413d-afbb-0f4c77858705_PMChickenKeemaOnionHome.webp`,
      },
      {
        name: "Veg Loaded",
        isVeg: true,
        basePrice: 189,
        imageUrl: `${BASE}/16e787bd-37ab-4a73-9e0a-3c52087b885a_PMvegloadedsidejpgFull2x2702.webp`,
      },
      {
        name: "Chicken Sausage",
        isVeg: false,
        basePrice: 109,
        imageUrl: `${BASE}/6137e31d-2c36-42e4-928c-415e7aea07e1_chickensausagesidejpgFull2x2702.webp`,
      },
      {
        name: "Paneer & Capsicum with Videshi Hot Sauce",
        isVeg: true,
        basePrice: 109,
        imageUrl: `${BASE}/8dc29663-b661-4ad9-8c50-b5bba12f57c3_PMCapsicumPaneerHome.webp`,
      },
      {
        name: "Classic",
        isVeg: true,
        basePrice: 50,
        imageUrl: `${BASE}/1f840b33-7507-497d-bffb-80f1ca296260_PMClassicHome.webp`,
      },
      {
        name: "Paneer, Onion & Capsicum with Desi Makhani Sauce",
        isVeg: true,
        basePrice: 129,
        imageUrl: `${BASE}/28012ab8-104b-4a76-b13b-b1d98c5805af_PMOnionCapsicumPaneerHome.webp`,
      },
      {
        name: "Onion",
        isVeg: true,
        basePrice: 71,
        imageUrl: `${BASE}/aed0a3da-6e4b-42c7-97c2-e689f4becf54_PMonionsidejpgFull2x2702.webp`,
      },
      {
        name: "Non Veg Loaded",
        isVeg: false,
        basePrice: 199,
        imageUrl: `${BASE}/47b77372-605e-4130-9bd5-aad5930bf12d_PMNVLoadedHome.webp`,
      },
      {
        name: "Golden Corn",
        isVeg: true,
        basePrice: 89,
        imageUrl: `${BASE}/1fd7cfcb-75e7-45b1-94d5-b54d32cf814e_PMGoldenCornHome.webp`,
      },
      {
        name: "Pepper Barbecue Chicken",
        isVeg: false,
        basePrice: 119,
        imageUrl: `${BASE}/930d9a4f-291f-4877-bafd-015e484bdfad_PMPepperBBQChickenHome.webp`,
      },
      {
        name: "Capsicum & Red Paprika with Videshi Hot Sauce",
        isVeg: true,
        basePrice: 89,
        imageUrl: `${BASE}/85f3d504-86bd-463e-b888-f131fd11664c_PMCapsicumPaprikaHome.webp`,
      },
    ],
  },
  {
    id: "cheese-burst-pizza",
    name: "Cheese Burst Pizza",
    hasSizeAndCrust: true,
    availableSizes: ["Medium (Serves 2)", "Regular (Serves 1)", "Large (Serves 3-4)"],
    defaultCrust: "Cheese Burst",
    items: [
      {
        name: "Achari Do Pyaza",
        isVeg: true,
        basePrice: 355,
        imageUrl: `${BASE}/312b01dd-a33d-4529-8a9d-fc40bd30bf3d_FullsizeAchariDoPyazaCB.webp`,
      },
      {
        name: "Indi Chicken Tikka",
        isVeg: false,
        basePrice: 655,
        imageUrl: `${BASE}/a5eb57e8-80d2-40e2-a9d4-67e2c497de40_FullsizeIndiChickenTikkaCB.webp`,
      },
      {
        name: "Double Cheese Margherita",
        isVeg: true,
        basePrice: 385,
        imageUrl: `${BASE}/bd807a40-61d0-4348-8708-867ef0f7931f_FullsizeDoubleCheeseMargaritaCB.webp`,
      },
      {
        name: "Veggie Paradise",
        isVeg: true,
        basePrice: 495,
        imageUrl: `${BASE}/ce05e7f2-988e-4a08-be67-954f443c6eec_FullsizeVeggieParadiseCB.webp`,
      },
      {
        name: "Pepper Barbecue Chicken",
        isVeg: false,
        basePrice: 455,
        imageUrl: `${BASE}/02406fd1-b73f-4f27-92c7-ceb37a0db291_FullsizePepperBarbequeChickenCB.webp`,
      },
      {
        name: "Margherita",
        isVeg: true,
        basePrice: 245,
        imageUrl: `${BASE}/aedc057b-3c26-483a-bdfd-94ae47de88bb_FullsizeMargaritaCB.webp`,
      },
      {
        name: "Farmhouse",
        isVeg: true,
        basePrice: 465,
        imageUrl: `${BASE}/08ec2d51-9032-4030-a7a1-e1c9d67ae19b_FullsizeFarmhouseCB.webp`,
      },
      {
        name: "Chicken Sausage",
        isVeg: false,
        basePrice: 375,
        imageUrl: `${BASE}/e6e65e4c-e2bc-46e2-a27b-59a547b4193f_FullsizeChickenSausageCB.webp`,
      },
      {
        name: "Mexican Green Wave",
        isVeg: true,
        basePrice: 495,
        imageUrl: `${BASE}/468280be-e05d-46f6-a0d7-3ee175d6dcab_FullsizeMexicanGreenWaveCB.webp`,
      },
      {
        name: "Indi Tandoori Paneer",
        isVeg: true,
        basePrice: 595,
        imageUrl: `${BASE}/bfa18de1-fe61-42e3-8ac4-08df6399241e_FullsizeIndiTandooriPaneerCB.webp`,
      },
      {
        name: "Chicken Pepperoni",
        isVeg: false,
        basePrice: 635,
        imageUrl: `${BASE}/d6f268f8-b652-4ba3-a1f6-91854da4dc8e_FullsizePepperoniPizzaCB.webp`,
      },
      {
        name: "Fresh Veggie",
        isVeg: true,
        basePrice: 405,
        imageUrl: `${BASE}/d1a33287-fa34-4506-af76-4fc1e22b841c_FullsizeFreshveggieCB.webp`,
      },
      {
        name: "Chicken Fiesta",
        isVeg: false,
        basePrice: 605,
        imageUrl: `${BASE}/06baf980-379e-4114-8b09-0e3004df49c1_FullsizeChickenFiestaCB.webp`,
      },
      {
        name: "Peppy Paneer",
        isVeg: true,
        basePrice: 485,
        imageUrl: `${BASE}/aa005b40-2f62-4078-b12e-772af5d8dae7_FullsizePeppyPaneerCB.webp`,
      },
      {
        name: "Chicken Golden Delight",
        isVeg: false,
        basePrice: 585,
        imageUrl: `${BASE}/58b6b30b-23c7-4836-9946-7f31688daab9_FullsizeChickenGoldenDelightCB.webp`,
      },
      {
        name: "Cheese n Corn",
        isVeg: true,
        basePrice: 385,
        imageUrl: `${BASE}/39584442-e65b-496e-8a36-ee93fb0c9166_FullsizeCheeseandcornCB.webp`,
      },
      {
        name: "Spiced Double Chicken Pizza",
        isVeg: false,
        basePrice: 585,
        imageUrl: `${BASE}/77650acd-860f-40d2-ab17-b865d8e79e6e_FullsizeDoubleSpiceChickenCB.webp`,
      },
      {
        name: "The 5 Chicken Feast Cheese Burst",
        isVeg: false,
        basePrice: 755,
        imageUrl: `${BASE}/2b8d1602-2eb8-42c6-a18a-0fea3e356229_FullsizeThe5FeastChickenCB.webp`,
      },
    ],
  },
  {
    id: "cheese-volcano",
    name: "Cheese Volcano",
    hasSizeAndCrust: false,
    availableSizes: ["Regular Plus (Cheese Volcano Crust)"],
    items: [
      {
        name: "Cheese Volcano Peppy Paneer",
        isVeg: true,
        basePrice: 325,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/0b41b2cb-958c-4c17-b0b2-397308538684_volcanoHomePeppyPaneer.webp`,
      },
      {
        name: "Cheese Volcano Farmhouse",
        isVeg: true,
        basePrice: 325,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/43ca0d42-a692-4fa3-abeb-3cd9620146ed_FullSizeFarmhouse.webp`,
      },
      {
        name: "Cheese Volcano Double Chicken",
        isVeg: false,
        basePrice: 375,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/4cc5da0c-4b31-4194-82fe-b55de5422cc5_FullSizeCheeseVolcanoDoubleChicken.webp`,
      },
      {
        name: "Cheese Volcano BBQ Chicken",
        isVeg: false,
        basePrice: 375,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/827f49af-8965-4dfc-9d1a-3e06ced03139_FullSizeCheeseVolcanoBBQChicken.webp`,
      },
      {
        name: "Cheese Volcano Veg Paradise",
        isVeg: true,
        basePrice: 325,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/547ba006-9a6f-48c9-a3f5-5aed3715205b_FullSizeVeggieParadise.webp`,
      },
    ],
  },
  {
    id: "cheese-lava",
    name: "Cheese Lava",
    hasSizeAndCrust: false,
    availableSizes: ["Standard Pack"],
    items: [
      {
        name: "Cheese Lava Spiced Double Chicken",
        isVeg: false,
        basePrice: null,
        imageUrl: `${BASE}/5a652fad-5429-468d-a644-f6388e711737_CheeseLavaPullApartSpicedDoubleChickenHomeProductVxpx.webp`,
      },
      {
        name: "Cheese Lava Farmhouse",
        isVeg: true,
        basePrice: null,
        imageUrl: `${BASE}/3f97413d-e0a4-453a-8fd1-c7f8c8c95cd3_CheeseLavaPullApartFarmhouseHomeProductVxpx.webp`,
      },
      {
        name: "Cheese Lava Pepper BBQ Chicken",
        isVeg: false,
        basePrice: null,
        imageUrl: `${BASE}/778023ef-a417-4c77-a77a-a7347a7de73f_CheeseLavaPullApartPepperBBQChickenHomeProductVxpx.webp`,
      },
      {
        name: "Cheese Lava Peppy Paneer",
        isVeg: true,
        basePrice: null,
        imageUrl: `${BASE}/0ab070e9-481f-452c-9e8b-51bf04b43df9_CheeseLavaPullApartPeppyPaneerHomeProductVxpx.webp`,
      },
      {
        name: "Cheese Lava Chicken Golden Delight",
        isVeg: false,
        basePrice: null,
        imageUrl: `${BASE}/5409ab6b-731f-4405-8497-1becf41bf6fb_CheeseLavaPullApartChickenGoldenDelightHomeProductVxpx.webp`,
      },
      {
        name: "Cheese Lava Veg Paradise",
        isVeg: true,
        basePrice: null,
        imageUrl: `${BASE}/d73d1091-199f-4d5e-81a6-4492c9e4fd3a_CheeseLavaPullApartVegParadiseHomeProductVxpx.webp`,
      },
    ],
  },
  {
    id: "2in1-cheese-burst",
    name: "2in1 Cheese Burst",
    hasSizeAndCrust: false,
    availableSizes: ["Regular (2in1 Cheese Burst)"],
    items: [
      {
        name: "2in1 Cheese Burst - Corn N Cheese",
        isVeg: true,
        basePrice: 319,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/32b437e2-6239-4fa1-9524-5dc416d2da91_inCheeseBurstCornNCheeseInappHomeProductVxpx.webp`,
      },
      {
        name: "2in1 Cheese Burst - Double Chicken",
        isVeg: false,
        basePrice: 419,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/e43c7735-cedd-4763-9115-b26bd9c9717e_inCheeseBurstDoubleChickenInappHomeProductVxpx.webp`,
      },
      {
        name: "2in1 Cheese Burst - Peppy Paneer",
        isVeg: true,
        basePrice: 369,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/d575ada8-7986-4831-a676-bba4678526de_inCheeseBurstPaneerPeppyInappHomeProductVxpx.webp`,
      },
      {
        name: "2in1 Cheese Burst - Pepper BBQ Chicken",
        isVeg: false,
        basePrice: 349,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/7949e39c-84c1-4377-b960-c467c5609607_inCheeseBurstPepperBBQInappHomeProductVxpx.webp`,
      },
      {
        name: "2in1 Cheese Burst - Margherita",
        isVeg: true,
        basePrice: 219,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/4c76a04a-d517-42f1-8cdd-013df121b12f_inCheeseBurstMargaritaInappHomeProductVxpx.webp`,
      },
      {
        name: "2in1 Cheese Burst - Farmhouse",
        isVeg: true,
        basePrice: 369,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/5fc1a0d8-11cc-48d9-ad98-e789a6e640b5_inCheeseBurstFarmHouseInappHomeProductVxpx.webp`,
      },
    ],
  },
  {
    id: "garlic-breads-dips",
    name: "Garlic Breads & Dips",
    hasSizeAndCrust: false,
    availableSizes: ["Standard Pack"],
    items: [
      {
        name: "Garlic Breadsticks",
        isVeg: true,
        basePrice: 119,
        imageUrl: `${BASE}/5c70ab14-8371-43ae-985c-37c90229acef_plainGBsidejpgFull2x2702.webp`,
      },
      {
        name: "Cheesy Dip",
        isVeg: true,
        basePrice: 29,
        imageUrl: `${BASE}/c96aa9d5-b9fc-4ac9-aee1-77f0185b1cc6_CheesyDipjpgFull2x2702.webp`,
      },
      {
        name: "Classic Stuffed Garlic Bread",
        isVeg: true,
        basePrice: 159,
        imageUrl: `${BASE}/20742c3d-6df3-40af-8507-e20a321d4bb9_ClassicGBsidejpg.webp`,
      },
      {
        name: "Tomato Ketchup",
        isVeg: true,
        basePrice: 2,
        imageUrl: `${BASE}/d21a0e67-5740-4a66-aaba-4bc5cddd7088_Tomato_ketchup.webp`,
      },
      {
        name: "Paneer Tikka Stuffed GB",
        isVeg: true,
        basePrice: 169,
        imageUrl: `${BASE}/4c145129-edc8-4c2e-ad4f-9638bab8a1d4_paneerGBsidejpgFull2x2702.webp`,
      },
      {
        name: "Chicken Pepperoni Stuffed GB",
        isVeg: false,
        basePrice: 179,
        imageUrl: `${BASE}/ba9b0c8e-8c7c-49c5-8760-aebe829b466c_ChkpeppGBsidejpgFull2x2702.webp`,
      },
      {
        name: "Korean Corn & Jalapeno Garlic Bread",
        isVeg: true,
        basePrice: 179,
        imageUrl: `${BASE}/ce7db1b1-64c7-4f77-a1ce-cc4997dd1876_FullsizeGarlicBreadwithcornkorean.webp`,
      },
      {
        name: "Makhani Corn & Jalapeno Garlic Bread",
        isVeg: true,
        basePrice: 179,
        imageUrl: `${BASE}/b37ea44d-021e-4cd3-a139-7239e569065d_FullsizeGarlicBreadwithcornMakhani.webp`,
      },
      {
        name: "Korean Paneer Tikka Garlic Bread",
        isVeg: true,
        basePrice: 179,
        imageUrl: `${BASE}/582af029-c566-477a-8d74-38d4725ff0b8_CorouselGarlicBreadwithpaneerKorean.webp`,
      },
      {
        name: "Makhani Paneer Tikka Garlic Bread",
        isVeg: true,
        basePrice: 179,
        imageUrl: `${BASE}/a93c2d3d-0ede-43f4-b731-806721a03965_FullsizeGarlicBreadwithpaneerMakhani.webp`,
      },
      {
        name: "Korean Pepperoni Garlic Bread",
        isVeg: false,
        basePrice: 189,
        imageUrl: `${BASE}/d28ef928-674c-4aac-acfb-03f5fe1c9bf1_FullsizeGarlicBreadwithPepperonikorean.webp`,
      },
      {
        name: "Makhani Pepperoni Garlic Bread",
        isVeg: false,
        basePrice: 189,
        imageUrl: `${BASE}/bbdf833c-2e2f-468f-aa30-e843a142dba1_FullsizeGarlicBreadwithPepperoniMakhani.webp`,
      },
      {
        name: "Cream and Onion Dip",
        isVeg: true,
        basePrice: 39,
        imageUrl: `${BASE}/bd4b4e79-7e2f-432a-8059-d89966b78a26_MenuCreamAndOnionDipChickenFeast.webp`,
      },
      {
        name: "Peri Peri Dip",
        isVeg: true,
        basePrice: 39,
        imageUrl: `${BASE}/908f2f7e-2251-4c7c-b201-cc83a7ca343a_CustomPeriPeriDipChickenFeast.webp`,
      },
      {
        name: "Garlic Breadsticks + Cheesy Dip",
        isVeg: true,
        basePrice: 149,
        imageUrl: `${BASE}/b7f2b79b-0267-4b43-9d40-7973e006d92b_cheeseGBmenu.webp`,
      },
      {
        name: "Garlic Breadsticks + Beverage",
        isVeg: true,
        basePrice: 169,
        imageUrl: `${BASE}/68548bb9-b5b2-4412-8950-4e4e2aefb8b8_GarlicBreadsticks.webp`,
      },
      {
        name: "Garlic Breadsticks + Cream & Onion Dip",
        isVeg: true,
        basePrice: 139,
        imageUrl: `${BASE}/d713ba5f-bd46-4792-bbdb-eeb78dbff022_GBCreamOnionDipHomeProductV1.webp`,
      },
    ],
  },
  {
    id: "tacos-parcels",
    name: "Tacos & Parcels",
    hasSizeAndCrust: false,
    availableSizes: ["Standard Pack"],
    items: [
      {
        name: "Taco Mexicana Non Veg",
        isVeg: false,
        basePrice: 169,
        imageUrl: `${BASE}/322186e2-290a-4016-8ce5-a16457446b80_nvtacosidejpgFull2x2702.webp`,
      },
      {
        name: "Taco Mexicana Veg",
        isVeg: true,
        basePrice: 139,
        imageUrl: `${BASE}/ebdfc649-603e-4183-8ae7-118c61f22043_vegtacosidejpgFull2x2702.webp`,
      },
      {
        name: "Chicken Parcel",
        isVeg: false,
        basePrice: 60,
        imageUrl: `${BASE}/e5ab5924-d7e2-4a47-bb2f-8ed6b53665fe_zingyparcelnvsidejpgFull2x2702.webp`,
      },
      {
        name: "Veg Parcel",
        isVeg: true,
        basePrice: 50,
        imageUrl: `${BASE}/e6688060-cd1b-4e88-adda-33323df16cfd_zingyparcelvsidejpgFull2x2702.webp`,
      },
      {
        name: "Burger Pizza - Classic Non Veg",
        isVeg: false,
        basePrice: 161,
        imageUrl: `${BASE}/426aed1f-69c3-48e2-bac6-9645ef0324b9_nvburgerpizzajpgFull2x2702.webp`,
      },
      {
        name: "Burger Pizza - Classic Veg",
        isVeg: true,
        basePrice: 119,
        imageUrl: `${BASE}/c55d247d-d00d-4800-bd9a-80a4d20d9d62_vegburgerpizzjpgFull2x2702.webp`,
      },
      {
        name: "Burger Pizza - Premium Veg",
        isVeg: true,
        basePrice: 151,
        imageUrl: `${BASE}/a91663c3-4ab9-40e7-8732-c6098b6e9e32_vegpremiumburgerpizzajpgFull2x2702.webp`,
      },
      {
        name: "Taco Mexicana-Veg (Single)",
        isVeg: true,
        basePrice: 79,
        imageUrl: `${BASE}/bb942576-0962-4cb8-9ff6-48a4f75e672e_singletacosidejpgFull2x2702.webp`,
      },
      {
        name: "Loaded Saucy Paneer Parcel - Tandoori",
        isVeg: true,
        basePrice: 70,
        imageUrl: `${BASE}/ae81ee35-92af-44f3-a105-64923c7eecbc_HomeProductV1TandooriLoadedPaneerParcel720x700px.webp`,
      },
      {
        name: "Loaded Saucy Chicken Parcel - Tandoori",
        isVeg: false,
        basePrice: 75,
        imageUrl: `${BASE}/4ee7f2ce-46f5-42c4-874a-3c3ed6c1b02d_HomeProductV1TandooriLoadedChickenParcel720x700px.webp`,
      },
      {
        name: "Loaded Saucy Veg Taco - Tandoori (Single)",
        isVeg: true,
        basePrice: 90,
        imageUrl: `${BASE}/02cea18f-b376-4df5-ac2b-0876b0c6aebd_HomeProductV1TandooriLoadedVegTaco(Single)720x700px.webp`,
      },
      {
        name: "Tandoori Loaded Chicken Taco",
        isVeg: false,
        basePrice: 205,
        imageUrl: `${BASE}/44a33bdf-5938-4317-89c4-d00adca521ee_HomeProductV1TandooriLoadedChickenTaco720x700px.webp`,
      },
      {
        name: "Loaded Saucy Veg Taco - Tandoori",
        isVeg: true,
        basePrice: 175,
        imageUrl: `${BASE}/46ad3a45-5866-4984-8bb0-f8d4c660eef1_HomeProductV1TandooriLoadedVegTaco720x700px.webp`,
      },
    ],
  },
  {
    id: "beverages",
    name: "Beverages",
    hasSizeAndCrust: false,
    availableSizes: ["Standard Pack"],
    items: [
      {
        name: "Coca Cola 475ml",
        isVeg: true,
        basePrice: 67,
        imageUrl: `${BASE}/c75f77f0-987b-45df-b976-12be349df9dc_CokeHomeProductV1.webp`,
      },
      {
        name: "Sprite 475ml",
        isVeg: true,
        basePrice: 67,
        imageUrl: `${BASE}/e7db5ad9-7908-4ddf-93b2-0ab45576311d_SpriteHomeProductV1.webp`,
      },
      {
        name: "Coca Cola Zero Sugar 330ml Can OR 475ml Bottle",
        isVeg: true,
        basePrice: 67,
        imageUrl: `${BASE}/d1422448-2b78-4e68-88de-663673de88f4_CokeZeroSugarHomeProductV1.webp`,
      },
      {
        name: "B Natural Alphonsos from Ratnagiri (300 ml)",
        isVeg: true,
        basePrice: 67,
        imageUrl: `${BASE}/81691d54-b9e5-4b26-8f1b-c757e22dd43d_BNRatnagiriAlphonso-BEV0145-HomeProduct.webp`,
      },
      {
        name: "Packaged Water 500ml",
        isVeg: true,
        basePrice: 29,
        imageUrl: `${BASE}/5d80611c-3b32-4f47-8c48-8a2965c47961_ClearWaterHomeProductV1.webp`,
      },
    ],
  },
  {
    id: "desserts",
    name: "Desserts",
    hasSizeAndCrust: false,
    availableSizes: ["Single Portion"],
    items: [
      {
        name: "Choco Lava Cake",
        isVeg: true,
        basePrice: 129,
        imageUrl: `${BASE}/20c7afa7-589e-49e8-b485-9e5981c12659_CLCsidejpgFull2x2702.webp`,
      },
      {
        name: "Red Velvet Lava Cake",
        isVeg: true,
        basePrice: 139,
        imageUrl: `${BASE}/1b972483-7fa0-46db-b89a-207fff0232a2_RVsidejpgFull2x2702.webp`,
      },
      {
        name: "Choco Lava Cake Gift Hamper",
        isVeg: true,
        basePrice: 357,
        imageUrl: `${BASE}/1f7ddf95-d357-4d61-8ab0-b0bafbeedad1_ChocoLavaCakeHomeProductV1.webp`,
      },
      {
        name: "Choco Bomb (Pack of 2)",
        isVeg: true,
        basePrice: 49,
        imageUrl: `${BASE}/991524cf-cb9b-460d-8cb2-2e78732f800b_homeproduct.webp`,
      },
      {
        name: "Mousse Mania - Sweet Wonders (Pack of 4)",
        isVeg: true,
        basePrice: 199,
        imageUrl: `${BASE}/2aac26a3-611e-475e-8758-f5441ee0e075_MousseBoHomeProduc.webp`,
      },
    ],
  },
  {
    id: "combos",
    name: "Combos",
    hasSizeAndCrust: false,
    availableSizes: ["Standard Combo"],
    items: [
      {
        name: "Meal for 2: Veg Extravaganza & Indi Tandoori Paneer",
        isVeg: true,
        basePrice: 699,
        imageUrl: `${BASE}/8d0d0092-a0a2-490f-8161-a5b034ec556d_HomeProductV1.webp`,
      },
      {
        name: "Meal for 4: Veg Loaded Pizza",
        isVeg: true,
        basePrice: 989,
        imageUrl: `${BASE}/8d4edf4d-11f1-45ff-9a7c-25b7f0099794_25Mealfor4VegLoadedPizzaFullSizeCards1080X1050.webp`,
      },
      {
        name: "Meal for 4: Non Veg Pizza Mania Value",
        isVeg: false,
        basePrice: 479,
        imageUrl: `${BASE}/bddfcd73-47bb-4b69-9a7e-6fc129bca2e2_35Mealfor4NonVegPizzaManiaValueFullSizeCards1080X1050.webp`,
      },
      {
        name: "Meal for 4: Veg Cheesy Pizza",
        isVeg: true,
        basePrice: 819,
        imageUrl: `${BASE}/bfafeb0a-9775-4927-a02f-2f796c277133_24Mealfor4VegCheesyPizzaFullSizeCards1080X1050.webp`,
      },
      {
        name: "Garlic Breadsticks + Beverage",
        isVeg: true,
        basePrice: 169,
        imageUrl: `${BASE}/68548bb9-b5b2-4412-8950-4e4e2aefb8b8_GarlicBreadsticks.webp`,
      },
      {
        name: "Meal for 4: Non Veg Supreme & Chicken Dominator",
        isVeg: false,
        basePrice: 1231,
        imageUrl: `${BASE}/72a97f30-27b0-4bee-9473-a87560ffed2f_HomeProductV1.webp`,
      },
      {
        name: "Meal for 2: Veg Paradise & Farmhouse",
        isVeg: true,
        basePrice: 619,
        imageUrl: `${BASE}/624901a6-d97d-40ef-a906-c3f381a4f948_HomeProductV1.webp`,
      },
      {
        name: "Meal for 4: Veg Extravaganza & Indi Tandoori Paneer",
        isVeg: true,
        basePrice: 1221,
        imageUrl: `${BASE}/54d1b7e3-c8a2-45f4-a1b6-b436b06ac5a9_HomeProductV1.webp`,
      },
      {
        name: "Meal for 2: Pepper BBQ Chicken & Spiced Double Chicken",
        isVeg: false,
        basePrice: 659,
        imageUrl: `${BASE}/64b76b9b-46b3-414e-b61b-c57c4470fca4_HomeProductV1.webp`,
      },
      {
        name: "Ultimate Cheese Burst Premium Combo (N Veg)",
        isVeg: false,
        basePrice: 962,
        imageUrl: `${BASE}/9da7149f-71de-4908-9e82-3c4aa389f440_UltimateCheeseBurstPremiumComboNVeg.webp`,
      },
      {
        name: "Meal for 2: Pepper BBQ Chicken & Chicken Sausage",
        isVeg: false,
        basePrice: 559,
        imageUrl: `${BASE}/295abf05-4a2a-491a-8643-618e2d4679b9_HomeProductV1.webp`,
      },
      {
        name: "Ultimate Cheese Burst Deluxe Combo (N Veg)",
        isVeg: false,
        basePrice: 796,
        imageUrl: `${BASE}/6e6e9d64-a0f1-4698-84cb-387f09b53856_UltimateCheeseBurstDeluxeComboNVeg.webp`,
      },
      {
        name: "Ultimate Cheese Burst Premium Combo (Veg)",
        isVeg: true,
        basePrice: 912,
        imageUrl: `${BASE}/3e16e5df-c449-4304-a8e0-6313b46044a1_UltimateCheeseBurstPremiumComboVeg.webp`,
      },
      {
        name: "Meal for 2: Farmhouse & Peppy Paneer",
        isVeg: true,
        basePrice: 619,
        imageUrl: `${BASE}/2d1ed90b-b9eb-4f8f-8670-7de008e73531_HomeProductV1.webp`,
      },
      {
        name: "Marg & Farmhouse+Garlic Bread + Coke",
        isVeg: true,
        basePrice: 479,
        imageUrl: `${BASE}/5d97078f-10b9-435f-b17c-f4abcece7e79_HomeProductV1.webp`,
      },
      {
        name: "Ultimate Cheese Burst Deluxe Combo (Veg)",
        isVeg: true,
        basePrice: 806,
        imageUrl: `${BASE}/9341a415-8ce8-430a-b6df-dabb80fb610b_UltimateCheeseBurstDeluxeComboVeg.webp`,
      },
      {
        name: "Meal for 2: Farmhouse & Veg Extravaganza",
        isVeg: true,
        basePrice: 649,
        imageUrl: `${BASE}/cb0bcad4-caab-4663-9292-1db36d1dec32_HomeProductV1.webp`,
      },
      {
        name: "Meal for 4: Peppy Paneer & Farmhouse",
        isVeg: true,
        basePrice: 1031,
        imageUrl: `${BASE}/ebdd0415-c9f3-41ae-921e-cff5abe21b09_HomeProductV1.webp`,
      },
      {
        name: "Marg & Peppy Paneer + Garlic Bread+ Coke",
        isVeg: true,
        basePrice: 489,
        imageUrl: `${BASE}/b3d6980b-ca96-4b8d-bb92-21c5e0efe809_HomeProductV1.webp`,
      },
      {
        name: "Meal for 4: Margherita & Peppy Paneer",
        isVeg: true,
        basePrice: 851,
        imageUrl: `${BASE}/c18819a1-f164-4e09-9d7b-e485b1dda757_HomeProductV1.webp`,
      },
    ],
  },
  {
    id: "big-big-pizza",
    name: "Big Big Pizza",
    hasSizeAndCrust: false,
    availableSizes: ["Large Plus (6-in-1)"],
    items: [
      {
        name: "Big Big 6in1 Cheeseburst - Veg",
        isVeg: true,
        basePrice: 999,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/201ae372-a245-48eb-95e3-68daeb4d4a65_BBPCBVxHomeProduct.webp`,
      },
      {
        name: "Big Big 6in1 Pizza - Non Veg",
        isVeg: false,
        basePrice: 999,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/4465ab77-1c41-4d24-b96b-cd26bd92df0f_homep.webp`,
      },
      {
        name: "Big Big 6in1 Lavaburst - Veg",
        isVeg: true,
        basePrice: 1199,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/c6b1a99c-6029-42a5-97cb-aaf579ec3340_BBPLAVAVxHomeProduct.webp`,
      },
      {
        name: "Big Big 6in1 Cheeseburst - Non Veg",
        isVeg: false,
        basePrice: 1199,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/59066b33-0b7b-4300-8422-ab1ca0ab3719_BBPCBNVxHomeProduct.webp`,
      },
      {
        name: "Big Big 6in1 Pizza - Veg",
        isVeg: true,
        basePrice: 799,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/df5f7ff3-5ed4-47d3-b571-990b436b33be_HomeProductV1BigBigPizzaVeg.webp`,
      },
      {
        name: "Big Big 6in1 Lavaburst - Non Veg",
        isVeg: false,
        basePrice: 1399,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/66348821-44bb-4a95-afeb-7750f6435cde_BBPLAVANVxHomeProduct.webp`,
      },
    ],
  },
  {
    id: "dominoid",
    name: "Dominoid",
    hasSizeAndCrust: false,
    availableSizes: ["2 Slices | Signature Pan"],
    items: [
      {
        name: "Dominoid - Lebanese Shawarma Chicken",
        isVeg: false,
        basePrice: 149,
        imageUrl: `${BASE}/cb79c674-ec07-4d42-900e-d3189f99d135_HomeProductV1.webp`,
      },
      {
        name: "Dominoid - Margherita",
        isVeg: true,
        basePrice: 119,
        imageUrl: `${BASE}/a7639cde-da2a-41b9-a1b2-425e446dba02_HomeProductV1.webp`,
      },
      {
        name: "Dominoid - Mexican Sizzle Veg",
        isVeg: true,
        basePrice: 129,
        imageUrl: `${BASE}/0c0c354c-8673-49d9-8a20-53aa61fa1421_HomeProductV1.webp`,
      },
      {
        name: "Dominoid - Korean Heat Chicken",
        isVeg: false,
        basePrice: 149,
        imageUrl: `${BASE}/b82befdd-af52-4650-bd20-5f9f57c51814_HomeProductV1.webp`,
      },
      {
        name: "Dominoid - Italian Truffle Chicken",
        isVeg: false,
        basePrice: 149,
        imageUrl: `${BASE}/af9bbb9b-3264-4c80-b261-4936661bb201_HomeProduct.webp`,
      },
      {
        name: "Dominoid - Italian Truffle Veg",
        isVeg: true,
        basePrice: 129,
        imageUrl: `${BASE}/ae65df69-d0ec-4b77-ac44-a1d9eb10bacf_HomeProductV1.webp`,
      },
      {
        name: "Dominoid - Mexican Sizzle Chicken",
        isVeg: false,
        basePrice: 149,
        imageUrl: `${BASE}/392dfd3b-386f-4c33-8b78-030c0c4e35bc_HomeProductV1.webp`,
      },
      {
        name: "Dominoid - Lebanese Shawarma Veg",
        isVeg: true,
        basePrice: 129,
        imageUrl: `${BASE}/f1be79ed-1b52-4634-8f95-b9587f5f4493_HomeProductV1.webp`,
      },
      {
        name: "Dominoid - Korean Heat Veg",
        isVeg: true,
        basePrice: 129,
        imageUrl: `${BASE}/4df9709c-fe78-43d2-9a5c-6c57fdf3ffa1_HomeProductV1.webp`,
      },
      {
        name: "2 Dominoid (Veg) + Choco Lava Combo",
        isVeg: true,
        basePrice: 339,
        imageUrl: `${BASE}/3ac49ae8-4c21-4686-a4d2-5b996af72bfc_homeprodcut.webp`,
      },
      {
        name: "2 Dominoid (NV) + Choco Lava Combo",
        isVeg: false,
        basePrice: 355,
        imageUrl: `${BASE}/bd035793-1795-455c-afec-65acbe3abc6c_Homeproduct.webp`,
      },
      {
        name: "2 Dominoid (NV) + 2 Mousse Combo",
        isVeg: false,
        basePrice: 359,
        imageUrl: `${BASE}/f3f2a687-0779-4de1-aab4-d1b8b17c5208_homeproduct.webp`,
      },
      {
        name: "2 Dominoid (Veg) + 2 Mousse Combo",
        isVeg: true,
        basePrice: 349,
        imageUrl: `${BASE}/fe524515-8c0e-4f1a-ae2f-fcc940f6aa9b_Homeproduct.webp`,
      },
    ],
  },
  {
    id: "chicken-feast",
    name: "Chicken Feast",
    hasSizeAndCrust: false,
    availableSizes: ["Standard Pack"],
    items: [
      {
        name: "Grilled Wings Signature Garlic",
        isVeg: false,
        basePrice: 169,
        imageUrl: `${BASE}/c7632b6e-337f-4c71-83ae-74a1eb7b879c_FullsizeGrilledWingsSignatureGarlicChickenFeast.webp`,
      },
      {
        name: "Grilled Wings Lemon Pepper",
        isVeg: false,
        basePrice: 169,
        imageUrl: `${BASE}/a3bdd517-494f-4cc2-a08c-4933e01437ec_GrilledWingsLemonPepper.webp`,
      },
      {
        name: "Grilled wings Southern Spice",
        isVeg: false,
        basePrice: 169,
        imageUrl: `${BASE}/7cc1a789-40ab-412d-9a15-9bff3714b078_MenuGrilledWingsSouthernSpiceChickenFeast.webp`,
      },
      {
        name: "Chicken Kebab Rolls",
        isVeg: false,
        basePrice: 119,
        imageUrl: `${BASE}/fed8e060-5bb1-4a5c-b446-846187b4b36a_HomeProductV1.webp`,
      },
      {
        name: "Double Chicken Kebab Rolls",
        isVeg: false,
        basePrice: 149,
        imageUrl: `${BASE}/edf5d555-ff87-4a34-9747-364c54eee7f1_HomeProductV1.webp`,
      },
    ],
  },
  {
    id: "deals",
    name: "Deals",
    hasSizeAndCrust: false,
    availableSizes: ["Standard Pack"],
    items: [
      {
        name: "Loaded Saucy Paneer Parcel - Tandoori",
        isVeg: true,
        basePrice: 70,
        imageUrl: `${BASE}/ae81ee35-92af-44f3-a105-64923c7eecbc_HomeProductV1TandooriLoadedPaneerParcel720x700px.webp`,
      },
      {
        name: "Loaded Saucy Chicken Parcel - Tandoori",
        isVeg: false,
        basePrice: 75,
        imageUrl: `${BASE}/4ee7f2ce-46f5-42c4-874a-3c3ed6c1b02d_HomeProductV1TandooriLoadedChickenParcel720x700px.webp`,
      },
      {
        name: "Loaded Saucy Veg Taco - Tandoori (Single)",
        isVeg: true,
        basePrice: 90,
        imageUrl: `${BASE}/02cea18f-b376-4df5-ac2b-0876b0c6aebd_HomeProductV1TandooriLoadedVegTaco(Single)720x700px.webp`,
      },
      {
        name: "Tandoori Loaded Chicken Taco",
        isVeg: false,
        basePrice: 205,
        imageUrl: `${BASE}/44a33bdf-5938-4317-89c4-d00adca521ee_HomeProductV1TandooriLoadedChickenTaco720x700px.webp`,
      },
      {
        name: "Loaded Saucy Veg Taco - Tandoori",
        isVeg: true,
        basePrice: 175,
        imageUrl: `${BASE}/46ad3a45-5866-4984-8bb0-f8d4c660eef1_HomeProductV1TandooriLoadedVegTaco720x700px.webp`,
      },
      {
        name: "Big Big 6in1 Pizza - Non Veg",
        isVeg: false,
        basePrice: 999,
        imageUrl: `${BASE}/4465ab77-1c41-4d24-b96b-cd26bd92df0f_homep.webp`,
      },
      {
        name: "Big Big 6in1 Pizza - Veg",
        isVeg: true,
        basePrice: 799,
        imageUrl: `${BASE}/df5f7ff3-5ed4-47d3-b571-990b436b33be_HomeProductV1BigBigPizzaVeg.webp`,
      },
    ],
  },
  {
    id: "new-launches",
    name: "New Launches",
    hasSizeAndCrust: false,
    availableSizes: ["Regular Plus (Cheese Volcano Crust)"],
    items: [
      {
        name: "Cheese Volcano Peppy Paneer",
        isVeg: true,
        basePrice: 325,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/0b41b2cb-958c-4c17-b0b2-397308538684_volcanoHomePeppyPaneer.webp`,
      },
      {
        name: "Cheese Volcano Farmhouse",
        isVeg: true,
        basePrice: 325,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/43ca0d42-a692-4fa3-abeb-3cd9620146ed_FullSizeFarmhouse.webp`,
      },
      {
        name: "Cheese Volcano Double Chicken",
        isVeg: false,
        basePrice: 375,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/4cc5da0c-4b31-4194-82fe-b55de5422cc5_FullSizeCheeseVolcanoDoubleChicken.webp`,
      },
      {
        name: "Cheese Volcano BBQ Chicken",
        isVeg: false,
        basePrice: 375,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/827f49af-8965-4dfc-9d1a-3e06ced03139_FullSizeCheeseVolcanoBBQChicken.webp`,
      },
      {
        name: "Cheese Volcano Veg Paradise",
        isVeg: true,
        basePrice: 325,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/547ba006-9a6f-48c9-a3f5-5aed3715205b_FullSizeVeggieParadise.webp`,
      },
    ],
  },
  {
    id: "cheesy-pizzas-249",
    name: "Cheesy Pizzas@249",
    hasSizeAndCrust: false,
    availableSizes: ["Regular (Special Offer)"],
    items: [
      {
        name: "2in1 Cheese Burst - Corn N Cheese",
        isVeg: true,
        basePrice: 249,
        isFixedPriceFormat: true,
        imageUrl: `${BASE}/660d88c2-863c-428e-b013-62938e792926_inCheeseBurstCornNCheeseInappHomeProductVxpx.webp`,
      },
    ],
  },
];
