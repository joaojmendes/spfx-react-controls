import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Body1,
  Button,
  Checkbox,
  MessageBar,
  MessageBarActions,
  MessageBarBody,
  ProgressBar,
  Skeleton,
  SkeletonItem,
  tokens,
} from "@fluentui/react-components";
import { InputField } from "../InputField/InputField";
import {
  Add20Regular,
  ArrowReset24Regular,
  Briefcase20Regular,
  Dismiss20Regular,
  Building20Regular,
  Building24Regular,
  Call20Regular,
  Call24Regular,
  Delete20Regular,
  Globe20Regular,
  Location20Regular,
  Location24Regular,
  Mail20Regular,
  Person20Regular,
  Person24Regular,
  Save24Regular,
  Settings20Regular,
  Settings24Regular,
} from "@fluentui/react-icons";
import { RenderLabel } from "../RenderLabel";
import { Stack as Stack } from "../Stack";
import {
  IUserProfileData,
  IUserProfileProps,
  UserProfileMode,
} from "./IUserProfileProps";
import { useUserProfileStyles } from "./useUserProfileStyles";
import { useUserProfileStrings } from "../../hooks/useLocalizationStrings";

// ---------------------------------------------------------------------------
// Skeleton loader — mirrors the Accordion layout so the shift on load is minimal
// ---------------------------------------------------------------------------

const UserProfileSkeleton: React.FC = () => {
  const renderFieldSkeleton = () => (
    <Stack gap="5px" padding="s">
      <Skeleton>
        <SkeletonItem style={{ width: "120px" }} size={16} />
      </Skeleton>
      <Skeleton>
        <SkeletonItem style={{ width: "100%", height: "32px" }} />
      </Skeleton>
    </Stack>
  );

  const renderSectionSkeleton = (
    icon: React.ReactElement,
    fieldCount: number,
  ) => (
    <Stack gap="5px" padding="s" style={{ marginBottom: "8px" }}>
      <Stack direction="horizontal" alignItems="center" gap="8px" padding="s">
        {icon}
        <Skeleton>
          <SkeletonItem style={{ width: "150px" }} size={20} />
        </Skeleton>
        <div style={{ marginLeft: "auto" }}>
          <Skeleton>
            <SkeletonItem shape="circle" size={24} />
          </Skeleton>
        </div>
      </Stack>
      <Stack gap="5px" padding="s">
        {Array.from({ length: fieldCount }).map((_, i) => (
          <div key={i}>{renderFieldSkeleton()}</div>
        ))}
      </Stack>
    </Stack>
  );

  return (
    <Stack gap={tokens.spacingVerticalL} padding={tokens.spacingVerticalL}>
      {renderSectionSkeleton(<Person24Regular />, 3)}
      {renderSectionSkeleton(<Building24Regular />, 5)}
      {renderSectionSkeleton(<Location24Regular />, 7)}
      {renderSectionSkeleton(<Call24Regular />, 4)}
      {renderSectionSkeleton(<Settings24Regular />, 4)}
    </Stack>
  );
};

// ---------------------------------------------------------------------------
// Empty data snapshot used to initialise state before a userData prop arrives
// ---------------------------------------------------------------------------

const EMPTY_DATA: IUserProfileData = {
  displayName: "",
  givenName: "",
  surname: "",
  jobTitle: "",
  department: "",
  companyName: "",
  employeeId: "",
  employeeType: "",
  officeLocation: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
  streetAddress: "",
  usageLocation: "",
  mobilePhone: "",
  businessPhones: [],
  mail: "",
  otherMails: [],
  accountEnabled: true,
  userType: "",
  preferredLanguage: "",
  mailNickname: "",
};

// ---------------------------------------------------------------------------
// UserProfile component
// ---------------------------------------------------------------------------

