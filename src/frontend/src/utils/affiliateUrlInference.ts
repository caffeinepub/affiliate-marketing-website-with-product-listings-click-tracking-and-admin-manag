import { CATEGORY_AMAZON, CATEGORY_FLIPKART, CATEGORY_OTHER } from './offerCategories';

export interface InferredOfferData {
  title: string;
  category: string;
  isValid: boolean;
  errorMessage?: string;
}

export function inferOfferFromUrl(url: string): InferredOfferData {
  // Validate URL
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    const pathname = urlObj.pathname;

    // Infer category from domain
    let category = CATEGORY_OTHER;
    if (hostname.includes('amazon')) {
      category = CATEGORY_AMAZON;
    } else if (hostname.includes('flipkart')) {
      category = CATEGORY_FLIPKART;
    }

    // Generate a human-friendly title from the URL
    let title = '';
    
    // Try to extract product name from path
    const pathParts = pathname.split('/').filter(part => part && part.length > 2);
    if (pathParts.length > 0) {
      // Take the last meaningful part and clean it up
      const lastPart = pathParts[pathParts.length - 1];
      title = lastPart
        .replace(/[-_]/g, ' ')
        .replace(/\.(html|htm|php)$/i, '')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ')
        .slice(0, 60); // Limit length
    }

    // Fallback to domain-based title if path extraction failed
    if (!title || title.length < 3) {
      const domainName = hostname.replace(/^www\./, '').split('.')[0];
      title = `${domainName.charAt(0).toUpperCase() + domainName.slice(1)} Deal`;
    }

    return {
      title,
      category,
      isValid: true,
    };
  } catch (error) {
    return {
      title: '',
      category: CATEGORY_OTHER,
      isValid: false,
      errorMessage: 'Please enter a valid URL (e.g., https://example.com/product)',
    };
  }
}
