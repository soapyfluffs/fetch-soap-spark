export function addToCart(catalogItemId: string, variantId?: string, quantity?: number, extras?: { modifierChoices?: Record<string, string>; customTextFields?: Record<string, string> }): Promise<any>;
export function getCurrentCart(): Promise<any | null>;
export function updateCartItemQuantity(lineItemId: string, quantity: number): Promise<any>;
export function removeFromCart(lineItemId: string): Promise<any>;
export function checkout(): Promise<string>;