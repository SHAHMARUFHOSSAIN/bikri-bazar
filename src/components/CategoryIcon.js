"use client";

import {
  Smartphone,
  Shirt,
  Sparkles,
  Leaf,
  UtensilsCrossed,
  Heart,
  Baby,
  Watch,
  Headphones,
  Laptop,
  Camera,
  Dumbbell,
  BookOpen,
  Sofa,
  Gem,
  Gift,
  ShoppingBag,
  Apple,
  Coffee,
  Smile,
} from "lucide-react";

const ICON_REGISTRY = {
  Smartphone,
  Shirt,
  Sparkles,
  Leaf,
  UtensilsCrossed,
  Heart,
  Baby,
  Watch,
  Headphones,
  Laptop,
  Camera,
  Dumbbell,
  BookOpen,
  Sofa,
  Gem,
  Gift,
  ShoppingBag,
  Apple,
  Coffee,
  Smile,
};

const CATEGORY_DEFAULT_ICON = {
  "Electronics & Gadgets": "Smartphone",
  "Men's Fashion": "Shirt",
  "Women's Fashion": "Gem",
  "Grocery & Organic": "Leaf",
  "Home & Kitchen": "UtensilsCrossed",
  "Health & Beauty": "Sparkles",
  "Baby & Kids": "Baby",
};

export const CATEGORY_ICON_OPTIONS = [
  { value: "Smartphone", label: "Electronics / Gadgets" },
  { value: "Shirt", label: "Men's Fashion / Apparel" },
  { value: "Gem", label: "Women's Fashion / Jewelry" },
  { value: "Leaf", label: "Organic / Grocery" },
  { value: "UtensilsCrossed", label: "Home & Kitchen" },
  { value: "Sparkles", label: "Health & Beauty" },
  { value: "Baby", label: "Baby & Kids" },
  { value: "Watch", label: "Watches & Accessories" },
  { value: "Headphones", label: "Audio & Headphones" },
  { value: "Laptop", label: "Computers & Tech" },
  { value: "Camera", label: "Cameras & Photography" },
  { value: "Sofa", label: "Furniture & Decor" },
  { value: "Dumbbell", label: "Sports & Fitness" },
  { value: "BookOpen", label: "Books & Stationery" },
  { value: "Gift", label: "Gifts & Combos" },
  { value: "ShoppingBag", label: "General Store" },
];

export default function CategoryIcon({ iconName, categoryId, className = "w-4 h-4", strokeWidth = 1.75 }) {
  const mappedName =
    CATEGORY_DEFAULT_ICON[categoryId] && (!iconName || iconName === "Apple" || iconName === "Coffee" || iconName === "Smile")
      ? CATEGORY_DEFAULT_ICON[categoryId]
      : iconName || CATEGORY_DEFAULT_ICON[categoryId] || "ShoppingBag";

  const IconComp = ICON_REGISTRY[mappedName] || ShoppingBag;
  return <IconComp className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
