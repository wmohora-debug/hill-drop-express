/**
 * Domino's India App Menu Categories, Items, Sizes & Crusts
 * Structured from Domino's India (dominos.co.in) menu categories.
 */

export interface DominosCategory {
  id: string;
  name: string;
  hasSizeAndCrust: boolean;
  availableSizes: string[];
  items: string[];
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

export const DOMINOS_CATEGORIES: DominosCategory[] = [
  {
    id: "veg-pizza",
    name: "Veg Pizza",
    hasSizeAndCrust: true,
    availableSizes: [...DOMINOS_PIZZA_SIZES],
    items: [
      "Margherita",
      "Farmhouse",
      "Peppy Paneer",
      "Mexican Green Wave",
      "Veg Extravaganza",
      "Veggie Paradise",
      "Cheese N Corn",
      "Paneer Spice Supreme",
      "Double Cheese Margherita",
      "Indi Tandoori Paneer",
    ],
  },
  {
    id: "non-veg-pizza",
    name: "Non-Veg Pizza",
    hasSizeAndCrust: true,
    availableSizes: [...DOMINOS_PIZZA_SIZES],
    items: [
      "Pepper Barbecue Chicken",
      "Chicken Sausage",
      "Chicken Golden Delight",
      "Chicken Dominator",
      "Chicken Fiesta",
      "Spiced Double Chicken",
      "The 5 Chicken Feast",
      "Peri-Peri Chicken",
      "Indi Chicken Tikka",
    ],
  },
  {
    id: "pizza-mania",
    name: "Pizza Mania",
    hasSizeAndCrust: true,
    availableSizes: ["Regular (Classic)", "Regular (Fresh Pan)"],
    items: [
      "Classic Corn",
      "Onion",
      "Tomato",
      "Capsicum",
      "Paneer & Capsicum",
      "Golden Corn",
      "Veg Loaded",
      "Chicken Sausage (Mania)",
      "Pepper BBQ Chicken (Mania)",
      "Non-Veg Loaded",
    ],
  },
  {
    id: "cheese-burst-volcano",
    name: "Cheese Burst / Cheese Volcano",
    hasSizeAndCrust: true,
    availableSizes: ["Medium (Serves 2)", "Large (Serves 3-4)", "Regular (Serves 1)"],
    items: [
      "Cheese Burst Margherita",
      "Cheese Burst Farmhouse",
      "Cheese Burst Peppy Paneer",
      "Cheese Volcano Peppy Paneer",
      "Cheese Volcano Farmhouse",
      "Cheese Volcano Chicken",
      "Cheese Lava Veg",
      "Cheese Lava Non-Veg",
    ],
  },
  {
    id: "big-big-pizza",
    name: "Big Big Pizza",
    hasSizeAndCrust: true,
    availableSizes: ["Large / Party Size (6-in-1)"],
    items: [
      "Big Big Veg Pizza",
      "Big Big Non-Veg Pizza",
      "Big Big Half & Half Pizza",
    ],
  },
  {
    id: "no-onion-no-garlic",
    name: "No Onion No Garlic",
    hasSizeAndCrust: true,
    availableSizes: [...DOMINOS_PIZZA_SIZES],
    items: [
      "Jain Margherita",
      "Jain Cheese N Corn",
      "Jain Peppy Paneer (No Onion No Garlic)",
      "Jain Veggie Paradise (No Onion No Garlic)",
    ],
  },
  {
    id: "garlic-breads-dips",
    name: "Garlic Breads & Dips",
    hasSizeAndCrust: false,
    availableSizes: ["Standard Pack"],
    items: [
      "Garlic Breadsticks",
      "Stuffed Garlic Bread",
      "Paneer Tikka Stuffed Garlic Bread",
      "Chicken Pepperoni Stuffed Garlic Bread",
      "Cheesy Dip",
      "Jalapeno Dip",
    ],
  },
  {
    id: "tacos-parcels",
    name: "Tacos & Parcels",
    hasSizeAndCrust: false,
    availableSizes: ["Standard Pack"],
    items: [
      "Taco Mexicana Veg",
      "Taco Mexicana Non-Veg",
      "Veg Zingy Parcel",
      "Chicken Zingy Parcel",
      "Paneer Tikka Stuffed Pocket",
    ],
  },
  {
    id: "combos",
    name: "Combos & Meals",
    hasSizeAndCrust: false,
    availableSizes: ["Meal for 1", "Meal for 2", "Party Combo (4+)"],
    items: [
      "Pizza + Garlic Bread + Pepsi Combo",
      "2 Pizza Mania + Garlic Bread Combo",
      "Medium Pizza + Stuffed Garlic Bread + Pepsi",
      "Family Feast Combo",
    ],
  },
  {
    id: "desserts",
    name: "Desserts",
    hasSizeAndCrust: false,
    availableSizes: ["Single Portion"],
    items: [
      "Choco Lava Cake",
      "Red Velvet Lava Cake",
      "Butterscotch Mousse Cake",
    ],
  },
  {
    id: "beverages",
    name: "Beverages",
    hasSizeAndCrust: false,
    availableSizes: ["475ml / 500ml Bottle", "330ml Can", "1 Litre Bottle"],
    items: ["Pepsi", "7Up", "Mirinda", "Pepsi Black", "Packaged Drinking Water"],
  },
];
