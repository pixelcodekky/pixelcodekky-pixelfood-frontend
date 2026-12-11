import { Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoadingSkeleton from '@/shared/components/LoadingSkeleton';
import Layout from './layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { AuthCallbackPage } from '@/auth/AuthCallbackPage';
import { UserProfilePage } from '@/features/profile';
import { ProtectedRoute } from '@/auth/ProtectedRoute';
import { ManageRestaurantPage } from '@/features/manage-restaurant';
import { LocationFromUrl } from '@/features/location';
import SearchLayout from './layout/SearchLayout';
import { MapPage, RestaurantDetailPage, SearchPage } from '@/features/restaurants';
import { AnimatedPage } from '@/shared/animation/AnimatedPage';
import { OrderStatusPage, OrderTrackingPage } from '@/features/orders';
import OrdersLayout from './layout/OrdersLayout';
import { AddressListPage, AddressPage } from '@/features/address';

const AppRoutes = () => {
    const location = useLocation();
    // Pages are lazy (see feature indexes); layouts show their own fallback around the page,
    // this boundary covers routes without a layout.
    return (
        <Suspense fallback={<LoadingSkeleton />}>
            <Routes key={location.pathname} location={location}>
                <Route
                    path="/"
                    element={
                        <Layout showHero>
                            <HomePage />
                        </Layout>
                    }
                />
                <Route path="/auth_callback/:returnTo?" element={<AuthCallbackPage />} />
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
                        // SearchLayout: shows the delivery-location pill and its edit overlay.
                        <SearchLayout showHero={false}>
                            <div className="container px-4 py-3 md:px-6">
                                <RestaurantDetailPage />
                            </div>
                        </SearchLayout>
                    }
                />
                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/order_status"
                        element={
                            <OrdersLayout showHero={false}>
                                <OrderStatusPage />
                            </OrdersLayout>
                        }
                    />
                    <Route
                        path="/order/:orderId/track"
                        element={
                            <OrdersLayout showHero={false}>
                                <OrderTrackingPage />
                            </OrdersLayout>
                        }
                    />
                    <Route
                        path="/user_profile"
                        element={
                            <Layout showHero={false}>
                                <UserProfilePage />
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
        </Suspense>
    );
};

export default AppRoutes;
