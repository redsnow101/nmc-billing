
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Layout } from "./components/layout/Layout"
import Dashboard from "./pages/Dashboard"
import Customers from "./pages/Customers"
import CustomerDetails from "./pages/CustomerDetails"
import Login from "./pages/Login"
import SignUp from "./pages/SignUp"
import { AuthProvider } from "./contexts/AuthContext"
import PrivateRoute from "./components/PrivateRoute"
import { isConfigured } from "./lib/supabase"

function App() {
  if (!isConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
          <h1 className="mb-4 text-xl font-bold text-red-600">Supabase Not Configured</h1>
          <p className="mb-4 text-gray-700">
            Please connect your Supabase project to continue.
          </p>
          <ol className="ml-4 list-decimal space-y-2 text-sm text-gray-600">
            <li>Open the <code>.env</code> file in your project root.</li>
            <li>Replace the placeholder values with your actual Supabase URL and Anon Key.</li>
            <li>Restart the development server.</li>
          </ol>
        </div>
      </div>
    )
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          <Route element={<PrivateRoute />}>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="customers" element={<Customers />} />
              <Route path="customers/:id" element={<CustomerDetails />} />
              <Route path="billing" element={<Navigate to="/customers" replace />} />
              <Route path="settings" element={<div className="p-8">Settings (Coming Soon)</div>} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}


export default App
