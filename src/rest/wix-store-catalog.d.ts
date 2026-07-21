export function queryProducts(options?: { limit?: number; cursor?: string }): Promise<{ products: any[]; nextCursor: string | null }>;
export function getProductBySlug(slug: string): Promise<any | null>;
export function queryProductsByCategory(categoryId: string, options?: { limit?: number; cursor?: string }): Promise<{ products: any[]; nextCursor: string | null }>;
export function countProducts(): Promise<number>;
export function queryCategories(): Promise<any[]>;
export function getCategoryBySlug(slug: string): Promise<any | null>;