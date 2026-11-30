import { createContext, useContext } from "react";

export const ToastContext = createContext(null);
export const AuthContext = createContext(null);
export const CartContext = createContext(null);
export const SettingsContext = createContext(null);

export const useToast = () => useContext(ToastContext);
export const useAuth = () => useContext(AuthContext);
export const useCart = () => useContext(CartContext);
export const useSettings = () => useContext(SettingsContext);
