/**
 * Product domain types and interfaces
 */

export interface IProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  category: string;
  brand?: string;
  images: string[];
  inventory: IInventory;
  attributes: Record<string, unknown>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IInventory {
  quantity: number;
  reserved: number;
  available: number;
  lowStockThreshold: number;
}

export interface ICategory {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  description?: string;
}

export interface CreateProductDTO {
  name: string;
  description: string;
  price: number;
  sku: string;
  category: string;
  brand?: string;
  images?: string[];
  initialStock: number;
  attributes?: Record<string, unknown>;
}

export interface UpdateProductDTO {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  brand?: string;
  images?: string[];
  attributes?: Record<string, unknown>;
  isActive?: boolean;
}

export interface ProductFilterDTO {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  search?: string;
  inStock?: boolean;
}
