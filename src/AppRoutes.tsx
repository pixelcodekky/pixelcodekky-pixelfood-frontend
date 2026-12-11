import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './layouts/layout';
import { HomePage } from './pages/HomePage';
import { AuthCallbackpage } from './pages/AuthCallbackpage';
import { UserProfilepage } from './pages/UserProfilepage';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { ManageRestaurantPage } from './pages/ManageRestaurantPage';
import { LocationFromUrl, MapPage, SearchLayout } from '@/features/location';
import { RestaurantDetailPage, SearchPage } from './features/restaurants';
import OrderStatusPage from './pages/OrderStatusPage';
import OrderTrackingPage from './pages/Orders/OrderTrackingPage';
import { AnimatedPage } from './animotion/AnimatedPage';
import OrderPageLayout from './pages/Orders/OrderPageLayout';
import AddressPage from './pages/Address/AddressPage';
import AddressListPage from './pages/Address/AddressListPage';

const AppRoutes = () => {
    const location = useLocation();
    return (
        <Routes key={location.pathname} location={location}>
            <Route
                path="/"
                element={
                    <Layout showHero>
                        <HomePage />
                    </Layout>
                }
            />
            <Route path="/auth_callback/:returnTo?" element={<AuthCallbackpage />} />
            <Route
                path="/search/:lng/:lat"
                element={
                    <SearchLayout showHero={false}>
                        <AnimatedPage>
                            <LocationFromUrl>
                                <SearchPage />
                            </LocationFromUrl>
                        </AnimatedPage>
                    </SearchLayout>
                }
            />
            <Route
                path="/search/:lng/:lat/map"
                element={
                    <SearchLayout showHero={false}>
                        <AnimatedPage>
                            <LocationFromUrl>
                                <MapPage />
                            </LocationFromUrl>
                        </AnimatedPage>
                    </SearchLayout>
                }
            />
            <Route
                path="/detail/:restaurantId"
                element={
                    <Layout showHero={false}>
                        <RestaurantDetailPage />
                    </Layout>
                }
            />
            <Route element={<ProtectedRoute />}>
                <Route
                    path="/order_status"
                    element={
                        <OrderPageLayout showHero={false}>
                            <OrderStatusPage />
                        </OrderPageLayout>
                    }
                />
                <Route
                    path="/order/:orderId/track"
                    element={
                        <OrderPageLayout showHero={false}>
                            <OrderTrackingPage />
                        </OrderPageLayout>
                    }
                />
                <Route
                    path="/user_profile"
                    element={
                        <Layout showHero={false}>
                            <UserProfilepage />
                        </Layout>
                    }
                />
                <Route
                    path="/manage_restaurant"
                    element={
                        <Layout showHero={false}>
                            <ManageRestaurantPage />
                        </Layout>
                    }
                />
                <Route
                    path="/address/:Id?"
                    element={
                        <Layout showHero={false}>
                            <AddressPage />
                        </Layout>
                    }
                />
                <Route
                    path="/address_list"
                    element={
                        <Layout showHero={false}>
                            <AddressListPage />
                        </Layout>
                    }
                />
            </Route>
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
};

export default AppRoutes;
