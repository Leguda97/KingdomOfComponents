// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";

import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ProductsPage from "./pages/ProductsPage.jsx";
import BuildsPage from "./pages/BuildsPage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import BuildDetailPage from "./pages/BuildDetailPage.jsx";
import Navbar from "./components/Navbar.jsx";
import OrderDetailPage from "./pages/OrderDetailPage.jsx";

export default function App() {
    return (
        <>
            <Navbar />
            <Routes>
                {/* Public */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected */}
                <Route
                path="/products"
                element={
                    <ProtectedRoute>
                        <ProductsPage />
                    </ProtectedRoute>
                }
                />
                <Route
                path="/builds"
                element={
                    <ProtectedRoute>
                        <BuildsPage />
                    </ProtectedRoute>
                }
                />
                <Route
                path="/orders"
                element={
                    <ProtectedRoute>
                        <OrdersPage />
                    </ProtectedRoute>
                }
                />
                <Route
                path="/builds/:id"
                element={
                    <ProtectedRoute>
                        <BuildDetailPage />
                    </ProtectedRoute>
                }
                />
                <Route
                    path="/orders/:id"
                    element={
                        <ProtectedRoute>
                            <OrderDetailPage />
                        </ProtectedRoute>
                    }
                />


                {/* Default */}
                <Route
                path="/"
                element={
                    localStorage.getItem("token")
                        ? <Navigate to="/products" replace />
                        : <Navigate to="/login" replace />
                }
                />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </>
    );
}
