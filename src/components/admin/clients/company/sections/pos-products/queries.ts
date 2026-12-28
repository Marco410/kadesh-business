import { gql } from "@apollo/client";

/** Products of a company's Kadesh POS, worked by Kadesh's team (`adminPos*`: same rules as the POS). */

export const ADMIN_POS_CATALOG_SETUP_QUERY = gql`
  query AdminPosCatalogSetup($companyId: ID!, $settingsKey: String!) {
    posBranches(where: { company: { id: { equals: $companyId } } }, orderBy: [{ createdAt: asc }], take: 20) {
      id
      name
      isActive
    }
    posBusinessSettings(where: { key: $settingsKey }) {
      id
      defaultVatBps
      vatMode
    }
  }
`;

export type AdminPosCatalogSetupResponse = {
  posBranches: Array<{ id: string; name: string; isActive: boolean }>;
  posBusinessSettings: { id: string; defaultVatBps: number | null; vatMode: string | null } | null;
};

export const ADMIN_POS_CATALOG_QUERY = gql`
  query AdminPosCatalog($companyId: ID!, $branchId: ID!, $q: String, $filter: String, $take: Int, $skip: Int) {
    adminPosCatalog(companyId: $companyId, branchId: $branchId, q: $q, filter: $filter, take: $take, skip: $skip) {
      total
      items {
        variantId
        productId
        name
        variantTitle
        sku
        unit
        type
        categoryName
        priceCents
        costCents
        tracksStock
        stockMilli
        stockCounted
        minMilli
        needsReview
        isActive
        imageUrl
      }
    }
  }
`;

export type AdminPosCatalogItem = {
  variantId: string;
  productId: string;
  name: string;
  variantTitle: string;
  sku: string | null;
  unit: string;
  type: string;
  categoryName: string | null;
  priceCents: number;
  costCents: number | null;
  tracksStock: boolean;
  stockMilli: number | null;
  stockCounted: boolean;
  minMilli: number | null;
  needsReview: boolean;
  isActive: boolean;
  imageUrl: string | null;
};

export type AdminPosCatalogResponse = { adminPosCatalog: { total: number; items: AdminPosCatalogItem[] } };

export const ADMIN_POS_PRODUCT_QUERY = gql`
  query AdminPosProduct($id: ID!) {
    posProduct(where: { id: $id }) {
      id
      name
      description
      type
      unit
      taxBps
      iepsBps
      vatExempt
      satProductKey
      satUnitKey
      sellWithoutStock
      needsReview
      isActive
      image {
        url
      }
      category {
        id
      }
      brand {
        id
      }
      variants(orderBy: { order: asc }) {
        id
        title
        sku
        priceCents
        costCents
        isActive
        barcodes {
          code
        }
      }
    }
  }
`;

export type AdminPosProduct = {
  id: string;
  name: string;
  description: string | null;
  type: string;
  unit: string;
  taxBps: number;
  iepsBps: number;
  vatExempt: boolean | null;
  satProductKey: string | null;
  satUnitKey: string | null;
  sellWithoutStock: boolean;
  needsReview: boolean;
  isActive: boolean;
  image: { url: string } | null;
  category: { id: string } | null;
  brand: { id: string } | null;
  variants: Array<{ id: string; title: string; sku: string | null; priceCents: number; costCents: number | null; isActive: boolean; barcodes: Array<{ code: string }> }>;
};

export type AdminPosProductResponse = { posProduct: AdminPosProduct | null };

export const ADMIN_POS_GROUPS_QUERY = gql`
  query AdminPosGroups($companyId: ID!) {
    posCategories(where: { company: { id: { equals: $companyId } } }, orderBy: { name: asc }, take: 100) {
      id
      name
    }
    posBrands(where: { company: { id: { equals: $companyId } } }, orderBy: { name: asc }, take: 100) {
      id
      name
    }
  }
`;

export type AdminPosGroup = { id: string; name: string };
export type AdminPosGroupsResponse = { posCategories: AdminPosGroup[]; posBrands: AdminPosGroup[] };

export const ADMIN_CREATE_POS_CATEGORY_MUTATION = gql`
  mutation AdminCreatePosCategory($companyId: ID!, $name: String!) {
    created: createPosCategory(data: { name: $name, company: { connect: { id: $companyId } } }) {
      id
      name
    }
  }
`;

export const ADMIN_CREATE_POS_BRAND_MUTATION = gql`
  mutation AdminCreatePosBrand($companyId: ID!, $name: String!) {
    created: createPosBrand(data: { name: $name, company: { connect: { id: $companyId } } }) {
      id
      name
    }
  }
`;

export const ADMIN_SAVE_POS_PRODUCT_MUTATION = gql`
  mutation AdminSavePosProduct($companyId: ID!, $input: PosProductInput!) {
    adminSavePosProduct(companyId: $companyId, input: $input) {
      productId
      variantIds
    }
  }
`;

export const ADMIN_DELETE_POS_PRODUCT_MUTATION = gql`
  mutation AdminDeletePosProduct($companyId: ID!, $productId: ID!) {
    adminDeletePosProduct(companyId: $companyId, productId: $productId)
  }
`;

export const ADMIN_SET_POS_PRODUCT_IMAGE_MUTATION = gql`
  mutation AdminSetPosProductImage($companyId: ID!, $productId: ID!, $image: Upload) {
    adminSetPosProductImage(companyId: $companyId, productId: $productId, image: $image) {
      productId
      imageUrl
    }
  }
`;

export const ADMIN_ADJUST_POS_STOCK_MUTATION = gql`
  mutation AdminAdjustPosStock($companyId: ID!, $branchId: ID!, $mode: String!, $reason: String!, $note: String, $lines: [PosStockAdjustLineInput!]!) {
    adminAdjustPosStock(companyId: $companyId, branchId: $branchId, mode: $mode, reason: $reason, note: $note, lines: $lines) {
      changed
    }
  }
`;

export const ADMIN_SET_POS_STOCK_MINIMUM_MUTATION = gql`
  mutation AdminSetPosStockMinimum($companyId: ID!, $branchId: ID!, $variantId: ID!, $minMilli: Int!) {
    adminSetPosStockMinimum(companyId: $companyId, branchId: $branchId, variantId: $variantId, minMilli: $minMilli)
  }
`;

export const ADMIN_IMPORT_POS_PRODUCTS_MUTATION = gql`
  mutation AdminImportPosProducts($companyId: ID!, $branchId: ID!, $rows: [PosImportRowInput!]!, $importKey: String) {
    adminImportPosProducts(companyId: $companyId, branchId: $branchId, rows: $rows, importKey: $importKey) {
      created
      updated
      skipped
      errors {
        row
        message
      }
    }
  }
`;

export type AdminImportPosProductsResponse = {
  adminImportPosProducts: { created: number; updated: number; skipped: number; errors: Array<{ row: number; message: string }> };
};
