import { Navigate, Routes, Route, useParams } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import Login from './pages/auth/Login';
import DashboardPage from './pages/dashboard/DashboardPage';
import DashboardSectionPage from './pages/dashboard/DashboardSectionPage';
import FacilitiesList from './pages/dashboard/Facilities/FacilitiesList';
import LocationsPage from './pages/dashboard/Locations/LocationsPage';
import ChampionsList from './pages/dashboard/Champions/ChampionsList';
import FederationsList from './pages/dashboard/Federations/FederationsList';
import AthleteCountsList from './pages/dashboard/Athletes/AthleteCountsList';
import UsersList from './pages/dashboard/Users/UsersList';
import MessagesPage from './pages/dashboard/Messages/MessagesPage';
import ProfilePage from './pages/dashboard/Profile/ProfilePage';
import JobPostsPage from './pages/dashboard/Admin/JobPostsPage';
import JobPostTypesPage from './pages/dashboard/Admin/JobPostTypesPage';
import OrgUnitsPage from './pages/dashboard/Admin/OrgUnitsPage';
import { canAccessDashboardPrimarySection } from './utils/dashboardAccess';

function HomeRedirect() {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />;
}

function LoginRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />;
}

function DashboardSectionRoute() {
  const { sectionKey } = useParams();
  const { role, scopeLevel } = useAuth();
  if (!canAccessDashboardPrimarySection(sectionKey, role, scopeLevel)) {
    return <Navigate to="/dashboard" replace />;
  }
  if (sectionKey === 'systemAdministration') {
    return <Navigate to="/dashboard/job-posts" replace />;
  }
  return <DashboardSectionPage sectionKey={sectionKey} />;
}

export default function App() {
  return (
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginRoute />} />

        <Route path="/dashboard" element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path=":sectionKey" element={<DashboardSectionRoute />} />
            <Route element={<ProtectedRoute permission="privateFacilities" />}>
              <Route path="private-facilities" element={<FacilitiesList facilityTypes={['Private']} title="اماکن خصوصی" />} />
            </Route>
            <Route element={<ProtectedRoute permission="msyGovFacilities" />}>
              <Route path="msy-gov-facilities" element={<FacilitiesList facilityTypes={['Msy', 'Gov']} title="اماکن MSY و دولتی" />} />
            </Route>
            <Route element={<ProtectedRoute permission="champions" />}>
              <Route path="champions" element={<ChampionsList />} />
            </Route>
            <Route element={<ProtectedRoute permission="federations" />}>
              <Route path="federations" element={<FederationsList />} />
            </Route>
            <Route element={<ProtectedRoute permission="athletes" />}>
              <Route path="athletes" element={<AthleteCountsList />} />
            </Route>
            <Route element={<ProtectedRoute permission="users" />}>
              <Route path="users" element={<UsersList />} />
            </Route>
            <Route element={<ProtectedRoute permission="locations" />}>
              <Route path="locations" element={<LocationsPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="jobPosts" />}>
              <Route path="job-posts" element={<JobPostsPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="jobPostTypes" />}>
              <Route path="job-post-types" element={<JobPostTypesPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="orgUnits" />}>
              <Route path="org-units" element={<OrgUnitsPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="messages" />}>
              <Route path="messages" element={<MessagesPage />} />
            </Route>
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>
        <Route path="*" element={<HomeRedirect />} />
      </Routes>
  );
}