export const UserProfile: React.FC<IUserProfileProps> = React.memo(
  ({
    userData,
    isLoadingData = false,
    className,
    mode,
    canCreate = false,
    canUpdate = false,
    canDelete = false,
    onCreate,
    onUpdate,
    onDelete,
    onReset,
    fields,
  }) => {
    const styles = useUserProfileStyles();
    const strings = useUserProfileStrings();

    // Internal form state — initialised from prop, editable by user
    const [formData, setFormData] = useState<IUserProfileData>(
      userData ?? EMPTY_DATA,
    );

    // Snapshot of the last prop value; used for change-detection and Reset
    const [originalData, setOriginalData] = useState<IUserProfileData>(
      userData ?? EMPTY_DATA,
    );

    // Tracks which async operation is currently in-flight (null = idle)
    const [pendingOp, setPendingOp] = useState<
      "create" | "update" | "delete" | null
    >(null);
    const isSaving = pendingOp !== null;

    // Error message from the last failed callback (null = no error)
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // When the caller pushes new data (e.g. after a successful fetch) sync the form
    useEffect(() => {
      if (userData) {
        setFormData(userData);
        setOriginalData(userData);
      }
    }, [userData]);

    // -----------------------------------------------------------------------
    // Change detection
    // -----------------------------------------------------------------------

    const hasChanges = useMemo<boolean>(() => {
      return Object.entries(formData).some(([key, value]) => {
        const original = originalData[key as keyof IUserProfileData];
        if (Array.isArray(value) && Array.isArray(original)) {
          if (value.length !== original.length) return true;
          return value.some((item, idx) => item !== original[idx]);
        }
        return value !== original;
      });
    }, [formData, originalData]);

    const checkIfFieldIsInFieldsList = useCallback(
      (fieldName: keyof IUserProfileData): boolean => {
        if (!fields) return true;
        return fields.includes(fieldName);
      },
      [fields],
    );

    const isDisabled = isSaving || isLoadingData;
    const isCreateMode = mode === UserProfileMode.New;

    // -----------------------------------------------------------------------
    // Form validation (required fields apply in both create and update modes)
    // -----------------------------------------------------------------------

    const isFormValid = useMemo<boolean>(
      () =>
        !!formData.givenName?.trim() &&
        !!formData.surname?.trim() &&
        !!formData.mail?.trim(),
      [formData.givenName, formData.surname, formData.mail],
    );

    // -----------------------------------------------------------------------
    // Form handlers
    // -----------------------------------------------------------------------

    const handleChange = useCallback(
      (name: keyof IUserProfileData) => (value: string | number) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
      },
      [],
    );

    // Auto-derive displayName from givenName + surname in create mode
    const handleGivenNameChange = useCallback(
      (value: string | number) => {
        const given = String(value);
        setFormData((prev) => ({
          ...prev,
          givenName: given,
          ...(isCreateMode && {
            displayName: `${given} ${prev.surname ?? ""}`.trim(),
          }),
        }));
      },
      [isCreateMode],
    );

    const handleSurnameChange = useCallback(
      (value: string | number) => {
        const sur = String(value);
        setFormData((prev) => ({
          ...prev,
          surname: sur,
          ...(isCreateMode && {
            displayName: `${prev.givenName ?? ""} ${sur}`.trim(),
          }),
        }));
      },
      [isCreateMode],
    );

    const handleCheckboxChange = useCallback(
      (name: string, checked: boolean) => {
        setFormData((prev) => ({ ...prev, [name]: checked }));
      },
      [],
    );

    // Business phones
    const addBusinessPhone = useCallback(() => {
      setFormData((prev) => ({
        ...prev,
        businessPhones: [...(prev.businessPhones ?? []), ""],
      }));
    }, []);

    const removeBusinessPhone = useCallback((index: number) => {
      setFormData((prev) => ({
        ...prev,
        businessPhones:
          prev.businessPhones?.filter((_, i) => i !== index) ?? [],
      }));
    }, []);

    const updateBusinessPhone = useCallback((index: number, value: string) => {
      setFormData((prev) => ({
        ...prev,
        businessPhones:
          prev.businessPhones?.map((p, i) => (i === index ? value : p)) ?? [],
      }));
    }, []);

    // Other emails
    const addOtherMail = useCallback(() => {
      setFormData((prev) => ({
        ...prev,
        otherMails: [...(prev.otherMails ?? []), ""],
      }));
    }, []);

    const removeOtherMail = useCallback((index: number) => {
      setFormData((prev) => ({
        ...prev,
        otherMails: prev.otherMails?.filter((_, i) => i !== index) ?? [],
      }));
    }, []);

    const updateOtherMail = useCallback((index: number, value: string) => {
      setFormData((prev) => ({
        ...prev,
        otherMails:
          prev.otherMails?.map((m, i) => (i === index ? value : m)) ?? [],
      }));
    }, []);

    // -----------------------------------------------------------------------
    // CRUD handlers
    // -----------------------------------------------------------------------

    const handleCreate = useCallback(async () => {
      if (pendingOp) return;
      setErrorMessage(null);
      setPendingOp("create");
      try {
        await onCreate?.(formData);
        setOriginalData(formData);
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : String(e));
      } finally {
        setPendingOp(null);
      }
    }, [pendingOp, onCreate, formData]);

    const handleUpdate = useCallback(async () => {
      if (!hasChanges || pendingOp) return;
      setErrorMessage(null);
      setPendingOp("update");
      try {
        await onUpdate?.(formData);
        setOriginalData(formData);
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : String(e));
      } finally {
        setPendingOp(null);
      }
    }, [hasChanges, pendingOp, onUpdate, formData]);

    const handleDelete = useCallback(async () => {
      if (pendingOp) return;
      setErrorMessage(null);
      setPendingOp("delete");
      try {
        await onDelete?.();
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : String(e));
      } finally {
        setPendingOp(null);
      }
    }, [pendingOp, onDelete]);

    // -----------------------------------------------------------------------
    // Reset
    // -----------------------------------------------------------------------

    const handleReset = useCallback(() => {
      setFormData(originalData);
      setErrorMessage(null);
      onReset?.();
    }, [originalData, onReset]);

    // -----------------------------------------------------------------------
    // Render
    // -----------------------------------------------------------------------

    return (
      <>
        {/* Info banner */}
        <Stack
          className={styles.infoMessage}
          marginTop="l"
          marginBottom="s"
          padding={`${tokens.spacingVerticalM} ${tokens.spacingHorizontalM}`}
          background={tokens.colorNeutralBackground3}
        >
          <Body1>{strings.infoMessage}</Body1>
        </Stack>

        {/* Scrollable form area */}
        <div
          className={`${styles.container} ${className ?? ""}`}
          style={{ height: "calc(100% - 150px)", overflow: "auto" }}
        >
          <Stack
            gap={tokens.spacingVerticalL}
            padding={tokens.spacingVerticalL}
          >
            {/* Skeleton while data loads */}
            {isLoadingData && <UserProfileSkeleton />}

            {!isLoadingData && (
              <>
                <Accordion collapsible defaultOpenItems={["basic-info"]}>
                  <AccordionItem value="basic-info">
                    <AccordionHeader
                      icon={<Person24Regular />}
                      expandIconPosition="end"
                      size="large"
                    >
                      {strings.basicInformation}
                    </AccordionHeader>
                    <AccordionPanel>
                      <Stack gap="5px">
                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.firstName}
                                icon={
                                  <Person20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                                isRequired
                              />
                            }
                            value={formData.givenName ?? ""}
                            onChange={handleGivenNameChange}
                            placeholder={strings.enterFirstName}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("givenName") === false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.lastName}
                                icon={
                                  <Person20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                                isRequired
                              />
                            }
                            value={formData.surname ?? ""}
                            onChange={handleSurnameChange}
                            placeholder={strings.enterLastName}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("surname") === false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.displayName}
                                icon={
                                  <Person20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.displayName ?? ""}
                            onChange={handleChange("displayName")}
                            placeholder={strings.enterDisplayName}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("displayName") ===
                                false
                            }
                            readOnly={isCreateMode}
                            hint={
                              isCreateMode
                                ? strings.displayNameHintCreate
                                : undefined
                            }
                          />
                        </Stack>
                      </Stack>
                    </AccordionPanel>
                  </AccordionItem>
                </Accordion>

                <Accordion collapsible>
                  <AccordionItem value="job-org">
                    <AccordionHeader
                      icon={<Building24Regular />}
                      expandIconPosition="end"
                      size="large"
                    >
                      {strings.jobAndOrganization}
                    </AccordionHeader>
                    <AccordionPanel>
                      <Stack gap="5px">
                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.jobTitle}
                                icon={
                                  <Briefcase20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.jobTitle ?? ""}
                            onChange={handleChange("jobTitle")}
                            placeholder={strings.enterJobTitle}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("jobTitle") === false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.department}
                                icon={
                                  <Building20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.department ?? ""}
                            onChange={handleChange("department")}
                            placeholder={strings.enterDepartment}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("department") === false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.companyName}
                                icon={
                                  <Building20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.companyName ?? ""}
                            onChange={handleChange("companyName")}
                            placeholder={strings.enterCompanyName}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("companyName") ===
                                false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.employeeId}
                                icon={
                                  <Person20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.employeeId ?? ""}
                            onChange={handleChange("employeeId")}
                            placeholder={strings.enterEmployeeId}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("employeeId") === false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.employeeType}
                                icon={
                                  <Person20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.employeeType ?? ""}
                            onChange={handleChange("employeeType")}
                            placeholder={strings.employeeTypePlaceholder}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("employeeType") ===
                                false
                            }
                          />
                        </Stack>
                      </Stack>
                    </AccordionPanel>
                  </AccordionItem>
                </Accordion>

                <Accordion collapsible>
                  <AccordionItem value="location">
                    <AccordionHeader
                      icon={<Location24Regular />}
                      expandIconPosition="end"
                      size="large"
                    >
                      {strings.location}
                    </AccordionHeader>
                    <AccordionPanel>
                      <Stack gap="5px">
                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.officeLocation}
                                icon={
                                  <Location20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.officeLocation ?? ""}
                            onChange={handleChange("officeLocation")}
                            placeholder={strings.enterOfficeLocation}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("officeLocation") ===
                                false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.streetAddress}
                                icon={
                                  <Location20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.streetAddress ?? ""}
                            onChange={handleChange("streetAddress")}
                            placeholder={strings.enterStreetAddress}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("streetAddress") ===
                                false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.city}
                                icon={
                                  <Location20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.city ?? ""}
                            onChange={handleChange("city")}
                            placeholder={strings.enterCity}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("city") === false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.stateOrProvince}
                                icon={
                                  <Location20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.state ?? ""}
                            onChange={handleChange("state")}
                            placeholder={strings.enterStateOrProvince}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("state") === false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.postalCode}
                                icon={
                                  <Location20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.postalCode ?? ""}
                            onChange={handleChange("postalCode")}
                            placeholder={strings.enterPostalCode}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("postalCode") === false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.country}
                                icon={
                                  <Globe20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.country ?? ""}
                            onChange={handleChange("country")}
                            placeholder={strings.enterCountry}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("country") === false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.usageLocation}
                                icon={
                                  <Globe20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.usageLocation ?? ""}
                            onChange={handleChange("usageLocation")}
                            placeholder={strings.usageLocationPlaceholder}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("usageLocation") ===
                                false
                            }
                            hint={strings.usageLocationHint}
                          />
                        </Stack>
                      </Stack>
                    </AccordionPanel>
                  </AccordionItem>
                </Accordion>

                <Accordion collapsible>
                  <AccordionItem value="contact">
                    <AccordionHeader
                      icon={<Call24Regular />}
                      expandIconPosition="end"
                      size="large"
                    >
                      {strings.contactInformation}
                    </AccordionHeader>
                    <AccordionPanel>
                      <Stack gap="5px">
                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.mobilePhone}
                                icon={
                                  <Call20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.mobilePhone ?? ""}
                            onChange={handleChange("mobilePhone")}
                            placeholder={strings.enterMobilePhone}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("mobilePhone") ===
                                false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.email}
                                icon={
                                  <Mail20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                                isRequired
                              />
                            }
                            value={formData.mail ?? ""}
                            onChange={handleChange("mail")}
                            placeholder={strings.enterEmailAddress}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("mail") === false
                            }
                            required
                            validate={(value) => {
                              const str = String(value);
                              if (
                                str &&
                                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)
                              )
                                return strings.invalidEmail;
                              return "";
                            }}
                          />
                        </Stack>

                        {/* Business Phones (dynamic list) */}
                        <Stack gap="5px" padding="s">
                          <Stack
                            gap="5px"
                            direction="horizontal"
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <RenderLabel
                              label={strings.businessPhones}
                              icon={
                                <Call20Regular className={styles.headerIcon} />
                              }
                            />
                            <Button
                              appearance="subtle"
                              icon={<Add20Regular />}
                              onClick={addBusinessPhone}
                              disabled={isDisabled}
                              size="small"
                            >
                              {strings.addPhone}
                            </Button>
                          </Stack>
                          {formData.businessPhones?.map((phone, index) => (
                            <Stack
                              key={index}
                              gap="5px"
                              direction="horizontal"
                              alignItems="flex-start"
                            >
                              <Stack style={{ flexGrow: 1 }}>
                                <InputField
                                  value={phone}
                                  onChange={(value) =>
                                    updateBusinessPhone(index, String(value))
                                  }
                                  placeholder={strings.enterBusinessPhone}
                                  disabled={
                                    isDisabled ||
                                    checkIfFieldIsInFieldsList(
                                      "businessPhones",
                                    ) === false
                                  }
                                  contentBefore={<Call20Regular />}
                                />
                              </Stack>
                              <Button
                                appearance="subtle"
                                icon={<Delete20Regular />}
                                onClick={() => removeBusinessPhone(index)}
                                disabled={isDisabled}
                                aria-label={strings.removePhone}
                              />
                            </Stack>
                          ))}
                        </Stack>

                        {/* Other Emails (dynamic list) */}
                        <Stack gap="5px" padding="s">
                          <Stack
                            gap="5px"
                            direction="horizontal"
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <RenderLabel
                              label={strings.otherEmailAddresses}
                              icon={
                                <Mail20Regular className={styles.headerIcon} />
                              }
                            />
                            <Button
                              appearance="subtle"
                              icon={<Add20Regular />}
                              onClick={addOtherMail}
                              disabled={isDisabled}
                              size="small"
                            >
                              {strings.addEmail}
                            </Button>
                          </Stack>
                          {formData.otherMails?.map((mail, index) => (
                            <Stack
                              key={index}
                              gap="5px"
                              direction="horizontal"
                              alignItems="flex-start"
                            >
                              <Stack style={{ flexGrow: 1 }}>
                                <InputField
                                  value={mail}
                                  onChange={(value) =>
                                    updateOtherMail(index, String(value))
                                  }
                                  placeholder={strings.enterEmailAddress}
                                  disabled={
                                    isDisabled ||
                                    checkIfFieldIsInFieldsList("otherMails") ===
                                      false
                                  }
                                  contentBefore={<Mail20Regular />}
                                />
                              </Stack>
                              <Button
                                appearance="subtle"
                                icon={<Delete20Regular />}
                                onClick={() => removeOtherMail(index)}
                                disabled={
                                  isDisabled ||
                                  checkIfFieldIsInFieldsList("otherMails") ===
                                    false
                                }
                                aria-label={strings.removeEmail}
                              />
                            </Stack>
                          ))}
                        </Stack>
                      </Stack>
                    </AccordionPanel>
                  </AccordionItem>
                </Accordion>

                <Accordion collapsible>
                  <AccordionItem value="preferences-account">
                    <AccordionHeader
                      icon={<Settings24Regular />}
                      expandIconPosition="end"
                      size="large"
                    >
                      {strings.preferencesAndAccount}
                    </AccordionHeader>
                    <AccordionPanel>
                      <Stack gap="5px">
                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.preferredLanguage}
                                icon={
                                  <Settings20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.preferredLanguage ?? ""}
                            onChange={handleChange("preferredLanguage")}
                            placeholder={strings.preferredLanguagePlaceholder}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList(
                                "preferredLanguage",
                              ) === false
                            }
                            hint={strings.preferredLanguageHint}
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.mailNickname}
                                icon={
                                  <Mail20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.mailNickname ?? ""}
                            onChange={handleChange("mailNickname")}
                            placeholder={strings.enterMailAlias}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("mailNickname") ===
                                false
                            }
                          />
                        </Stack>

                        <Stack padding="s">
                          <InputField
                            label={
                              <RenderLabel
                                label={strings.userType}
                                icon={
                                  <Person20Regular
                                    className={styles.headerIcon}
                                  />
                                }
                              />
                            }
                            value={formData.userType ?? ""}
                            onChange={handleChange("userType")}
                            placeholder={strings.userTypePlaceholder}
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("userType") === false
                            }
                          />
                        </Stack>

                        <Stack gap="5px" padding="s">
                          <Checkbox
                            label={strings.accountEnabled}
                            checked={formData.accountEnabled ?? false}
                            onChange={(_, data) =>
                              handleCheckboxChange(
                                "accountEnabled",
                                !!data.checked,
                              )
                            }
                            disabled={
                              isDisabled ||
                              checkIfFieldIsInFieldsList("accountEnabled") ===
                                false
                            }
                          />
                        </Stack>
                      </Stack>
                    </AccordionPanel>
                  </AccordionItem>
                </Accordion>
              </>
            )}
          </Stack>
        </div>

        {/* In-flight indicator */}
        {isSaving && <ProgressBar />}

        {/* Error banner */}
        {errorMessage && (
          <MessageBar intent="error">
            <MessageBarBody>{errorMessage}</MessageBarBody>
            <MessageBarActions
              containerAction={
                <Button
                  appearance="transparent"
                  icon={<Dismiss20Regular />}
                  onClick={() => setErrorMessage(null)}
                  aria-label={strings.dismissError}
                />
              }
            />
          </MessageBar>
        )}

        {/* Action bar */}
        <Stack
          className={styles.actionBar}
          justifyContent="flex-end"
          gap={tokens.spacingHorizontalM}
          paddingTop={tokens.spacingVerticalL}
          direction="horizontal"
        >
          {/* Reset — only shown when at least one action is available */}
          {(canCreate || canUpdate || canDelete) && (
            <Button
              appearance="secondary"
              icon={<ArrowReset24Regular />}
              onClick={handleReset}
              disabled={isDisabled || !hasChanges}
            >
              {strings.reset}
            </Button>
          )}

          {/* Delete — only in edit mode when canDelete */}
          {mode === UserProfileMode.Edit && canDelete && (
            <Button
              appearance="secondary"
              icon={<Delete20Regular />}
              onClick={handleDelete}
              disabled={isDisabled}
            >
              {pendingOp === "delete" ? strings.deleting : strings.delete}
            </Button>
          )}

          {/* Create — only in new mode when canCreate */}
          {mode === UserProfileMode.New && canCreate && (
            <Button
              appearance="primary"
              icon={<Add20Regular />}
              onClick={handleCreate}
              disabled={isDisabled || !isFormValid}
            >
              {pendingOp === "create" ? strings.creating : strings.create}
            </Button>
          )}

          {/* Update — only in edit mode when canUpdate */}
          {mode === UserProfileMode.Edit && canUpdate && (
            <Button
              appearance="primary"
              icon={<Save24Regular />}
              onClick={handleUpdate}
              disabled={isDisabled || !hasChanges || !isFormValid}
            >
              {pendingOp === "update" ? strings.updating : strings.update}
            </Button>
          )}
        </Stack>
      </>
    );
  },
);

UserProfile.displayName = "UserProfile";
