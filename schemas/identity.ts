import { Country } from "@/types/common";

export interface UserWithRoles {
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  phoneNumber: string;
  password: string;
  emailConfirmed: boolean;
  securityCode: string;
  lastLoginDate: string;
  country: Omit<Country, "stateLabel">;
  roles: {
    id: string | number;
    name: string;
    userType: string;
  }[];
}

export interface PermissionCategory {
  id: number;
  name: string;
  permissions: Permission[];
}

export interface Permission {
  id: number;
  name: string;
  description: string;
}

export interface RoleTemplate {
  id: number | string;
  name: string;
  permissionCategories: PermissionCategory[];
}

export interface RoleUpdatePayload {
  organizationId: string;
  roleId: RoleTemplate["id"];
  permissionIds: number[];
}

export interface UpdateUserRolesPayload {
  roleIds: string[];
  userId: string;
}

export interface ICountryBase {
  name: string;
  code: string;
  dialCode: string;
  stateLabel: string;
}

export interface ICountryDetails extends ICountryBase {
  dateCreated: string;
  dateUpdated: string;
  createdBy: string;
  updatedBy: string;
  isDeleted: boolean;
  id: number;
  domainEvents: any[];
  currency: string;
  currencySymbol: string;
  currencyCode: string;
  imageUrl: string;
}

export interface IState {
  id: string;
  name: string;
  countryId: number;
  country: ICountryDetails;
}

export interface ICity {
  id: string;
  name: string;
  stateId: string;
  state: IState;
}

export interface ILocation {
  name: string;
  addressLine: string;
  landMark: string;
  region: string;
  state: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  cityId: string;
  city: ICity;
}

export interface IPracticeArea {
  id: string;
  name: string;
}

export interface IFirmSize {
  id: number;
  name: string;
}

export interface IFirmDetails {
  name: string;
  firmId: string;
  description: string;
  status: 1;
  stage: 1;
  country: ICountryBase;
  locations: ILocation[];
  practiceAreas: IPracticeArea[];
  firmSize: IFirmSize;
}

export interface UserInfo {
  sub: string;
  auth_time: number;
  idp: string;
  preferred_username: string;
  given_name: string;
  family_name: string;
  email: string;
  id: string;
  phone_number: string;
  TenantId: string;
  Tenant: string;
  FirmId: string;
  amr: string;
}
