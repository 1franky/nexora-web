import { createBrowserRouter } from 'react-router-dom'
import RequireAuth from '../auth/RequireAuth'
import AppLayout from '../layout/AppLayout'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import ForgotPasswordPage from '../pages/ForgotPasswordPage'
import ResetPasswordPage from '../pages/ResetPasswordPage'
import DashboardPage from '../pages/DashboardPage'
import AccountsPage from '../pages/AccountsPage'
import TransactionsPage from '../pages/TransactionsPage'
import CreditCardsPage from '../pages/CreditCardsPage'
import CreditCardDetailPage from '../pages/CreditCardDetailPage'
import ScheduledChargesPage from '../pages/ScheduledChargesPage'
import SavingsGoalsPage from '../pages/SavingsGoalsPage'
import SavingsGoalDetailPage from '../pages/SavingsGoalDetailPage'
import SatInvoicesPage from '../pages/SatInvoicesPage'
import ReportsPage from '../pages/ReportsPage'
import CategoriesPage from '../pages/CategoriesPage'
import NotificationsPage from '../pages/NotificationsPage'
import SettingsPage from '../pages/SettingsPage'
import NotFoundPage from '../pages/NotFoundPage'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <DashboardPage /> },
          { path: '/accounts', element: <AccountsPage /> },
          { path: '/transactions', element: <TransactionsPage /> },
          { path: '/credit-cards', element: <CreditCardsPage /> },
          { path: '/credit-cards/:id', element: <CreditCardDetailPage /> },
          { path: '/scheduled-charges', element: <ScheduledChargesPage /> },
          { path: '/savings-goals', element: <SavingsGoalsPage /> },
          { path: '/savings-goals/:id', element: <SavingsGoalDetailPage /> },
          { path: '/invoices', element: <SatInvoicesPage /> },
          { path: '/reports', element: <ReportsPage /> },
          { path: '/categories', element: <CategoriesPage /> },
          { path: '/notifications', element: <NotificationsPage /> },
          { path: '/settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
