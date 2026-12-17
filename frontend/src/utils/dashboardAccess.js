const ROLE_MENU = {
    SuperAdministrator: ['privateFacilities', 'msyGovFacilities', 'champions', 'federations', 'athletes', 'locations', 'jobPosts', 'jobPostTypes', 'orgUnits', 'users', 'messages'],
    Admin: ['privateFacilities', 'msyGovFacilities', 'champions', 'federations', 'athletes', 'locations', 'jobPosts', 'jobPostTypes', 'orgUnits', 'users', 'messages'],
    Manager: ['privateFacilities', 'msyGovFacilities', 'champions', 'federations', 'athletes', 'users', 'messages'],
    HumanResourceManager: ['users', 'messages'],
    HumanResourceOfficer: ['users', 'messages'],
    M88Manager: ['msyGovFacilities', 'messages'],
    M88Officer: ['msyGovFacilities', 'messages'],
    M5Manager: ['privateFacilities', 'messages'],
    M5Officer: ['privateFacilities', 'messages'],
    InsuranceOfficer: ['athletes', 'messages'],
    SportsManager: ['champions', 'federations', 'messages'],
    SportsOfficer: ['champions', 'federations', 'messages'],
    FederationRep: ['messages'],
};

const SCOPE_RESTRICTION = {
    Mastery: [],
    Province: ['locations'],
    City: ['locations'],
};

export const DASHBOARD_PRIMARY_SECTIONS = {
    management: 'حوزه مدیریت',
    resources: 'حوزه معاونت توسعه منابع',
    sports: 'حوزه معاونت ورزشی',
    youth: 'حوزه معاونت جوانان',
    systemAdministration: 'پنل مدیریت سامانه',
};

const PRIMARY_SECTION_ACCESS = {
    management: { roles: ['SuperAdministrator', 'Admin', 'Manager'] },
    resources: {
        roles: ['SuperAdministrator', 'Admin', 'Manager'],
        permissions: ['users', 'msyGovFacilities'],
    },
    sports: {
        permissions: ['privateFacilities', 'federations', 'champions', 'athletes'],
    },
    youth: { roles: Object.keys(ROLE_MENU) },
    systemAdministration: {
        permissions: ['locations', 'jobPosts', 'jobPostTypes', 'orgUnits'],
    },
};

export function canAccessDashboardSection(section, role, scopeLevel) {
    const allowedSections = ROLE_MENU[role] || [];
    const restrictedSections = SCOPE_RESTRICTION[scopeLevel] || [];
    return allowedSections.includes(section) && !restrictedSections.includes(section);
}

export function canAccessDashboardPrimarySection(section, role, scopeLevel) {
    const access = PRIMARY_SECTION_ACCESS[section];
    return Boolean(access) && (
        access.roles?.includes(role) ||
        access.permissions?.some((permission) =>
            canAccessDashboardSection(permission, role, scopeLevel)
        )
    );
}
