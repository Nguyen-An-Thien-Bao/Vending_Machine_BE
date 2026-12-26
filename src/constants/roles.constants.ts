/**
 * Role constants mapping
 * These roles correspond to the scopes in ThingsBoard JWT token
 */
export const ROLES = {
  /**
   * HHG Admin - Highest level admin with full system access
   * Maps to "ADMIN" scope in ThingsBoard token
   */
  HHGADMIN: 'ADMIN',

  /**
   * Customer Admin - Tenant level admin
   * Maps to "TENANT_ADMIN" scope in ThingsBoard token
   */
  CUSTOMER_ADMIN: 'TENANT_ADMIN',

  /**
   * Operator Admin - Customer level admin
   * Maps to "CUSTOMER_ADMIN" scope in ThingsBoard token
   */
  OPERATOR_ADMIN: 'CUSTOMER_ADMIN',

  /**
   * Operator - Regular customer user
   * Maps to "CUSTOMER" scope in ThingsBoard token
   */
  OPERATOR: 'CUSTOMER_USER',
} as const;

/**
 * Type for role values
 */
export type RoleValue = typeof ROLES[keyof typeof ROLES];

/**
 * Array of all role values
 */
export const ALL_ROLES = Object.values(ROLES);

