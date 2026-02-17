// Canonical category values for Amazon and Flipkart offers
export const CATEGORY_AMAZON = 'Amazon';
export const CATEGORY_FLIPKART = 'Flipkart';
export const CATEGORY_OTHER = 'Other';

// All predefined categories
export const PREDEFINED_CATEGORIES = [
  CATEGORY_AMAZON,
  CATEGORY_FLIPKART,
  CATEGORY_OTHER,
] as const;

// Category display labels
export const CATEGORY_LABELS: Record<string, string> = {
  [CATEGORY_AMAZON]: 'Amazon',
  [CATEGORY_FLIPKART]: 'Flipkart',
  [CATEGORY_OTHER]: 'Other',
};

// Normalize category string for comparison (trim and handle case)
export function normalizeCategory(category: string): string {
  const trimmed = category.trim();
  const lower = trimmed.toLowerCase();
  
  if (lower === 'amazon') return CATEGORY_AMAZON;
  if (lower === 'flipkart') return CATEGORY_FLIPKART;
  
  // Default to Other for any unrecognized category
  return CATEGORY_OTHER;
}

// Check if a category matches a canonical value
export function isCategoryMatch(category: string, canonical: string): boolean {
  return normalizeCategory(category) === canonical;
}

// Get all categories including "All"
export function getAllCategoryOptions(): Array<{ value: string; label: string; count?: number }> {
  return [
    { value: 'all', label: 'All Categories' },
    { value: CATEGORY_AMAZON, label: CATEGORY_LABELS[CATEGORY_AMAZON] },
    { value: CATEGORY_FLIPKART, label: CATEGORY_LABELS[CATEGORY_FLIPKART] },
    { value: CATEGORY_OTHER, label: CATEGORY_LABELS[CATEGORY_OTHER] },
  ];
}
