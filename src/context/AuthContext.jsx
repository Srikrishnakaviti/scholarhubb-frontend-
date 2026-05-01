import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    const login = (userData) => {
        setUser(userData);
        return { success: true, user: userData };
    };

    const register = (userData) => {
        // For now, keep local registration; can be updated to backend later
        const newUser = { id: Date.now(), ...userData, role: 'student', avatar: userData.name.split(' ').map(n => n[0]).join('') };
        setUser(newUser);
        return { success: true, user: newUser };
    };

    const logout = () => setUser(null);

    return (
        <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user, isAdmin: user?.role === 'admin' }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
