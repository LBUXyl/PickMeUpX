// Firebase configuration placeholder
// Firebase SDK will be initialized here once credentials are provided

export interface User {
  uid: string;
  email: string | null;
  role: 'Parent' | 'Admin';
}

// Mock auth for development
export const mockAuth = {
  currentUser: null as User | null,
  
  signInWithEmailAndPassword: async (email: string, password: string): Promise<User> => {
    // Hardcoded admin bypass
    if (email === 'admin' && password === 'admin') {
      const user: User = {
        uid: 'admin-test-uid',
        email: 'admin@test.com',
        role: 'Admin'
      };
      mockAuth.currentUser = user;
      return user;
    }
    
    // Hardcoded parent login
    if (email === 'Parent' && password === 'Parent') {
      const user: User = {
        uid: 'parent-test-uid',
        email: 'parent@test.com',
        role: 'Parent'
      };
      mockAuth.currentUser = user;
      return user;
    }
    
    // Mock parent user for any other credentials
    const user: User = {
      uid: `user-${Date.now()}`,
      email: email,
      role: 'Parent'
    };
    mockAuth.currentUser = user;
    return user;
  },
  
  createUserWithEmailAndPassword: async (email: string, password: string): Promise<User> => {
    const user: User = {
      uid: `user-${Date.now()}`,
      email: email,
      role: 'Parent'
    };
    mockAuth.currentUser = user;
    return user;
  },
  
  sendPasswordResetEmail: async (email: string): Promise<void> => {
    console.log('Password reset email would be sent to:', email);
  },
  
  signOut: async (): Promise<void> => {
    mockAuth.currentUser = null;
  }
};
