import { dataService } from './dataService';
import type { User } from '../types';

// Note: ldapjs is a Node.js library and cannot run in browser
// For production, LDAP authentication should be handled by a backend API
// This is a simplified client-side implementation for demonstration

// Simplified LDAP Configuration
interface LDAPConfig {
  enabled: boolean;
  url: string;
  baseDN: string;
  userSearchFilter: string;
  adminGroup: string;
  timeout: number;
}

// Authentication Result
export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
  authMethod: 'ldap' | 'local';
}

// LDAP User Info
interface LDAPUserInfo {
  username: string;
  email: string;
  cn: string;
  memberOf: string[];
}

class LDAPAuthService {
  private config: LDAPConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): LDAPConfig {
    return {
      enabled: import.meta.env.VITE_LDAP_ENABLED === 'true',
      url: import.meta.env.VITE_LDAP_URL || 'ldap://localhost:389',
      baseDN: import.meta.env.VITE_LDAP_BASE_DN || 'dc=example,dc=com',
      userSearchFilter: import.meta.env.VITE_LDAP_USER_FILTER || '(uid={username})',
      adminGroup: import.meta.env.VITE_LDAP_ADMIN_GROUP || 'CN=Admins,OU=Groups,DC=example,DC=com',
      timeout: parseInt(import.meta.env.VITE_LDAP_TIMEOUT || '5000', 10),
    };
  }

  // Main login function with LDAP + fallback
  async login(username: string, password: string): Promise<AuthResult> {
    // 1. Try LDAP if enabled
    if (this.config.enabled) {
      try {
        console.log(`🔐 Attempting LDAP authentication for: ${username}`);
        const ldapUser = await this.authenticateLDAP(username, password);
        
        // Success - sync to local store
        const user = await this.syncUserToLocal(ldapUser);
        console.log(`✅ LDAP auth successful: ${username}`);
        
        // Log authentication event
        this.logAuthEvent(username, true, 'ldap');
        
        return { success: true, user, authMethod: 'ldap' };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        console.warn(`⚠️ LDAP auth failed for ${username}: ${errorMsg}`);
        console.log('Falling back to local authentication...');
      }
    }

    // 2. Fallback to local authentication
    try {
      const localUser = await this.authenticateLocal(username, password);
      console.log(`✅ Local auth successful: ${username}`);
      
      // Log authentication event
      this.logAuthEvent(username, true, 'local');
      
      return { success: true, user: localUser, authMethod: 'local' };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Invalid credentials';
      console.error(`❌ Authentication failed for ${username}: ${errorMsg}`);
      
      // Log failed authentication
      this.logAuthEvent(username, false, this.config.enabled ? 'ldap+local' : 'local');
      
      return { success: false, error: 'Invalid credentials', authMethod: 'local' };
    }
  }

  // LDAP Authentication via backend API
  private async authenticateLDAP(username: string, password: string): Promise<LDAPUserInfo> {
    const ldapApiUrl = import.meta.env.VITE_LDAP_API_URL || 'http://localhost:3003';
    
    const response = await fetch(`${ldapApiUrl}/api/auth/ldap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'LDAP authentication failed');
    }

    return {
      username: data.user.username,
      email: data.user.email,
      cn: data.user.cn,
      memberOf: data.user.groups || [],
    };
  }

  // Sync LDAP user to local store
  private async syncUserToLocal(ldapUser: LDAPUserInfo): Promise<User> {
    // Determine role based on group membership
    const role = this.determineRole(ldapUser.memberOf);

    // Check if user exists
    const existingUser = dataService.getUserByUsername(ldapUser.username);

    if (existingUser) {
      // Update existing user
      const updatedUser: User = {
        ...existingUser,
        email: ldapUser.email,
        role,
        isLDAPUser: true,
        ldapGroups: ldapUser.memberOf,
        fullName: ldapUser.cn,
        lastActive: new Date().toISOString(),
      };
      dataService.updateUser(updatedUser);
      return updatedUser;
    } else {
      // Create new user
      const newUser: User = {
        id: crypto.randomUUID(),
        username: ldapUser.username,
        email: ldapUser.email,
        role,
        status: 'active',
        lastActive: new Date().toISOString(),
        isLDAPUser: true,
        ldapGroups: ldapUser.memberOf,
        fullName: ldapUser.cn,
        // No password for LDAP users
      };
      dataService.createUser(newUser);
      return newUser;
    }
  }

  // Determine role based on LDAP groups
  private determineRole(memberOf: string[]): 'admin' | 'operator' | 'viewer' | 'user' {
    const groups = memberOf.map(g => g.toLowerCase());
    
    // Check for admin group
    if (groups.some(g => g.includes('admins') || g.includes('cn=admins'))) {
      return 'admin';
    }
    
    // Check for operator group
    if (groups.some(g => g.includes('operators') || g.includes('cn=operators'))) {
      return 'operator';
    }
    
    // Check for viewer group
    if (groups.some(g => g.includes('viewers') || g.includes('cn=viewers'))) {
      return 'viewer';
    }
    
    return 'user';
  }

  // Local authentication fallback
  private async authenticateLocal(username: string, password: string): Promise<User> {
    // First try dataService (database)
    let user = dataService.getUserByUsername(username);
    
    // If not found in DB, try mock data as fallback
    if (!user) {
      const { MOCK_USERS } = await import('./mockData');
      const mockUser = MOCK_USERS.find(u => u.username === username && u.password === password);
      
      if (mockUser) {
        console.log(`✅ Using mock user: ${username}`);
        return {
          ...mockUser,
          lastActive: new Date().toISOString(),
        };
      }
      
      throw new Error('User not found');
    }

    if (user.password !== password) {
      throw new Error('Invalid password');
    }

    if (user.status !== 'active') {
      throw new Error('User account is inactive');
    }

    // Update last active
    const updatedUser = {
      ...user,
      lastActive: new Date().toISOString(),
    };
    dataService.updateUser(updatedUser);

    return updatedUser;
  }

  // Log authentication events
  private logAuthEvent(username: string, success: boolean, method: string): void {
    const timestamp = new Date().toISOString();
    const result = success ? 'SUCCESS' : 'FAILED';
    const message = `Authentication ${result} for user "${username}" via ${method}`;
    
    console.log(`[${timestamp}] ${message}`);
    
    // Log to audit log
    dataService.addAuditLog({
      id: crypto.randomUUID(),
      timestamp,
      user: username,
      action: 'login_attempt',
      details: `${result} - Method: ${method}`,
    });
  }
}

// Export singleton instance
export const ldapAuthService = new LDAPAuthService();
