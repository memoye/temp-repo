"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxTag,
  ComboboxTagsInput,
} from "@/components/ui/combobox";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCaseLookups } from "@/hooks/lookups/use-case-lookups";
import { useFirmUsers } from "@/hooks/use-firm-users";
import { CasePermissionUserTypes } from "@/lib/enum-values";
import { casePermissionUserTypeOptions } from "@/lib/input-fields-options";
import { CaseFormStepsValues } from "@/types/cases";
import { LoaderIcon } from "lucide-react";
import { useFormContext } from "react-hook-form";

// Type for the API permission format
type PermissionItem = {
  value: string;
  userType: number;
};

export function PermissionsStep({ className }: { className?: string }) {
  const form = useFormContext<CaseFormStepsValues>();

  const { caseLookupsData, isLoadingCaseLookups } = useCaseLookups();
  const permissionTypes = caseLookupsData?.permissionTypes || [];

  const { firmUsers, isLoadingFirmUsers } = useFirmUsers();

  // Helper function to get display name for a user or group
  const getDisplayName = (item: any) => {
    if (item.label) return item.label; // For groups
    if (item.name) return item.name; // For users
    const fullName = `${item.surName || ""} ${item.firstName || ""}`.trim();
    return fullName || item.email || "--";
  };

  // Helper function to get unique identifier for an item
  const getItemId = (item: any) => {
    return item.contactId || item.userId || item.email || String(item.value) || "";
  };

  // Helper function to find an item by its ID
  const findItemById = (id: string) => {
    // Try to find in firm users first
    const user = firmUsers?.find((user) => getItemId(user) === id);
    if (user) return user;

    // Then try to find in permission user type options
    const group = casePermissionUserTypeOptions.find((group) => String(group.value) === id);
    return group;
  };

  // Helper function to convert item to API format
  const convertToApiFormat = (item: any): PermissionItem => {
    // If it's a group from casePermissionUserTypeOptions
    if (item.value !== undefined && item.label) {
      return {
        value: item.label, // Use label as value (e.g., "Regular", "Admin", "Super Admin")
        userType: item.value, // The group value is the userType (1, 2, or 3)
      };
    }

    // If it's a user from firmUsers
    // You may need to adjust this logic based on how you determine user types
    return {
      value: item.contactId || item.userId || item.email || "",
      userType: CasePermissionUserTypes.Regular, // Default to Regular user type
    };
  };

  // Helper function to convert from API format back to display format
  const convertFromApiFormat = (apiItem: PermissionItem) => {
    // Try to find the original item by value
    const foundItem = findItemById(apiItem.value);
    if (foundItem) {
      return foundItem;
    }

    // If not found, check if it's a group by matching the label with the value
    const groupOption = casePermissionUserTypeOptions.find(
      (group) => group.label === apiItem.value && group.value === apiItem.userType,
    );
    if (groupOption) {
      return groupOption;
    }

    // If still not found, create a minimal object for display
    return {
      value: apiItem.value,
      userType: apiItem.userType,
      label: apiItem.value, // Use value as fallback label
      name: apiItem.value,
    };
  };

  // Get current permission type to show/hide the permissions field
  const currentPermissionType = form.watch("permissions.permission.type");

  return (
    <div className={className}>
      {/* Permission Type Selection */}
      <FormField
        control={form.control}
        name="permissions.permission.type"
        render={({ field }) => (
          <FormItem className="flex-1">
            <FormLabel aria-required htmlFor="permissions.permission.type">
              Firm users with access
            </FormLabel>
            <Select
              onValueChange={(value) => {
                field.onChange(Number(value));
                // Clear permissions when changing type
                if (Number(value) !== 2) {
                  form.setValue("permissions.permission.permissions", []);
                }
              }}
              defaultValue={String(field.value || "")}
              value={String(field.value || "")}
            >
              <FormControl>
                <SelectTrigger className="w-full" id="permissions.permission.type">
                  <SelectValue placeholder="Select permission type" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {isLoadingCaseLookups ? (
                  <div className="grid min-h-[80px] w-full place-items-center">
                    <LoaderIcon className="animate-spin text-accent-foreground" />
                  </div>
                ) : (
                  <>
                    {permissionTypes?.map((pt) => (
                      <SelectItem key={pt.id} value={String(pt.id)}>
                        {pt.name}
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Specific Users/Groups Selection - Only show when permission type is 2 */}
      {currentPermissionType === 2 && (
        <FormField
          control={form.control}
          name="permissions.permission.permissions"
          render={({ field }) => {
            // Convert API format to display format for the combobox
            const displayItems = field.value?.map(convertFromApiFormat) || [];

            return (
              <FormItem>
                <FormLabel>Users and Groups</FormLabel>
                <Combobox
                  type="multiple"
                  value={displayItems.map((item) => getItemId(item))}
                  onValueChange={(selectedIds: string[]) => {
                    // Convert selected IDs to objects, then to API format
                    const selectedObjects = selectedIds
                      .map((id) => findItemById(id))
                      .filter(Boolean)
                      .map(convertToApiFormat);

                    field.onChange(selectedObjects);
                  }}
                >
                  <FormControl>
                    <ComboboxTagsInput placeholder="Select users/groups to grant access">
                      {displayItems.map((item: any) => (
                        <ComboboxTag key={getItemId(item)} value={getItemId(item)}>
                          {getDisplayName(item)}
                        </ComboboxTag>
                      ))}
                    </ComboboxTagsInput>
                  </FormControl>
                  <ComboboxContent>
                    <ComboboxEmpty>No users or groups found.</ComboboxEmpty>

                    {/* Users Group */}
                    <ComboboxGroup heading="Users">
                      {isLoadingFirmUsers ? (
                        <div className="grid min-h-[40px] w-full place-items-center">
                          <LoaderIcon className="animate-spin text-accent-foreground" />
                        </div>
                      ) : firmUsers && firmUsers.length > 0 ? (
                        firmUsers.map((user) => (
                          <ComboboxItem key={getItemId(user)} value={getItemId(user)}>
                            {getDisplayName(user)}
                          </ComboboxItem>
                        ))
                      ) : (
                        <div className="px-2 py-1 text-sm text-muted-foreground">
                          No users available
                        </div>
                      )}
                    </ComboboxGroup>

                    {/* Groups */}
                    <ComboboxGroup heading="Groups">
                      {casePermissionUserTypeOptions.map((group) => (
                        <ComboboxItem key={group.value} value={String(group.value)}>
                          {group.label}
                        </ComboboxItem>
                      ))}
                    </ComboboxGroup>
                  </ComboboxContent>
                </Combobox>
                <FormMessage />
              </FormItem>
            );
          }}
        />
      )}

      {/* Blocked Users Section */}
      <FormField
        control={form.control}
        name="permissions.blockedUsers"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Blocked Users</FormLabel>
            <Combobox
              type="multiple"
              value={field.value?.map((user) => getItemId(user)) || []}
              onValueChange={(selectedIds: string[]) => {
                // Convert selected IDs back to user objects
                const selectedUsers = selectedIds
                  .map((id) => firmUsers?.find((user) => getItemId(user) === id))
                  .filter(Boolean);

                field.onChange(selectedUsers);
              }}
            >
              <FormControl>
                <ComboboxTagsInput placeholder="Select users to block">
                  {field.value?.map((user: any) => (
                    <ComboboxTag key={getItemId(user)} value={getItemId(user)}>
                      {getDisplayName(user)}
                    </ComboboxTag>
                  ))}
                </ComboboxTagsInput>
              </FormControl>
              <ComboboxContent>
                <ComboboxEmpty>No users found.</ComboboxEmpty>
                <ComboboxGroup heading="Users">
                  {isLoadingFirmUsers ? (
                    <div className="grid min-h-[40px] w-full place-items-center">
                      <LoaderIcon className="animate-spin text-accent-foreground" />
                    </div>
                  ) : firmUsers && firmUsers.length > 0 ? (
                    firmUsers.map((user) => (
                      <ComboboxItem key={getItemId(user)} value={getItemId(user)}>
                        {getDisplayName(user)}
                      </ComboboxItem>
                    ))
                  ) : (
                    <div className="px-2 py-1 text-sm text-muted-foreground">
                      No users available
                    </div>
                  )}
                </ComboboxGroup>
              </ComboboxContent>
            </Combobox>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
