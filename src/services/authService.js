import api, {
  clearAuthTokens,
  getRefreshToken,
  setAuthTokens,
} from './api';
import { mapSkillFromApi, mapUserFromApi, unwrapPaginated } from './mappers';

function extractGitHubUsername(value) {
  if (!value) return '';
  const trimmed = String(value).trim();
  const match = trimmed.match(/github\.com\/([^/?#]+)/i);
  return match ? match[1] : trimmed.replace(/^@/, '');
}

export const authService = {
  async login({ email, password }) {
    const response = await api.post('/auth/login/', { email, password });
    setAuthTokens({
      access: response.data.access,
      token: response.data.token,
      refresh: response.data.refresh,
    });
    return {
      ...response.data,
      token: response.data.token || response.data.access,
      user: mapUserFromApi(response.data.user),
    };
  },

  async register(formData) {
    const rawGender = formData.gender || '';
    const normalizedGender = rawGender === 'non-binary' ? 'non_binary' : rawGender;

    const payload = {
      email: formData.email,
      password: formData.password,
      full_name: formData.full_name || formData.name || '',
      role_title: formData.role_title || formData.role || 'Full Stack Engineer',
      university: formData.university || '',
      university_id: formData.university_id || '',
      github_username:
        formData.github_username || extractGitHubUsername(formData.github),
      gender: normalizedGender,
      bio: formData.bio || '',
      location: formData.location || 'India',
      experience_level: formData.experience_level || '',
      experience_years: formData.experience_years ?? formData.experienceYears ?? 2,
      skills: formData.skills || [],
    };
    const response = await api.post('/auth/register/', payload);
    setAuthTokens({
      access: response.data.access,
      token: response.data.token,
      refresh: response.data.refresh,
    });
    return {
      ...response.data,
      token: response.data.token || response.data.access,
      user: mapUserFromApi(response.data.user),
    };
  },

  async loginWithGitHub({ code = 'dev_oauth_code', email = '', name = '' } = {}) {
    const response = await api.post('/auth/github/', { code, email, name });
    setAuthTokens({
      access: response.data.access,
      token: response.data.token,
      refresh: response.data.refresh,
    });
    return {
      ...response.data,
      token: response.data.token || response.data.access,
      user: mapUserFromApi(response.data.user),
    };
  },

  async getCurrentUser() {
    const response = await api.get('/auth/me/');
    return mapUserFromApi(response.data);
  },

  async updateProfile(updates = {}) {
    const payload = {};
    if (updates.full_name !== undefined || updates.name !== undefined) {
      payload.full_name = updates.full_name ?? updates.name;
    }
    if (updates.role_title !== undefined || updates.role !== undefined) {
      payload.role_title = updates.role_title ?? updates.role;
    }
    if (updates.preferred_role !== undefined || updates.preferredRole !== undefined) {
      payload.preferred_role = updates.preferred_role ?? updates.preferredRole;
    }
    if (updates.university !== undefined) payload.university = updates.university;
    if (updates.university_id !== undefined) payload.university_id = updates.university_id;
    if (updates.location !== undefined) payload.location = updates.location;
    if (updates.bio !== undefined) payload.bio = updates.bio;
    if (updates.gender !== undefined) payload.gender = updates.gender;
    if (updates.experience_level !== undefined) payload.experience_level = updates.experience_level;
    if (updates.experience_years !== undefined || updates.experienceYears !== undefined) {
      payload.experience_years = updates.experience_years ?? updates.experienceYears;
    }
    if (updates.github_username !== undefined || updates.github !== undefined) {
      payload.github_username =
        updates.github_username ?? extractGitHubUsername(updates.github);
    }
    if (updates.linkedin_url !== undefined || updates.linkedin !== undefined) {
      payload.linkedin_url = updates.linkedin_url ?? updates.linkedin;
    }
    if (updates.is_available !== undefined) {
      payload.is_available = Boolean(updates.is_available);
    } else if (updates.availability !== undefined) {
      payload.is_available = updates.availability === 'Looking for Squad';
    }
    if (updates.avatar_style !== undefined) {
      payload.avatar_style = updates.avatar_style;
    }

    if (Object.keys(payload).length > 0) {
      await api.patch('/auth/me/', payload);
    }

    if (Array.isArray(updates.skills)) {
      const currentSkills = await this.getMySkills();
      const desiredNames = new Set(
        updates.skills.map((s) => (typeof s === 'string' ? s : s.name).trim().toLowerCase())
      );

      for (const existing of currentSkills) {
        if (!desiredNames.has(existing.name.toLowerCase())) {
          await this.removeMySkill(existing.id);
        }
      }

      const existingMap = new Map(
        currentSkills.map((s) => [s.name.toLowerCase(), s])
      );
      for (const desired of updates.skills.slice(0, 5)) {
        const name = (typeof desired === 'string' ? desired : desired.name || '').trim();
        if (!name || existingMap.has(name.toLowerCase())) continue;
        await this.addMySkill({
          name,
          proficiency: typeof desired === 'object' ? desired.proficiency || 'Intermediate' : 'Intermediate',
          years: typeof desired === 'object' ? desired.years ?? 2 : 2,
        });
      }
    }

    return this.getCurrentUser();
  },

  async changePassword({ old_password, new_password }) {
    const response = await api.post('/auth/change-password/', {
      old_password,
      new_password,
    });
    return response.data;
  },

  async getSkills(params = {}) {
    const response = await api.get('/skills/', { params });
    return unwrapPaginated(response.data).map(mapSkillFromApi);
  },

  async getMySkills() {
    const response = await api.get('/users/me/skills/');
    return unwrapPaginated(response.data).map(mapSkillFromApi);
  },

  async addMySkill(skillData) {
    const payload = {
      name: skillData.name,
      proficiency: String(skillData.proficiency ?? '3'),
      category: skillData.category || 'General',
      years: skillData.years ?? 1,
    };
    const response = await api.post('/users/me/skills/', payload);
    return mapSkillFromApi(response.data);
  },

  async removeMySkill(skillId) {
    await api.delete(`/users/me/skills/${skillId}/`);
  },

  async updateAvailability(isAvailable) {
    const response = await api.patch('/users/me/availability/', {
      is_available: Boolean(isAvailable),
    });
    return mapUserFromApi(response.data);
  },

  async logout() {
    const refresh = getRefreshToken();
    clearAuthTokens();
    if (refresh) {
      try {
        await api.post('/auth/logout/', { refresh });
      } catch {
        // Ignore network/expired errors while tearing down session
      }
    }
  },
};
